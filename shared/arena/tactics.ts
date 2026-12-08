import {
  NODE_COUNT,
  PIECE_POINTS,
  Piece,
  afterMoveForCheck,
  isPseudoLegalMove,
  findGeneral,
  legalMoves,
  type BoardState,
  type LegalMove,
  type Seat,
} from '../rules/index'

export const PIECE_NAME: Record<number, string> = {
  [Piece.General]: 'King',
  [Piece.Advisor]: 'Guard',
  [Piece.Elephant]: 'Bishop',
  [Piece.Horse]: 'Knight',
  [Piece.Chariot]: 'Rook',
  [Piece.Cannon]: 'Cannon',
  [Piece.Soldier]: 'Pawn',
}

const KING_VALUE = 1000

export type Candidate = {
  move: LegalMove
  piece: Piece
  capture: Piece
  capturedSeat: Seat | null
  givesCheck: Seat[]
  hanging: boolean
  score: number
  tag: string
}

function material(b: BoardState, seat: Seat): number {
  let s = 0
  for (const c of b.cells) if (c.seat === seat) s += PIECE_POINTS[c.piece] ?? 0
  return s
}

function value(p: Piece): number {
  return p === Piece.General ? KING_VALUE : PIECE_POINTS[p] ?? 0
}

/** Is `node` attacked by any live seat other than `seat`? Geometry only (pseudo-legal). */
export function attackedBy(b: BoardState, seat: Seat, node: number): Seat[] {
  const out = new Set<Seat>()
  for (let f = 0; f < NODE_COUNT; f++) {
    const c = b.cells[f]
    if (c.seat == null || c.seat === seat || c.piece === Piece.Empty) continue
    if (b.eliminated[c.seat]) continue
    if (isPseudoLegalMove(b, c.seat as Seat, { x: f, y: 0 }, { x: node, y: 0 })) out.add(c.seat as Seat)
  }
  return [...out]
}

function checksAfter(after: BoardState, seat: Seat): Seat[] {
  const out: Seat[] = []
  for (const s of [0, 1, 2] as Seat[]) {
    if (s === seat || after.eliminated[s]) continue
    const k = findGeneral(after, s)
    if (k == null) continue
    for (let f = 0; f < NODE_COUNT; f++) {
      const c = after.cells[f]
      if (c.seat !== seat) continue
      if (isPseudoLegalMove(after, seat, { x: f, y: 0 }, { x: k, y: 0 })) {
        out.push(s)
        break
      }
    }
  }
  return out
}

function nextSeat(b: BoardState, seat: Seat): Seat | null {
  for (let i = 1; i <= 2; i++) {
    const s = ((seat + i) % 3) as Seat
    if (!b.eliminated[s]) return s
  }
  return null
}

/** One-ply tactical scoring so the LLM chooses among sane options. */
export function rankCandidates(b: BoardState, seat: Seat, moves: LegalMove[]): Candidate[] {
  const alive = b.eliminated.filter((e) => !e).length
  const opp = nextSeat(b, seat)
  // Keep midgames longer: only squeeze a thin duel endgame (not every check).
  const squeeze = alive === 2 && opp != null && material(b, opp) <= 110
  const oppMovesBefore = squeeze && opp != null ? legalMoves(b, opp).length : 0
  const early = b.ply < 120
  const threeWay = alive === 3
  const out: Candidate[] = moves.map((m) => {
    const piece = b.cells[m.from.x].piece
    const capturedSeat = (b.cells[m.to.x].seat ?? null) as Seat | null
    const after = afterMoveForCheck(b, seat, m.from, m.to)
    const givesCheck = checksAfter(after, seat)
    const hanging = attackedBy(after, seat, m.to.x).length > 0
    // Three-way: prefer solid development over early bloodbaths.
    let score = value(m.capture) * (threeWay && m.capture !== Piece.General ? 0.65 : 1)
    if (hanging) score -= value(piece) * (threeWay ? 1.35 : 0.9)
    score += givesCheck.length * (threeWay ? 6 : 22)
    let smothers = false
    if (opp != null && !after.eliminated[opp] && (givesCheck.includes(opp) || squeeze)) {
      const left = legalMoves(after, opp).length
      if (left === 0) {
        smothers = true
        score += 900
      } else if (squeeze) {
        score += (oppMovesBefore - left) * 4
      }
    }
    const wasAttacked = attackedBy(b, seat, m.from.x).length > 0
    if (wasAttacked && !hanging) score += value(piece) * 0.7
    if (piece === Piece.General && m.capture === Piece.Empty) score -= 10
    if (early && m.capture === Piece.Empty && !givesCheck.length && !hanging) {
      if (piece === Piece.Horse || piece === Piece.Cannon || piece === Piece.Chariot || piece === Piece.Soldier) score += 6
    }
    // Don't open the King early.
    if (threeWay && piece === Piece.General) score -= 15
    score += Math.random() * 22
    const bits: string[] = [`${PIECE_NAME[piece]} ${m.from.x}->${m.to.x}`]
    if (m.capture !== Piece.Empty) bits.push(`captures ${PIECE_NAME[m.capture]}(seat${capturedSeat})`)
    if (givesCheck.length) bits.push(`checks seat${givesCheck.join('+')}`)
    if (smothers) bits.push(`LEAVES seat${opp} WITH NO LEGAL MOVE (eliminates)`)
    if (hanging) bits.push('lands en prise')
    if (wasAttacked && !hanging) bits.push('escapes attack')
    return { move: m, piece, capture: m.capture, capturedSeat, givesCheck, hanging, score, tag: bits.join(', ') }
  })
  out.sort((a, b2) => b2.score - a.score)
  return out
}
