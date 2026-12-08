import { oddsMemo } from '../../shared/arena/odds'
import { MEMO_PROGRAM_ID, MemoPoster, loadOracleKey, type MemoTx } from './chain'
import { runMatch, type Frame, type MatchEnd, type MatchMeta, type RunOpts } from './engine'

export type MatchRecord = {
  meta: MatchMeta | null
  frames: Frame[]
  end: MatchEnd | null
  chain: { network: string; memoProgram: string; oracle: string | null; txs: MemoTx[] }
}

export type SessionEvent =
  | { type: 'meta'; data: MatchMeta }
  | { type: 'frame'; data: Frame }
  | { type: 'chain'; data: MemoTx }
  | { type: 'end'; data: MatchEnd }

const CHECKPOINT_EVERY = 30

export async function runSession(
  opts: RunOpts & { memo?: boolean; onEvent?: (e: SessionEvent) => void },
): Promise<MatchRecord> {
  const signer = opts.memo ? loadOracleKey() : null
  const poster = signer ? new MemoPoster(signer) : null
  const rec: MatchRecord = {
    meta: null,
    frames: [],
    end: null,
    chain: { network: 'solana-devnet', memoProgram: MEMO_PROGRAM_ID.toBase58(), oracle: poster?.pubkey ?? null, txs: [] },
  }
  const emit = (e: SessionEvent) => opts.onEvent?.(e)
  const post = async (kind: string, ply: number, memo: string) => {
    if (!poster) return
    const tx = await poster.post(kind, ply, memo)
    if (tx) {
      rec.chain.txs.push(tx)
      emit({ type: 'chain', data: tx })
    }
  }

  let outCount = 0
  for await (const step of runMatch(opts)) {
    if (step.meta) {
      rec.meta = step.meta
      emit({ type: 'meta', data: step.meta })
      await post('open', 0, `ct:ai:open:${step.meta.id.slice(-12)}`)
    }
    if (step.frame) {
      const f = step.frame
      rec.frames.push(f)
      emit({ type: 'frame', data: f })
      const outs = f.eliminated.filter(Boolean).length
      const elim = outs > outCount
      outCount = outs
      if (f.ply > 0 && (f.ply % CHECKPOINT_EVERY === 0 || (elim && outs < 2))) {
        await post(elim ? 'odds_elim' : 'odds', f.ply, oddsMemo(f.ply, f.odds))
      }
    }
    if (step.end) {
      rec.end = step.end
      const r = step.end.result
      await post('resolve', r?.finalPly ?? rec.frames.at(-1)?.ply ?? 0, r ? `ct:ai:res:w${r.winner}f${r.firstOut}p${r.finalPly}` : 'ct:ai:res:void')
      emit({ type: 'end', data: step.end })
    }
  }
  return rec
}
