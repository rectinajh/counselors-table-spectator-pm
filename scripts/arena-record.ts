/**
 * Record one full AI Tavern match → docs/arena-match.json + web/public/arena-match.json.
 *   npm run arena:record              (DeepSeek seats, no chain)
 *   ARENA_MEMO=1 npm run arena:record (also posts open / odds checkpoints / resolve memos on devnet)
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadDotEnv, redactRpc, solanaRpc } from '../server/arena/env'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
loadDotEnv(root)

const { runSession } = await import('../server/arena/session')
const { PERSONAS } = await import('../shared/arena/personas')

const memo = process.env.ARENA_MEMO === '1'
const maxPly = Number(process.env.ARENA_MAX_PLY || 360)
console.log(`[arena] model=${process.env.DEEPSEEK_MODEL || 'deepseek-chat'} key=${process.env.DEEPSEEK_API_KEY ? 'set' : 'MISSING'} memo=${memo} rpc=${memo ? redactRpc(solanaRpc()) : '-'}`)

const pct = (xs: number[]) => xs.map((p) => `${Math.round(p * 100)}`.padStart(3)).join(' /')
const rec = await runSession({
  memo,
  maxPly,
  onEvent: (e) => {
    if (e.type === 'frame') {
      const f = e.data
      const who = f.seat == null ? 'start   ' : PERSONAS[f.seat].name.padEnd(8)
      const say = f.say ? ` "${f.say}"` : ''
      console.log(`p${String(f.ply).padStart(3)} ${who} ${f.piece ?? ''} ${f.from ?? ''}->${f.to ?? ''} win%[${pct(f.odds.winner)}] ${f.source}${say}`)
      for (const ev of f.events) if (/ELIMINATED|froze/.test(ev)) console.log(`      ${ev}`)
    }
    if (e.type === 'chain') console.log(`      [devnet] ${e.data.kind} ${e.data.memo} ${e.data.signature.slice(0, 16)}…`)
    if (e.type === 'end') console.log('[arena] end', JSON.stringify(e.data))
  },
})

const json = JSON.stringify(rec) + '\n'
for (const p of ['docs/arena-match.json', 'web/public/arena-match.json']) {
  const out = resolve(root, p)
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, json)
}
const llm = rec.frames.filter((f) => f.source === 'llm').length
console.log(`[arena] wrote ${rec.frames.length} frames (${llm} LLM picks) → docs/arena-match.json, web/public/arena-match.json`)
