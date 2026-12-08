export const HOUSES = ['Stark', 'Lannister', 'Targaryen']

export const MARKET_DEFS = [
  {
    id: 'first',
    title: 'First eliminated',
    blurb: 'Which house falls first?',
    outcomes: [
      { id: 'first_0', label: 'Stark' },
      { id: 'first_1', label: 'Lannister' },
      { id: 'first_2', label: 'Targaryen' },
    ],
  },
  {
    id: 'kill',
    title: 'Who kills whom',
    blurb: 'Which killing blow ends a house?',
    outcomes: [
      { id: 'kill_0_1', label: 'Stark → Lannister' },
      { id: 'kill_0_2', label: 'Stark → Targaryen' },
      { id: 'kill_1_0', label: 'Lannister → Stark' },
      { id: 'kill_1_2', label: 'Lannister → Targaryen' },
      { id: 'kill_2_0', label: 'Targaryen → Stark' },
      { id: 'kill_2_1', label: 'Targaryen → Lannister' },
    ],
  },
  {
    id: 'ply',
    title: 'Ply buckets',
    blurb: 'How long does the war last?',
    outcomes: [
      { id: 'ply_le_30', label: '≤ 30 plies' },
      { id: 'ply_31_60', label: '31–60 plies' },
      { id: 'ply_gt_60', label: '> 60 plies' },
    ],
  },
]

/** Seed liquidity so odds are defined before the first bet. */
export const SEED = 20

export function emptyPools() {
  const pools = {}
  for (const m of MARKET_DEFS) {
    pools[m.id] = Object.fromEntries(m.outcomes.map((o) => [o.id, SEED]))
  }
  return pools
}

export function marketTotal(pool) {
  return Object.values(pool).reduce((s, n) => s + n, 0)
}

/** Parimutuel: share of pool → implied prob; decimal odds = total / outcome. */
export function outcomeOdds(pool, outcomeId) {
  const total = marketTotal(pool)
  const share = pool[outcomeId] || 0
  if (total <= 0 || share <= 0) {
    return { pct: 0, decimal: null, share, total }
  }
  return {
    pct: (share / total) * 100,
    decimal: total / share,
    share,
    total,
  }
}

/** Winner ticket payout under parimutuel (stake * total / winningShare). */
export function ticketPayout(pool, outcomeId, stake) {
  const { share, total } = outcomeOdds(pool, outcomeId)
  if (!share || !stake) return 0
  return (stake * total) / share
}

/** Combined decimal odds for a three-leg one-truth parlay. */
export function parlayOdds(pools, picks) {
  let combo = 1
  const legs = []
  for (const m of MARKET_DEFS) {
    const oid = picks[m.id]
    const { decimal, pct } = outcomeOdds(pools[m.id], oid)
    if (!decimal) return { combo: null, legs: [] }
    combo *= decimal
    legs.push({ market: m.id, outcome: oid, decimal, pct })
  }
  return { combo, legs }
}

const SCENARIOS = [
  {
    name: 'Lannister first, Targaryen kill, mid war',
    eliminated: [false, true, false],
    firstEliminated: 1,
    kill: { killer: 2, victim: 1 },
    ply: 47,
    winner: null,
  },
  {
    name: 'Stark first, Lannister kill, short war',
    eliminated: [true, false, false],
    firstEliminated: 0,
    kill: { killer: 1, victim: 0 },
    ply: 22,
    winner: null,
  },
  {
    name: 'Targaryen first, Stark kill, long war',
    eliminated: [false, false, true],
    firstEliminated: 2,
    kill: { killer: 0, victim: 2 },
    ply: 71,
    winner: null,
  },
  {
    name: 'Stark first, Targaryen kill, mid war',
    eliminated: [true, false, true],
    firstEliminated: 0,
    kill: { killer: 2, victim: 0 },
    ply: 55,
    winner: 1,
  },
]

export function simulateEndgame() {
  const s = SCENARIOS[Math.floor(Math.random() * SCENARIOS.length)]
  return {
    roomId: `web-demo-${Date.now()}`,
    eliminated: [...s.eliminated],
    firstEliminated: s.firstEliminated,
    kill: { ...s.kill },
    ply: s.ply,
    winner: s.winner,
    scenario: s.name,
  }
}

export function mapWinnersLocal(endgame) {
  const first =
    endgame.firstEliminated == null ? null : `first_${endgame.firstEliminated}`
  const kill =
    endgame.kill == null
      ? null
      : `kill_${endgame.kill.killer}_${endgame.kill.victim}`
  const plyBucket =
    endgame.ply <= 30 ? 'ply_le_30' : endgame.ply <= 60 ? 'ply_31_60' : 'ply_gt_60'
  return { firstEliminated: first, kill, plyBucket }
}

export function chronicleLines(endgame) {
  if (!endgame) return []
  const lines = []
  if (endgame.scenario) lines.push(`Scenario: ${endgame.scenario}`)
  if (endgame.firstEliminated != null) {
    lines.push(`${HOUSES[endgame.firstEliminated]} falls first.`)
  }
  if (endgame.kill) {
    lines.push(
      `${HOUSES[endgame.kill.killer]} eliminates ${HOUSES[endgame.kill.victim]}.`,
    )
  }
  lines.push(`War length: ${endgame.ply} plies.`)
  return lines
}

export function outcomeLabel(outcomeId) {
  for (const m of MARKET_DEFS) {
    const hit = m.outcomes.find((o) => o.id === outcomeId)
    if (hit) return hit.label
  }
  return outcomeId
}

export function shortPickCode(outcomeId) {
  if (outcomeId.startsWith('first_')) return `f${outcomeId.slice(-1)}`
  if (outcomeId.startsWith('kill_')) {
    const [, a, b] = outcomeId.split('_')
    return `k${a}${b}`
  }
  if (outcomeId === 'ply_le_30') return 'p30'
  if (outcomeId === 'ply_31_60') return 'p3160'
  if (outcomeId === 'ply_gt_60') return 'p60'
  return outcomeId.slice(0, 8)
}
