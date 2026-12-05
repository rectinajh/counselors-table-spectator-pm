#!/usr/bin/env node
/**
 * Minimal Solana spectator market demo (web3.js).
 * Flow: open markets → place bet → resolve with endgame winners → payout.
 *
 * Uses a fee-payer keypair + ephemeral market vault. State is tracked in-memory
 * (and printed); on-chain evidence is SOL transfers + memo-like logs in console.
 *
 * Env:
 *   SOLANA_RPC_URL      (default https://api.devnet.solana.com)
 *   SOLANA_PRIVATE_KEY  base58 secret (optional — ephemeral keypair if unset)
 *   DEMO_DRY_RUN=1      skip RPC, print planned steps only
 */
import {
  Connection,
  Keypair,
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
  sendAndConfirmTransaction,
} from '@solana/web3.js'
import bs58 from 'bs58'
import { readFileSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { validateAndMap } from '../server/endgame.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')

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
    console.warn('[market-demo] SOLANA_PRIVATE_KEY unset — using ephemeral keypair (airdrop may be needed)')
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

/** @typedef {{ id: string, outcomes: string[], pools: Record<string, number>, bets: Array<{outcome: string, lamports: number, better: string}> }} Market */

function openMarkets() {
  /** @type {Record<string, Market>} */
  const markets = {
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
  return markets
}

function placeBet(market, outcome, lamports, better) {
  if (!market.outcomes.includes(outcome)) throw new Error(`bad outcome ${outcome}`)
  market.pools[outcome] = (market.pools[outcome] || 0) + lamports
  market.bets.push({ outcome, lamports, better })
}

async function transfer(connection, from, to, lamports, label) {
  if (DRY) {
    console.log(`[dry-run] transfer ${lamports} lamports (${label}) → ${to.publicKey?.toBase58?.() || to}`)
    return 'DRY_RUN'
  }
  const toPubkey = to instanceof PublicKey ? to : to.publicKey
  const tx = new Transaction().add(
    SystemProgram.transfer({
      fromPubkey: from.publicKey,
      toPubkey,
      lamports,
    }),
  )
  const sig = await sendAndConfirmTransaction(connection, tx, [from], {
    commitment: 'confirmed',
  })
  console.log(`[tx] ${label}: ${sig}`)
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
      console.warn('Fund the wallet manually or set DEMO_DRY_RUN=1')
    }
  }
}

async function main() {
  const payer = loadPayer()
  const vault = Keypair.generate()
  const connection = DRY ? null : new Connection(RPC, 'confirmed')

  console.log('=== Spectator market demo ===')
  console.log('payer:', payer.publicKey.toBase58())
  console.log('vault:', vault.publicKey.toBase58())
  console.log('rpc:', DRY ? '(dry-run)' : RPC)

  if (!DRY) await ensureBalance(connection, payer)

  const markets = openMarkets()
  console.log('\n1) Open markets:', Object.keys(markets).join(', '))

  // Fund vault with a tiny open fee (marks market live on-chain)
  await transfer(connection, payer, vault, Math.floor(0.001 * LAMPORTS_PER_SOL), 'open_markets')

  // Place demo bets
  placeBet(markets.first, 'first_1', BET_LAMPORTS, payer.publicKey.toBase58())
  placeBet(markets.kill, 'kill_2_1', BET_LAMPORTS, payer.publicKey.toBase58())
  placeBet(markets.ply, 'ply_31_60', BET_LAMPORTS, payer.publicKey.toBase58())
  console.log('\n2) Place bets (off-book pools + on-chain deposit to vault)')
  const totalBet = BET_LAMPORTS * 3
  await transfer(connection, payer, vault, totalBet, 'place_bets')
  console.log('pools:', {
    first: markets.first.pools,
    kill: markets.kill.pools,
    ply: markets.ply.pools,
  })

  // Simulate endgame
  const endgame = {
    roomId: `sol-demo-${Date.now()}`,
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

  // Resolve: pay winning outcome stakes back to better from vault
  const winningOutcomes = [
    mapped.winners.firstEliminated,
    mapped.winners.kill,
    mapped.winners.plyBucket,
  ].filter(Boolean)

  console.log('\n4) Resolve → payout winners', winningOutcomes)
  let payout = 0
  for (const m of Object.values(markets)) {
    for (const bet of m.bets) {
      if (winningOutcomes.includes(bet.outcome)) {
        payout += bet.lamports
      }
    }
  }
  // Return stake + open fee remainder conceptually; MVP returns winning stakes
  if (payout > 0) {
    if (DRY) {
      console.log(`[dry-run] payout ${payout} lamports to ${payer.publicKey.toBase58()}`)
    } else {
      // Vault signs return; need vault funded — we already deposited
      const tx = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: vault.publicKey,
          toPubkey: payer.publicKey,
          lamports: payout,
        }),
      )
      const sig = await sendAndConfirmTransaction(connection, tx, [vault], {
        commitment: 'confirmed',
      })
      console.log(`[tx] resolve_payout: ${sig}`)
    }
  }

  console.log('\n=== Done ===')
  console.log(
    JSON.stringify(
      {
        dryRun: DRY,
        payer: payer.publicKey.toBase58(),
        vault: vault.publicKey.toBase58(),
        endgame,
        winners: mapped.winners,
        payoutLamports: payout,
        note: 'Spectators only; player stakes never enter these markets.',
      },
      null,
      2,
    ),
  )
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
