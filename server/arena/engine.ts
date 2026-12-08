/**
 * AI Tavern match runner: three persona seats, every move chosen from legalMoves
 * (vendored @sanguo/rules), live odds recomputed after each ply.
 */
import {
  Piece,
  applyMove,
  initialBoard,
  isInCheck,
  legalMoves,
  winner as winnerOf,
  type BoardState,
  type Seat,
} from '../../shared/rules/index'
import { PERSONAS } from '../../shared/arena/personas'
import { PIECE_NAME, rankCandidates } from '../../shared/arena/tactics'
import { liveOdds, material, type ArenaResult, type Odds } from '../../shared/arena/odds'
import { askDeepSeek, deepseekEnabled, deepseekModel, type ChatMsg } from './deepseek'

export type CompactCells = [number, number, number][]

export type Frame = {
  ply: number
  seat: Seat | null
  from: number | null
  to: number | null
  piece: string | null
  capture: string | null
  capturedSeat: Seat | null
  say: string | null
  selfWin: number | null
  source: 'llm' | 'fallback' | 'start'
  fallbackReason?: string
  latencyMs: number
  cells: CompactCells
  eliminated: boolean[]
  turn: Seat
  inCheck: boolean[]
  material: number[]
  odds: Odds
  events: string[]
}

export type MatchMeta = {
  id: string
  startedAt: string
  model: string
  engine: string
  personas: { seat: number; id: string; name: string; title: string; color: string; style: string }[]
  disclosure: string
}

export type MatchEnd = {
  result: ArenaResult | null
  voided: boolean
  outOrder: { seat: Seat; ply: number; by: Seat | null }[]
}

export const DISCLOSURE =
  'Parody homage: Claude commands House Stark, ChatGPT House Lannister, DeepSeek House Targaryen — all three seats run on the same DeepSeek model with different persona prompts. Not affiliated with Anthropic, OpenAI, DeepSeek or HBO.'

export function compact(b: BoardState): CompactCells {
  const out: CompactCells = []
  b.cells.forEach((c, i) => {
    if (c.piece !== Piece.Empty && c.seat != null) out.push([i, c.piece, c.seat])
  })
  return out
}

const name = (s: Seat | null) => (s == null ? '—' : `${PERSONAS[s].name}(${PERSONAS[s].house})`)

function snapshot(b: BoardState, firstOut: Seat | null) {
  const seats = [0, 1, 2] as Seat[]
  return {
    cells: compact(b),
    eliminated: [...b.eliminated],
    turn: b.turn,
    inCheck: seats.map((s) => !b.eliminated[s] && isInCheck(b, s)),
    material: seats.map((s) => material(b, s)),
    odds: liveOdds(b, firstOut),
  }
}

function userPrompt(b: BoardState, seat: Seat, tags: string[], talk: string[]): string {
  const seats = [0, 1, 2] as Seat[]
  const table = seats
    .map((s) =>
      b.eliminated[s]
        ? `${PERSONAS[s].name}(seat${s}): ELIMINATED`
        : `${PERSONAS[s].name}(seat${s}): material ${material(b, s)}${isInCheck(b, s) ? ', IN CHECK' : ''}`,
    )
    .join('; ')
  return [
    `You are ${PERSONAS[seat].name} (seat${seat}). Ply ${b.ply}.`,
    `Table: ${table}.`,
    talk.length ? `Recent table talk: ${talk.join(' | ')}` : 'The game just started.',
    'Capturing a King, or leaving a player with no legal move, eliminates that player.',
    b.eliminated.some(Boolean)
      ? 'Only two houses remain: this is now a duel — prefer finishing moves when they exist.'
      : 'Three houses still live: develop calmly, trade fairly, keep your King safe. Prefer quiet improving moves over early all-in attacks.',
    'Avoid moves that land en prise unless they win more.',
    'candidate_moves:',
    ...tags.map((t, i) => `${i}: ${t}`),
  ].join('\n')
}

export type RunOpts = { maxPly?: number; topK?: number; delayMs?: number; id?: string }

