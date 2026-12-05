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

export function emptyPools() {
  const pools = {}
  for (const m of MARKET_DEFS) {
    pools[m.id] = Object.fromEntries(m.outcomes.map((o) => [o.id, 0]))
  }
  return pools
}

/** Fast-forward demo endgame (matches scripts/demo-endgame scenario 1). */
export function simulateEndgame() {
  return {
    roomId: `web-demo-${Date.now()}`,
    eliminated: [false, true, false],
    firstEliminated: 1,
    kill: { killer: 2, victim: 1 },
    ply: 47,
    winner: null,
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

/** Short war chronicle for the gallery (not raw JSON). */
export function chronicleLines(endgame) {
  if (!endgame) return []
  const lines = []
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
