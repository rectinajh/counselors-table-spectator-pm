/** Shared endgame validation + market outcome mapping. */

export const HOUSES = ['Stark', 'Lannister', 'Targaryen']

function isHouse(n) {
  return Number.isInteger(n) && n >= 0 && n <= 2
}

/**
 * @returns {{ ok: true, winners: object, endgame: object } | { ok: false, error: string }}
 */
export function validateAndMap(endgame) {
  if (!endgame || typeof endgame !== 'object') {
    return { ok: false, error: 'endgame required' }
  }
  const roomId = String(endgame.roomId || '')
  if (!roomId) return { ok: false, error: 'roomId required' }

  const eliminated = endgame.eliminated
  if (!Array.isArray(eliminated) || eliminated.length !== 3) {
    return { ok: false, error: 'eliminated must be [bool,bool,bool]' }
  }
  if (!eliminated.every((x) => typeof x === 'boolean')) {
    return { ok: false, error: 'eliminated entries must be boolean' }
  }

  const ply = Number(endgame.ply)
  if (!Number.isFinite(ply) || ply < 0) return { ok: false, error: 'ply must be >= 0' }

  let firstEliminated = endgame.firstEliminated
  if (firstEliminated === undefined) firstEliminated = null
  if (firstEliminated !== null && !isHouse(firstEliminated)) {
    return { ok: false, error: 'firstEliminated must be 0|1|2|null' }
  }
  if (firstEliminated !== null && !eliminated[firstEliminated]) {
    return { ok: false, error: 'firstEliminated house is not marked eliminated' }
  }

  let winner = endgame.winner
  if (winner === undefined) winner = null
  if (winner !== null && !isHouse(winner)) {
    return { ok: false, error: 'winner must be 0|1|2|null' }
  }

  let kill = endgame.kill
  if (kill != null) {
    if (!isHouse(kill.killer) || !isHouse(kill.victim)) {
      return { ok: false, error: 'kill.killer/victim must be 0|1|2' }
    }
    if (kill.killer === kill.victim) {
      return { ok: false, error: 'kill.killer cannot equal victim' }
    }
  }

  const winners = {
    firstEliminated: firstEliminated === null ? null : `first_${firstEliminated}`,
    kill: kill == null ? null : `kill_${kill.killer}_${kill.victim}`,
    plyBucket: ply <= 30 ? 'ply_le_30' : ply <= 60 ? 'ply_31_60' : 'ply_gt_60',
  }

  return {
    ok: true,
    winners,
    endgame: {
      roomId,
      eliminated,
      firstEliminated,
      kill: kill || null,
      ply,
      winner,
      houses: HOUSES,
    },
  }
}