export async function* runMatch(opts: RunOpts = {}): AsyncGenerator<{ meta?: MatchMeta; frame?: Frame; end?: MatchEnd }> {
  const maxPly = opts.maxPly ?? 360
  const topK = opts.topK ?? 10
  const meta: MatchMeta = {
    id: opts.id ?? `ai-${Date.now().toString(36)}`,
    startedAt: new Date().toISOString(),
    model: deepseekEnabled() ? deepseekModel() : 'offline-fallback',
    engine: 'vendored @sanguo/rules legalMoves (TS mirror of server/internal/rules)',
    personas: PERSONAS.map(({ seat, id, name: n, house, title, color, style }) => ({
      seat,
      id,
      name: n,
      house,
      title,
      color,
      style,
    })),
    disclosure: DISCLOSURE,
  }
  yield { meta }

  let b = initialBoard()
  let firstOut: Seat | null = null
  const outOrder: MatchEnd['outOrder'] = []
  const talk: string[] = []

  yield {
    frame: {
      ply: 0,
      seat: null,
      from: null,
      to: null,
      piece: null,
      capture: null,
      capturedSeat: null,
      say: null,
      selfWin: null,
      source: 'start',
      latencyMs: 0,
      ...snapshot(b, null),
      events: [
        '[SYSTEM] AI Tavern open. Claude→Stark · ChatGPT→Lannister · DeepSeek→Targaryen. Spectator markets live.',
      ],
    },
  }

  while (winnerOf(b) === null && b.ply < maxPly) {
    const seat = b.turn
    const moves = legalMoves(b, seat)
    if (!moves.length) break
    const ranked = rankCandidates(b, seat, moves).slice(0, topK)
    const t0 = Date.now()
    const msgs: ChatMsg[] = [
      { role: 'system', content: PERSONAS[seat].system },
      { role: 'user', content: userPrompt(b, seat, ranked.map((c) => c.tag), talk.slice(-4)) },
    ]
    const { reply, error } = await askDeepSeek(msgs)
    let pick = 0
    let source: Frame['source'] = 'fallback'
    let fallbackReason = error
    if (reply && reply.pick >= 0 && reply.pick < ranked.length) {
      pick = reply.pick
      source = 'llm'
      fallbackReason = undefined
    } else if (reply) {
      fallbackReason = 'PICK_OUT_OF_RANGE'
    } else if (!fallbackReason) {
      fallbackReason = 'BAD_JSON'
    }
    const cand = ranked[pick]
    const before = [...b.eliminated]
    const res = applyMove(b, seat, cand.move.from, cand.move.to)
    b = res.board
    const latencyMs = Date.now() - t0

    const events: string[] = []
    if (cand.capture !== Piece.Empty && cand.capture !== Piece.General) {
      events.push(`${name(seat)}'s ${PIECE_NAME[cand.piece]} takes ${name(cand.capturedSeat)}'s ${PIECE_NAME[cand.capture]}.`)
    }
    for (const s of [0, 1, 2] as Seat[]) {
      if (!before[s] && b.eliminated[s]) {
        const by = cand.capture === Piece.General && cand.capturedSeat === s ? seat : null
        outOrder.push({ seat: s, ply: b.ply, by })
        if (firstOut == null) firstOut = s
        events.push(
          by != null
            ? `ELIMINATED — ${name(by)} captures ${name(s)}'s King at ply ${b.ply}.`
            : `ELIMINATED — ${name(s)} has no legal move left at ply ${b.ply}.`,
        )
      }
    }
    for (const s of cand.givesCheck) if (!b.eliminated[s]) events.push(`CHECK on ${name(s)}.`)
    if (source === 'fallback') events.push(`${name(seat)} froze (${fallbackReason}) — auto-pilot plays the top-ranked move.`)

    const say = source === 'llm' && reply?.say ? reply.say : null
    if (say) talk.push(`${name(seat)}: "${say}"`)

    yield {
      frame: {
        ply: b.ply,
        seat,
        from: cand.move.from.x,
        to: cand.move.to.x,
        piece: PIECE_NAME[cand.piece],
        capture: cand.capture !== Piece.Empty ? PIECE_NAME[cand.capture] : null,
        capturedSeat: cand.capturedSeat,
        say,
        selfWin: source === 'llm' ? reply?.win ?? null : null,
        source,
        fallbackReason,
        latencyMs,
        ...snapshot(b, firstOut),
        events,
      },
    }
    if (opts.delayMs) await new Promise((r) => setTimeout(r, opts.delayMs))
  }

  const w = winnerOf(b)
  yield {
    end: {
      result:
        w != null && firstOut != null
          ? { winner: w, firstOut, firstOutBy: outOrder[0]?.by ?? null, finalPly: b.ply }
          : null,
      voided: w == null,
      outOrder,
    },
  }
}
