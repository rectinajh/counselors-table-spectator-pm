/**
 * Anyone can audit a recorded AI Tavern match:
 *  1. every move is in legalMoves for the seat to move (replayed from the opening position)
 *  2. every stored board snapshot matches the replay
 *  3. every stored price is recomputed exactly from the board (pure pricing function)
 *  4. the settlement outcomes follow from the final board
 *   npm run arena:audit [-- path/to/match.json]
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { applyMove, initialBoard, legalMoves, winner, type Seat } from '../shared/rules/index'
import { liveOdds, winningOutcomes } from '../shared/arena/odds'
import { compact } from '../server/arena/engine'

const path = resolve(process.argv[2] || 'docs/arena-match.json')
const rec = JSON.parse(readFileSync(path, 'utf8'))
let b = initialBoard()
let firstOut: Seat | null = null
let fails = 0
const close = (a: number[], c: number[]) => a.every((x, i) => Math.abs(x - c[i]) < 1e-9)
const fail = (msg: string) => {
  fails++
  console.error(`✗ ${msg}`)
}

for (const f of rec.frames) {
  if (f.ply > 0) {
    const seat = b.turn
    if (f.seat !== seat) fail(`ply ${f.ply}: expected seat ${seat} to move, got ${f.seat}`)
    const ok = legalMoves(b, seat).some((m) => m.from.x === f.from && m.to.x === f.to)
    if (!ok) fail(`ply ${f.ply}: ${f.from}->${f.to} not in legalMoves`)
    const before = [...b.eliminated]
    b = applyMove(b, seat, { x: f.from, y: 0 }, { x: f.to, y: 0 }).board
    if (firstOut == null) {
      const s = ([0, 1, 2] as Seat[]).find((i) => !before[i] && b.eliminated[i])
      if (s != null) firstOut = s
    }
  }
  if (JSON.stringify(compact(b)) !== JSON.stringify(f.cells)) fail(`ply ${f.ply}: board snapshot mismatch`)
  const o = liveOdds(b, firstOut)
  if (!close(o.winner, f.odds.winner) || !close(o.first, f.odds.first) || !close(o.length, f.odds.length)) {
    fail(`ply ${f.ply}: odds not reproducible from board`)
  }
}

const w = winner(b)
if (rec.end?.result) {
  const r = rec.end.result
  if (r.winner !== w) fail(`winner ${r.winner} != replay ${w}`)
  if (r.firstOut !== firstOut) fail(`firstOut ${r.firstOut} != replay ${firstOut}`)
  if (r.finalPly !== b.ply) fail(`finalPly ${r.finalPly} != replay ${b.ply}`)
  console.log('settlement', winningOutcomes(r))
}
const llm = rec.frames.filter((f: any) => f.source === 'llm').length
console.log(
  `${fails ? '✗ FAILED' : '✓ audit passed'}: ${rec.frames.length - 1} plies replayed (${llm} DeepSeek picks), ` +
    `${rec.chain?.txs?.length ?? 0} devnet memos listed — ${path}`,
)
process.exit(fails ? 1 : 0)
