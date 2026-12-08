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
Gallery prediction markets for a live three-house war: bet who falls first, who kills whom, and how long it lasts. One endgame oracle resolves all three on Solana (parimutuel + optional Phantom Devnet bet). Player stakes never enter — spectators only.
```

### Full Description (Markdown, ≤5000)
```markdown
## One-liner

Gallery prediction markets for a live three-house war — **one endgame, three markets, zero player stake.**

## Who it’s for

Friends play off-chain three-sided chess. The **gallery** wants exposure without touching the players’ bank. We open three correlated markets (first eliminated, who kills whom, ply buckets) with **parimutuel odds** and a **one-truth parlay**. When the war ends, **one shared endgame** resolves all three.

## Why Solana

Live-event cadence needs fast, cheap multi-market settlement. Memo-tagged open → bet → resolve txs are readable on explorer. Optional **Phantom Devnet** bet from the gallery UI.

## Built during this hackathon

- Spectator market encoding + Vite gallery UI (one-truth resolve, odds, parlay, random scenarios)
- Oracle proxy: validate endgame → resolve-intent
- `@solana/web3.js` Memo-tagged open → bet → resolve on **devnet** (+ optional Phantom bet)
- Judge docs + evidence JSON · Helius Devnet RPC for evidence capture

**Not in this submission:** player table escrow, hire fees, PREDICT pm-AMM (stretch / roadmap only — not claimed), full Anchor AMM.

## Honest scope

Gallery UI uses parimutuel demo units; optional Phantom attaches a live Devnet bet. CLI / evidence JSON holds the full open→bet→resolve Memo proof.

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
| OrbitFlare | Optional |
| Helius | **Yes** — Devnet evidence captured via Helius RPC |

---

## Step 5 — Extra notes

```text
Primary track: Prediction Markets.
Wedge: one live war → one endgame → three correlated gallery markets + parlay; zero player stake.
Why Solana: fast multi-market settle; Memo-tagged proof; optional Phantom Devnet bet.
Built during hackathon: spectator PM UI + oracle + Solana settle demo (not Celo escrow).
Infra: Helius Devnet RPC used for evidence capture.
Evidence: docs/devnet-evidence.json
Not claiming: pm-AMM, outcome-token AMM, mainnet.
```
