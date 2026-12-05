#!/usr/bin/env node
/**
 * Emit a sample endgame payload + mapped market winners (no chain).
 */
import { validateAndMap } from '../server/endgame.mjs'

const scenarios = [
  {
    name: 'mid-war Lannister first, Targaryen kills Lannister',
    endgame: {
      roomId: 'demo-room-01',
      eliminated: [false, true, false],
      firstEliminated: 1,
      kill: { killer: 2, victim: 1 },
      ply: 47,
      winner: null,
    },
  },
  {
    name: 'quick war Stark first, Lannister kills Stark, Stark wins later N/A',
    endgame: {
      roomId: 'demo-room-02',
      eliminated: [true, false, true],
      firstEliminated: 0,
      kill: { killer: 1, victim: 0 },
      ply: 22,
      winner: 1,
    },
  },
]

for (const s of scenarios) {
  const r = validateAndMap(s.endgame)
  console.log('\n===', s.name, '===')
  console.log(JSON.stringify({ endgame: s.endgame, result: r }, null, 2))
}

console.log('\nTip: POST the endgame to http://127.0.0.1:18101/resolve-intent')
