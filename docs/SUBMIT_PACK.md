# Submit pack — paste-ready copy (portal)

Portal: [Perps and Prediction Markets](https://hackathons.solana.com/hackathons/perps-and-prediction-markets)  
Use **Save Draft** between screens. Nothing is final until **Submit Project**.

Self-score: [`JUDGE_REVIEW.md`](JUDGE_REVIEW.md)

---

## Step 1 — Project Info

### Project Name
```text
Counselor's Table — Spectator Prediction Markets
```

### Short Description (≤280)
```text
Polymarket-style gallery for a live three-house war: bet who falls first, who kills whom, and how long it lasts. One endgame oracle resolves all three markets on Solana. Player stakes never enter — spectators only.
```

### Full Description (Markdown, ≤5000)
```markdown
## One-liner

Polymarket-style **gallery** for a live three-house war — **one endgame, three markets, zero player stake.**

## Who it’s for

Friends play off-chain three-sided chess. The **gallery** wants exposure without touching the players’ bank. We open three correlated markets (first eliminated, who kills whom, ply buckets). When the war ends, **one shared endgame** resolves all three — the “one truth” settle.

## Why Solana

Live-event cadence needs fast, cheap multi-market settlement. Tagged open → bet → resolve txs are readable on explorer; a room can open a gallery book, settle when the board ends, and open the next.

## Built during this hackathon

- Spectator market encoding + Vite gallery UI (one-truth resolve UX)
- Oracle proxy: validate endgame → resolve-intent
- `@solana/web3.js` Memo-tagged open → bet → resolve on **devnet**
- Judge docs + evidence JSON

**Not in this submission:** player table escrow, hire fees, PREDICT pm-AMM (stretch only — not claimed), full Anchor AMM.

## Honest scope

Gallery UI uses demo stake units for the walkthrough; **on-chain settlement proof** is the Memo-tagged `market-demo` flow linked in the UI and `docs/devnet-evidence.json`.

## Boundary

> Spectators only. Player stakes never enter these markets.
```

---

## Step 2–3 — Links / media

| Field | Value |
|-------|--------|
| Repo | https://github.com/rectinajh/counselors-table-spectator-pm |
| Live demo | https://rectinajh.github.io/counselors-table-spectator-pm/ |
| Video | Record with [`DEMO_SCRIPT.md`](DEMO_SCRIPT.md) then paste URL |
| Evidence | [`devnet-evidence.json`](devnet-evidence.json) · [`SUBMIT.md`](SUBMIT.md) |

---

## Step 4 — Bounty Tracks

| Track | Select? |
|-------|---------|
| Spark / PREDICT pm-AMM | **No** |
| OrbitFlare | Optional (if claimed) |
| Helius | **Yes** if using Helius RPC for demo |

---

## Step 5 — Extra notes

```text
Primary track: Prediction Markets.
Wedge: one live war → one endgame → three correlated gallery markets; zero player stake.
Why Solana: fast multi-market settle for live-event cadence; Memo-tagged proof on explorer.
Built during hackathon: spectator PM UI + oracle + Solana settle demo (not Celo escrow).
Evidence: docs/devnet-evidence.json
Not claiming: pm-AMM, outcome-token AMM, mainnet.
```

---

## Elevator (≤100 words)

Spectators want exposure to a live three-house war without touching the players’ bank. We run a Polymarket-style gallery: first out, who kills whom, and ply length — three markets that resolve from **one** endgame on Solana. Hackathon build: gallery UI with one-truth settle, oracle proxy, and Memo-tagged open→bet→resolve on devnet. Player stakes never enter these markets.

## Commands

```bash
npm install && npm --prefix web install
npm run proxy:oracle && npm run dev:web
npm run market:demo   # funded SOLANA_PRIVATE_KEY + RPC
```
