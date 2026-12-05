#!/usr/bin/env node
/**
 * Minimal Solana spectator market demo (web3.js).
 * Flow: open markets → place bet → resolve with endgame winners → payout.
 * Each tx carries a Memo so explorers show intent (not bare SOL moves).
 *
 * Env:
 *   SOLANA_RPC_URL      (default https://api.devnet.solana.com)
 *   SOLANA_PRIVATE_KEY  base58 or JSON array secret
 *   DEMO_DRY_RUN=1      skip RPC
 */
import {
  Connection,
  Keypair,
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
  sendAndConfirmTransaction,
} from '@solana/web3.js'
import bs58 from 'bs58'
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { validateAndMap } from '../server/endgame.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')
// Memo v1 — present on this Helius/devnet RPC (v2 MemoSq4 returned null here)
const MEMO_PROGRAM_ID = new PublicKey('Memo1UhkJRfHyvLMcVucJwxXeuD728EqVDDwQDxFMNo')

function loadEnv() {
  const p = resolve(root, '.env')
  if (!existsSync(p)) return
  for (const line of readFileSync(p, 'utf8').split('\n')) {
    const t = line.trim()
    if (!t || t.startsWith('#')) continue
    const i = t.indexOf('=')
    if (i < 0) continue
    const k = t.slice(0, i).trim()
    let v = t.slice(i + 1).trim()
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1)
    }
    if (!(k in process.env)) process.env[k] = v
  }
}
loadEnv()

const RPC = process.env.SOLANA_RPC_URL || 'https://api.devnet.solana.com'
const DRY = process.env.DEMO_DRY_RUN === '1' || process.argv.includes('--dry-run')
const BET_LAMPORTS = Math.floor(0.01 * LAMPORTS_PER_SOL)

function loadPayer() {
  const raw = process.env.SOLANA_PRIVATE_KEY
  if (!raw) {
    console.warn('[market-demo] SOLANA_PRIVATE_KEY unset — using ephemeral keypair')
    return Keypair.generate()
  }
  try {
    if (raw.trim().startsWith('[')) {
      return Keypair.fromSecretKey(Uint8Array.from(JSON.parse(raw)))
    }
    return Keypair.fromSecretKey(bs58.decode(raw.trim()))
  } catch (e) {
    console.error('[market-demo] bad SOLANA_PRIVATE_KEY', e.message)
    process.exit(1)
  }
}

function memoIx(message, signerPubkey) {
  return new TransactionInstruction({
    keys: [{ pubkey: signerPubkey, isSigner: true, isWritable: true }],
    programId: MEMO_PROGRAM_ID,
    data: Buffer.from(message, 'utf8'),
  })
}

function openMarkets() {
  return {
    first: {
      id: 'first',
      outcomes: ['first_0', 'first_1', 'first_2'],
      pools: { first_0: 0, first_1: 0, first_2: 0 },
      bets: [],
    },
    kill: {
      id: 'kill',
      outcomes: ['kill_0_1', 'kill_0_2', 'kill_1_0', 'kill_1_2', 'kill_2_0', 'kill_2_1'],
      pools: {
        kill_0_1: 0,
        kill_0_2: 0,
        kill_1_0: 0,
        kill_1_2: 0,
        kill_2_0: 0,
        kill_2_1: 0,
      },
      bets: [],
    },
    ply: {
      id: 'ply',
      outcomes: ['ply_le_30', 'ply_31_60', 'ply_gt_60'],
      pools: { ply_le_30: 0, ply_31_60: 0, ply_gt_60: 0 },
      bets: [],
    },
  }
}

function placeBet(market, outcome, lamports, better) {
  if (!market.outcomes.includes(outcome)) throw new Error(`bad outcome ${outcome}`)
  market.pools[outcome] = (market.pools[outcome] || 0) + lamports
  market.bets.push({ outcome, lamports, better })
}

function explorerUrl(sig) {
  return `https://explorer.solana.com/tx/${sig}?cluster=devnet`
}

async function transferWithMemo(connection, from, to, lamports, memo, signers = null) {
  if (DRY) {
    console.log(`[dry-run] ${memo} · ${lamports} lamports`)
    return 'DRY_RUN'
  }
  const toPubkey = to instanceof PublicKey ? to : to.publicKey
  const tx = new Transaction()
    .add(
      SystemProgram.transfer({
        fromPubkey: from.publicKey,
        toPubkey,
        lamports,
      }),
    )
    .add(memoIx(memo, from.publicKey))
  const sig = await sendAndConfirmTransaction(connection, tx, signers || [from], {
    commitment: 'confirmed',
  })
  console.log(`[tx] ${sig}`)
  console.log(`     memo: ${memo}`)
  return sig
}

