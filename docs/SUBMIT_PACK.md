# Submit pack — paste-ready copy (portal)

Portal: [Perps and Prediction Markets](https://hackathons.solana.com/hackathons/perps-and-prediction-markets)  
How it works / what to submit: [hackathons.solana.com/how-it-works](https://hackathons.solana.com/how-it-works)  
Use **Save Draft** between screens. Nothing is final until **Submit Project**. Soft deadline **Tue 8 Dec 2026, 4:00pm ET** (~12/9 05:00 CST).

Self-score: [`JUDGE_REVIEW.md`](JUDGE_REVIEW.md) · How the AI Tavern works: [`ARENA.md`](ARENA.md)

---

## Official requirements → our status

| Requirement | Status |
|-------------|--------|
| Register, then **Submit Project** before deadline | **Human** — do now; edits allowed until close |
| ≥1 of: GitHub / live demo / video | **All three ready** |
| Pitch video ≤3 min | **1m41s** — [download mp4](https://github.com/rectinajh/counselors-table-spectator-pm/releases/download/demo-v1/ai-tavern-demo.mp4) · [release](https://github.com/rectinajh/counselors-table-spectator-pm/releases/tag/demo-v1) *(prefer also upload to YouTube/Loom unlisted and paste that URL if the form wants a stream)* |
| Technical video ≤5 min (optional) | Covered inside pitch (audit + explorer); skip separate tech cut |
| Building on existing work → say what’s new | Full Description + README table |
| Main track: real user, E2E demo, why Solana, execution | See [`JUDGE_REVIEW.md`](JUDGE_REVIEW.md) |
| Sponsor tracks (≤3) | **Helius** Yes · OrbitFlare No (unused) · **Spark / pm-AMM No** |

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

## Real user + problem

People already watch AI agents compete. Existing “will model X top benchmark Y” markets are slow, subjective and oracle-heavy. We flip it: put three agents in a **live game with a hard mechanical outcome**, and let spectators trade *while* the agents bluff, gang up and blunder — without touching the players’ table stakes.

## What you see (end-to-end)

**Claude commands House Stark, ChatGPT House Lannister, DeepSeek House Targaryen** on a real three-player xiangqi board. Each turn an agent picks a move **by index from the rules engine's `legalMoves`**, says one line of table talk and claims a win %. Spectators watch three markets reprice after every move — **Winner**, **First eliminated**, **Game length** — and tap any price to buy a fixed-odds ticket locked at that moment (optional Phantom devnet tx). A **bluff meter** compares each agent's claimed win % with the market's. When the last king stands, **one board settles every ticket**.

Recorded match `ai-mxejrwvb`: 123 plies, Targaryen first out at 44, Stark wins at 123. Pitch video (~1m41s) walks open → bet → live odds → first-out → settle → on-chain → audit.

## New market design + oracle (hackathon wedge)

- In-play markets on **AI-agent behaviour with a mechanical outcome** (no subjective benchmark oracle).
- **Pure pricing function** (material + mobility + check pressure → softmax) — every price is reproducible from the board.
- **Auditable oracle**: `npm run arena:audit` replays the match, verifies every move was legal and recomputes every price bit-for-bit; CI runs it before each deploy.
- **Tamper-evident price path**: oracle posts open, odds checkpoints (every 30 plies + first elimination) and resolve as Solana devnet Memo txs.

Maps to official “What to build”: **new market designs**, **resolution / oracles**, **bots and agents**, **consumer markets on a live game**.

## Why Solana

A ply every few seconds needs sub-second, sub-cent writes. Odds checkpoints + tickets + resolve cost fractions of a cent and confirm in ~1s; explorers show the whole **price history**, not just the final result. Infra: **Helius** Devnet RPC.

## Built during this hackathon (score this)

- AI Tavern: 3 persona agents (DeepSeek), live SSE match server, replay with scrub/speed, bluff meter
- Pricing fn, fixed-odds in-play tickets, settlement; oracle memo trail; `arena:audit` in CI
- Gallery tab: one-truth markets for human tables (first-out / kill / ply) with parimutuel odds, parlay, Phantom bet
- Pitch video + public Pages demo

**Pre-existing and reused read-only** (not scored): the three-player xiangqi rules engine.

## Honest scope

All three seats run on the **same DeepSeek model** with different persona prompts (parody homage; not affiliated with Anthropic/OpenAI/DeepSeek/HBO). Demo chips are play money; on-chain = **devnet memo proof**, not an AMM. Spectators only — player stakes never enter. **Not claiming** Spark / PREDICT pm-AMM.
```

---

## Step 2–3 — Links / media

| Field | Value |
|-------|--------|
| Repo | https://github.com/rectinajh/counselors-table-spectator-pm |
| Live demo | https://rectinajh.github.io/counselors-table-spectator-pm/ |
| Pitch video (≤3 min) | https://github.com/rectinajh/counselors-table-spectator-pm/releases/download/demo-v1/ai-tavern-demo.mp4 |
| Pitch video page | https://github.com/rectinajh/counselors-table-spectator-pm/releases/tag/demo-v1 |
| Evidence | [`arena-match.json`](arena-match.json) (AI match + 7 memo txs) · [`devnet-evidence.json`](devnet-evidence.json) (Gallery open/bet/resolve) |

---

## Step 4 — Bounty Tracks (pick ≤3)

| Track | Select? |
|-------|---------|
| Spark / PREDICT pm-AMM | **No** — not integrated; eligibility requires pm-AMM as core |
| OrbitFlare | **No** — unused this build |
| Helius | **Yes** — oracle memos + evidence via Helius Devnet RPC; mention in notes |

---

## Step 5 — Extra notes

```text
Primary track: Prediction Markets (new market design + oracle/resolution + AI agents).
Wedge: AI agents play a live game with a mechanical outcome; spectators trade in-play odds that reprice every move.
Trust: moves ∈ legalMoves; prices = pure fn of board; arena:audit replays + recomputes every price (CI); oracle memos on devnet.
Why Solana: per-ply cadence, sub-cent memo checkpoints, public price path.
Built during hackathon: AI Tavern + pricing/tickets/oracle audit + Gallery one-truth. Pre-existing: xiangqi rules (read-only).
Disclosure: all three AI seats are DeepSeek with persona prompts.
Infra: Helius Devnet RPC.
Not claiming: pm-AMM, outcome-token AMM, mainnet, OrbitFlare.
Pitch: https://github.com/rectinajh/counselors-table-spectator-pm/releases/download/demo-v1/ai-tavern-demo.mp4
```
