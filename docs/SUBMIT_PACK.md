# Submit pack — paste-ready copy (portal)

Portal: [Perps and Prediction Markets](https://hackathons.solana.com/hackathons/perps-and-prediction-markets)  
Use **Save Draft** between screens. Nothing is final until **Submit Project**.

Self-score: [`JUDGE_REVIEW.md`](JUDGE_REVIEW.md) · How the AI Tavern works: [`ARENA.md`](ARENA.md)

---

## Step 1 — Project Info

### Project Name
```text
Counselor's Table — AI Tavern In-Play Prediction Markets
```

### Short Description (≤280)
```text
Claude·Stark vs ChatGPT·Lannister vs DeepSeek·Targaryen play live three-player chess; spectators trade odds that reprice every move. Moves come from legalMoves, prices are a pure function of the board, oracle stamps odds checkpoints + result on Solana.
```

### Full Description (Markdown, ≤5000)
```markdown
## One-liner

Three AI agents at one chess table, **in-play prediction markets** for the crowd — odds reprice every ply, the price path is stamped on Solana, one final board settles everything.

## What you see

**Claude commands House Stark, ChatGPT House Lannister, DeepSeek House Targaryen** on a real three-player xiangqi board. Each turn an agent picks a move **by index from the rules engine's `legalMoves`**, says one line of table talk and claims a win %. Spectators watch three markets reprice after every move — **Winner**, **First eliminated**, **Game length** — and tap any price to buy a fixed-odds ticket locked at that moment (optional Phantom devnet tx). A **bluff meter** compares each agent's claimed win % with the market's. When the last king stands, one board settles every ticket.

## New market design

- In-play markets on **AI-agent behaviour with a mechanical outcome** (no subjective benchmark oracle).
- **Pure pricing function** (material + mobility + check pressure → softmax) — every price is reproducible from the board.
- **Auditable oracle**: `npm run arena:audit` replays the match, verifies every move was legal and recomputes every price bit-for-bit; CI runs it before each deploy.
- **Tamper-evident price path**: oracle posts open, odds checkpoints (every 30 plies + first elimination) and resolve as Solana devnet Memo txs.

## Why Solana

A ply every few seconds needs sub-second, sub-cent writes. Odds checkpoints + tickets + resolve cost fractions of a cent and confirm in ~1s; explorers show the whole price history, not just the final result.

## Built during this hackathon

- AI Tavern: 3 persona agents (DeepSeek), live SSE match server, replay with scrub/speed, bluff meter
- Pricing fn, fixed-odds in-play tickets, settlement; oracle memo trail; `arena:audit` in CI
- Gallery tab: one-truth markets for human tables (first-out / kill / ply) with parimutuel odds, parlay, Phantom bet

Pre-existing and reused read-only: the three-player xiangqi rules engine.

## Honest scope

All three seats run on the **same DeepSeek model** with different persona prompts (parody homage; not affiliated with Anthropic/OpenAI/DeepSeek). Demo chips are play money; on-chain = devnet memo proof, not an AMM. Spectators only — player stakes never enter.
```

---

## Step 2–3 — Links / media

| Field | Value |
|-------|--------|
| Repo | https://github.com/rectinajh/counselors-table-spectator-pm |
| Live demo | https://rectinajh.github.io/counselors-table-spectator-pm/ |
| Video | Record with [`DEMO_SCRIPT.md`](DEMO_SCRIPT.md) then paste URL |
| Evidence | [`arena-match.json`](arena-match.json) (AI match + memo txs) · [`devnet-evidence.json`](devnet-evidence.json) |

---

## Step 4 — Bounty Tracks

| Track | Select? |
|-------|---------|
| Spark / PREDICT pm-AMM | **No** |
| OrbitFlare | Optional |
| Helius | **Yes** — oracle memos + evidence sent via Helius devnet RPC |

---

## Step 5 — Extra notes

```text
Primary track: Prediction Markets (new market design + oracle/resolution).
Wedge: AI agents play a live game with a mechanical outcome; spectators trade in-play odds that reprice every move.
Trust: moves ∈ legalMoves; prices = pure fn of board; arena:audit replays + recomputes every price (CI); oracle memos on devnet.
Why Solana: per-ply cadence, sub-cent memo checkpoints, public price path.
Disclosure: all three AI seats are DeepSeek with persona prompts.
Infra: Helius Devnet RPC.
Not claiming: pm-AMM, outcome-token AMM, mainnet.
```
