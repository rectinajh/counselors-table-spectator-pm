/**
 * Live in-play pricing. Pure function of the board so anyone can recompute every
 * price from the recorded frames (and from the odds checkpoints posted on devnet).
 */
import {
  PIECE_POINTS,
  Piece,
  generatePseudoLegalMoves,
  isInCheck,
  type BoardState,
  type Seat,
} from '../rules/index'

export const LEN_EDGES = [200, 360] as const
export const MARGIN = 0.06
const T_WIN = 90
const T_OUT = 60

export type MarketId = 'winner' | 'first' | 'length'

export const ARENA_MARKETS: { id: MarketId; title: string; outcomes: string[] }[] = [
  { id: 'winner', title: 'Who wins the table?', outcomes: ['win_0', 'win_1', 'win_2'] },
  { id: 'first', title: 'Who is eliminated first?', outcomes: ['first_0', 'first_1', 'first_2'] },
  {
    id: 'length',
    title: 'Game length (plies)',
    outcomes: [`len_le_${LEN_EDGES[0]}`, `len_${LEN_EDGES[0] + 1}_${LEN_EDGES[1]}`, `len_gt_${LEN_EDGES[1]}`],
  },
]

export type Odds = {
  winner: number[]
  first: number[]
  length: number[]
  /** Market already decided (no more betting) */
  closed: Record<MarketId, boolean>
  strength: number[]
}

export function material(b: BoardState, seat: Seat): number {
  let s = 0
  for (const c of b.cells) if (c.seat === seat && c.piece !== Piece.Empty) s += PIECE_POINTS[c.piece as Piece] ?? 0
  return s
}

export function strength(b: BoardState, seat: Seat): number {
  if (b.eliminated[seat]) return 0
  const mob = generatePseudoLegalMoves(b, seat).length
  return material(b, seat) + 1.2 * mob - (isInCheck(b, seat) ? 60 : 0)
}

function softmax(xs: number[], mask: boolean[], t: number): number[] {
  const live = xs.filter((_, i) => mask[i])
  if (!live.length) return xs.map(() => 0)
  const m = Math.max(...live)
  const e = xs.map((x, i) => (mask[i] ? Math.exp((x - m) / t) : 0))
  const z = e.reduce((a, v) => a + v, 0)
  return e.map((v) => v / z)
}

export function liveOdds(b: BoardState, firstOut: Seat | null): Odds {
  const seats = [0, 1, 2] as Seat[]
  const s = seats.map((i) => strength(b, i))
  const alive = seats.map((i) => !b.eliminated[i])
  const aliveN = alive.filter(Boolean).length

  const winner = aliveN === 1 ? alive.map((a) => (a ? 1 : 0)) : softmax(s, alive, T_WIN)

  const first =
    firstOut != null
      ? seats.map((i) => (i === firstOut ? 1 : 0))
      : softmax(
          s.map((x) => -x),
          alive,
          T_OUT,
        )

  const totalMat = seats.reduce((a, i) => a + (alive[i] ? material(b, i) : 0), 0)
  const meanRemaining = aliveN === 1 ? 0 : 20 + totalMat / (aliveN === 3 ? 9 : 6)
  const cdf = (x: number) => (x <= b.ply ? 1 : meanRemaining <= 0 ? 1 : 1 - Math.exp(-(x - b.ply) / meanRemaining))
  let length: number[]
  if (aliveN === 1) {
    length = [b.ply <= LEN_EDGES[0] ? 1 : 0, b.ply > LEN_EDGES[0] && b.ply <= LEN_EDGES[1] ? 1 : 0, b.ply > LEN_EDGES[1] ? 1 : 0]
  } else {
    const c1 = b.ply > LEN_EDGES[0] ? 0 : cdf(LEN_EDGES[0])
    const c2 = b.ply > LEN_EDGES[1] ? 0 : cdf(LEN_EDGES[1])
    length = [c1, Math.max(0, c2 - c1), 1 - Math.max(c1, c2)]
  }

  return {
    winner,
    first,
    length,
    closed: { winner: aliveN === 1, first: firstOut != null, length: aliveN === 1 || b.ply > LEN_EDGES[1] },
    strength: s.map((x) => Math.round(x)),
  }
}

/** Decimal price shown to spectators (house margin baked in). */
export function decimalOdds(p: number): number {
  if (p <= 0) return 0
  const d = 1 / Math.min(0.99, p * (1 + MARGIN))
  return Math.max(1.01, Math.min(50, Math.round(d * 100) / 100))
}

export function lengthBucket(ply: number): string {
  if (ply <= LEN_EDGES[0]) return ARENA_MARKETS[2].outcomes[0]
  if (ply <= LEN_EDGES[1]) return ARENA_MARKETS[2].outcomes[1]
  return ARENA_MARKETS[2].outcomes[2]
}

export type ArenaResult = { winner: Seat; firstOut: Seat; firstOutBy: Seat | null; finalPly: number }

export function winningOutcomes(r: ArenaResult): Record<MarketId, string> {
  return { winner: `win_${r.winner}`, first: `first_${r.firstOut}`, length: lengthBucket(r.finalPly) }
}

export function oddsVector(o: Odds, m: MarketId): number[] {
  return m === 'winner' ? o.winner : m === 'first' ? o.first : o.length
}

/** ≤32 bytes for Memo v1: ct:ai:o:p<ply>:<w0>/<w1>/<w2> */
export function oddsMemo(ply: number, o: Odds): string {
  return `ct:ai:o:p${ply}:${o.winner.map((p) => Math.round(p * 100)).join('/')}`
}
