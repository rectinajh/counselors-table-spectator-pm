import {
  Connection,
  Keypair,
  PublicKey,
  Transaction,
  TransactionInstruction,
  sendAndConfirmTransaction,
} from '@solana/web3.js'
import bs58 from 'bs58'
import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { resolve } from 'node:path'
import { solanaRpc } from './env'

export const MEMO_PROGRAM_ID = new PublicKey('Memo1UhkJRfHyvLMcVucJwxXeuD728EqVDDwQDxFMNo')

export function loadOracleKey(): Keypair | null {
  const raw = process.env.SOLANA_PRIVATE_KEY
  if (raw) {
    const t = raw.trim()
    return t.startsWith('[') ? Keypair.fromSecretKey(Uint8Array.from(JSON.parse(t))) : Keypair.fromSecretKey(bs58.decode(t))
  }
  const p = process.env.SOLANA_KEYPAIR || resolve(homedir(), '.config/solana/id.json')
  if (!existsSync(p)) return null
  return Keypair.fromSecretKey(Uint8Array.from(JSON.parse(readFileSync(p, 'utf8'))))
}

export type MemoTx = { kind: string; ply: number; memo: string; signature: string; explorer: string }

export class MemoPoster {
  private conn: Connection
  constructor(private signer: Keypair) {
    this.conn = new Connection(solanaRpc(), 'confirmed')
  }
  get pubkey() {
    return this.signer.publicKey.toBase58()
  }
  async post(kind: string, ply: number, memo: string): Promise<MemoTx | null> {
    if (Buffer.byteLength(memo, 'utf8') > 32) throw new Error(`memo too long: ${memo}`)
    const tx = new Transaction().add(
      new TransactionInstruction({
        keys: [{ pubkey: this.signer.publicKey, isSigner: true, isWritable: true }],
        programId: MEMO_PROGRAM_ID,
        data: Buffer.from(memo, 'utf8'),
      }),
    )
    try {
      const signature = await sendAndConfirmTransaction(this.conn, tx, [this.signer], { commitment: 'confirmed' })
      return { kind, ply, memo, signature, explorer: `https://explorer.solana.com/tx/${signature}?cluster=devnet` }
    } catch (e: any) {
      console.warn(`[memo] ${kind} failed: ${e?.message ?? e}`)
      return null
    }
  }
}