async function ensureBalance(connection, payer) {
  if (DRY) return
  let bal = await connection.getBalance(payer.publicKey)
  console.log(`[balance] ${payer.publicKey.toBase58()} = ${bal} lamports`)
  if (bal < 0.05 * LAMPORTS_PER_SOL) {
    console.log('[airdrop] requesting 1 SOL…')
    try {
      const sig = await connection.requestAirdrop(payer.publicKey, LAMPORTS_PER_SOL)
      await connection.confirmTransaction(sig, 'confirmed')
      bal = await connection.getBalance(payer.publicKey)
      console.log(`[balance] after airdrop = ${bal}`)
    } catch (e) {
      console.warn('[airdrop] failed:', e.message)
    }
  }
}

function writeEvidence(payload) {
  const out = resolve(root, 'docs/devnet-evidence.json')
  writeFileSync(out, JSON.stringify(payload, null, 2) + '\n')
  const pubDir = resolve(root, 'web/public')
  mkdirSync(pubDir, { recursive: true })
  copyFileSync(out, resolve(pubDir, 'devnet-evidence.json'))
  console.log('[evidence] wrote docs/devnet-evidence.json + web/public/devnet-evidence.json')
}

async function main() {
  const payer = loadPayer()
  const vault = Keypair.generate()
  const connection = DRY ? null : new Connection(RPC, 'confirmed')
  const roomId = `sol-demo-${Date.now()}`

  console.log('=== Spectator market demo (Memo-tagged) ===')
  console.log('payer:', payer.publicKey.toBase58())
  console.log('vault:', vault.publicKey.toBase58())
  console.log('rpc:', DRY ? '(dry-run)' : RPC.replace(/api-key=[^&]+/i, 'api-key=REDACTED'))

  if (!DRY) await ensureBalance(connection, payer)

  const markets = openMarkets()
  console.log('\n1) Open markets')
  // Memo v1 is capped at 32 bytes — keep tags short; full JSON lives in evidence file
  const shortRoom = roomId.slice(-12)
  const openMemo = `ct:open:${shortRoom}` // ≤32
  const openSig = await transferWithMemo(
    connection,
    payer,
    vault,
    Math.floor(0.001 * LAMPORTS_PER_SOL),
    openMemo,
  )

  placeBet(markets.first, 'first_1', BET_LAMPORTS, payer.publicKey.toBase58())
  placeBet(markets.kill, 'kill_2_1', BET_LAMPORTS, payer.publicKey.toBase58())
  placeBet(markets.ply, 'ply_31_60', BET_LAMPORTS, payer.publicKey.toBase58())
  console.log('\n2) Place bets')
  const betMemo = `ct:bet:f1,k21,p3160` // first_1, kill_2_1, ply_31_60
  const betSig = await transferWithMemo(connection, payer, vault, BET_LAMPORTS * 3, betMemo)

  const endgame = {
    roomId,
    eliminated: [false, true, false],
    firstEliminated: 1,
    kill: { killer: 2, victim: 1 },
    ply: 47,
    winner: null,
  }
  const mapped = validateAndMap(endgame)
  if (!mapped.ok) {
    console.error(mapped)
    process.exit(1)
  }
  console.log('\n3) Endgame + winners:', mapped.winners)

  const winningOutcomes = [
    mapped.winners.firstEliminated,
    mapped.winners.kill,
    mapped.winners.plyBucket,
  ].filter(Boolean)

  let payout = 0
  for (const m of Object.values(markets)) {
    for (const bet of m.bets) {
      if (winningOutcomes.includes(bet.outcome)) payout += bet.lamports
    }
  }

  console.log('\n4) Resolve → payout', winningOutcomes)
  const resolveMemo = `ct:res:f1|k21|p3160` // one-truth winners
  let resolveSig = 'DRY_RUN'
  if (payout > 0) {
    resolveSig = await transferWithMemo(
      connection,
      vault,
      payer.publicKey,
      payout,
      resolveMemo,
      [vault],
    )
  }

  const evidence = {
    network: 'solana-devnet',
    capturedAt: new Date().toISOString(),
    rpcProvider: 'configured via SOLANA_RPC_URL (key not committed)',
    script: 'scripts/market-demo.mjs',
    memoProgram: MEMO_PROGRAM_ID.toBase58(),
    note: 'Spectators only; player stakes never enter these markets. Memo tags show intent on explorer.',
    payer: payer.publicKey.toBase58(),
    vault: vault.publicKey.toBase58(),
    flow: ['open_markets', 'place_bets', 'simulate_endgame', 'resolve_payout'],
    endgame,
    winners: mapped.winners,
    payoutLamports: payout,
    dryRun: DRY,
    transactions: {
      open_markets: {
        signature: openSig,
        explorer: DRY ? null : explorerUrl(openSig),
        memo: openMemo,
      },
      place_bets: {
        signature: betSig,
        explorer: DRY ? null : explorerUrl(betSig),
        memo: betMemo,
      },
      resolve_payout: {
        signature: resolveSig,
        explorer: DRY ? null : explorerUrl(resolveSig),
        memo: resolveMemo,
      },
    },
  }

  if (!DRY) writeEvidence(evidence)

  console.log('\n=== Done ===')
  console.log(JSON.stringify({ ...evidence, transactions: undefined, txSigs: {
    open: openSig,
    bet: betSig,
    resolve: resolveSig,
  } }, null, 2))
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
