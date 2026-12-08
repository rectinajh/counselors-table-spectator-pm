import {
  Connection,
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
  LAMPORTS_PER_SOL,
} from '@solana/web3.js'

const MEMO_PROGRAM_ID = new PublicKey('Memo1UhkJRfHyvLMcVucJwxXeuD728EqVDDwQDxFMNo')
const BET_LAMPORTS = Math.floor(0.001 * LAMPORTS_PER_SOL)

export function getProvider() {
  if (typeof window === 'undefined') return null
  const p = window.solana
  if (p?.isPhantom) return p
  return p || null
}

export function explorerTx(sig) {
  return `https://explorer.solana.com/tx/${sig}?cluster=devnet`
}

export async function connectWallet() {
  const provider = getProvider()
  if (!provider) {
    throw new Error('Phantom not found — install Phantom and switch to Devnet')
  }
  const res = await provider.connect()
  return {
    provider,
    publicKey: res.publicKey || provider.publicKey,
  }
}

/**
 * Send a small SOL transfer to vault + Memo tag (ct:bet:…).
 * RPC defaults to public devnet; override with VITE_SOLANA_RPC_URL.
 */
export async function placeOnChainBet({
  vaultAddress,
  memo,
  rpcUrl,
}) {
  const { provider, publicKey } = await connectWallet()
  const connection = new Connection(
    rpcUrl || import.meta.env.VITE_SOLANA_RPC_URL || 'https://api.devnet.solana.com',
    'confirmed',
  )
  const vault = new PublicKey(vaultAddress)
  const from = new PublicKey(publicKey.toString())

  // Memo v1 max 32 bytes
  const memoText = memo.slice(0, 32)
  const tx = new Transaction().add(
    SystemProgram.transfer({
      fromPubkey: from,
      toPubkey: vault,
      lamports: BET_LAMPORTS,
    }),
    new TransactionInstruction({
      keys: [{ pubkey: from, isSigner: true, isWritable: true }],
      programId: MEMO_PROGRAM_ID,
      data: new TextEncoder().encode(memoText),
    }),
  )
  tx.feePayer = from
  const { blockhash } = await connection.getLatestBlockhash()
  tx.recentBlockhash = blockhash

  const signed = await provider.signAndSendTransaction(tx)
  const sig = typeof signed === 'string' ? signed : signed.signature
  await connection.confirmTransaction(sig, 'confirmed')
  return {
    signature: sig,
    explorer: explorerTx(sig),
    lamports: BET_LAMPORTS,
    wallet: from.toBase58(),
  }
}

export { BET_LAMPORTS }
