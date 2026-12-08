# AI Tavern — how it works

## Seats

| Seat | Persona | Style |
|------|---------|-------|
| 0 | Claude — *The Constitutional Strategist* | polite, defensive, preachy about fair play |
| 1 | ChatGPT — *The Probability Engine* | quotes EV and percentages, gangs up on the leader |
| 2 | DeepSeek — *The Overthinker* | "Wait — let me reconsider…", cheap sharp attacks |

All three are the **same DeepSeek chat model** with different system prompts (`shared/arena/personas.ts`). Names are parody.

## One turn

1. `legalMoves(board, seat)` from the vendored rules engine (`shared/rules`, mirror of `packages/rules` / `server/internal/rules`).
2. `rankCandidates` (`shared/arena/tactics.ts`) tags each legal move (captures, checks, hanging, escapes, "leaves opponent with no legal move") and keeps the top 10.
3. The persona sees the table state, the last 4 lines of table talk and the indexed candidates, and replies `{"pick": i, "say": "...", "win": 0-100}`.
4. Invalid JSON / out-of-range index / timeout → **auto-pilot** plays candidate 0 and the frame is marked `source: "fallback"`. The model can never play an illegal move.
5. `applyMove` → new board → `liveOdds(board, firstOut)` → frame streamed over SSE / written to the match file.

## Pricing (pure, reproducible)

`shared/arena/odds.ts`

- strength(seat) = material + 1.2 × pseudo-legal mobility − 60 if in check (0 if eliminated)
- Winner = softmax(strength / 90) over live seats
- First eliminated = softmax(−strength / 60) until someone is out, then 1/0
- Length = exponential remaining-plies model, mean = 20 + live material / 9 (3 alive) or / 6 (duel); buckets ≤150 / 151–300 / >300
- Display price = 1 / (p × 1.06), clamped to [1.01, 50]

`npm run arena:audit` replays the file from the opening position and asserts that every move ∈ `legalMoves`, every snapshot matches, and every stored probability equals `liveOdds` of the replayed board.

## On-chain trail (devnet, Memo v1, ≤32 bytes)

| Kind | Memo | When |
|------|------|------|
| open | `ct:ai:open:<match id>` | before ply 1 |
| odds | `ct:ai:o:p<ply>:<w0>/<w1>/<w2>` (winner %) | every 30 plies |
| odds_elim | same format | right after the first elimination |
| resolve | `ct:ai:res:w<winner>f<firstOut>p<finalPly>` | end of match |
| ticket (spectator, Phantom) | `ct:ai:b:<w\|f\|l><outcome>@<price>p<ply>` | when a spectator buys |

## Tickets

Fixed-odds in-play: price is locked when you tap. Stake 10 play chips (200 start). At the end, one final board settles Winner, First-out and Length; voided matches (ply cap) refund.
