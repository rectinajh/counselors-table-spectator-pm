# Submit pack — paste-ready copy (portal)

Portal: [Perps and Prediction Markets](https://hackathons.solana.com/hackathons/perps-and-prediction-markets)  
Nothing is final until **Submit Project** on the last step — use **Save Draft** between screens.

---

## Step 1 — Project Info

### Project Name
```text
Counselor's Table — Spectator Prediction Markets
```

### Short Description (≤280)
```text
Spectator-only prediction markets for a three-house Ice & Fire chess table: bet who falls first, who kills whom, and how long the war lasts. Three markets settle from one shared endgame oracle on Solana. Player stakes never enter these markets.
```

### Full Description (Markdown, ≤5000)
```markdown
## Story

Three houses share one table — **Stark, Lannister, Targaryen**. Friends play off-chain three-sided chess; **everyone else watches**. This project turns the gallery into Solana **prediction markets**: who is eliminated first, who lands the killing blow, and how long the war lasts (ply buckets).

Hackathon-new work is the **spectator PM + oracle**. We deliberately do **not** wrap player table deposits — spectators only.

## Problem

1. Spectators want exposure without risking the players' bank.
2. Three correlated questions need **one** source of truth.
3. Judges need a short demo: open → bet → simulate endgame → resolve.

## Solution

```text
Off-chain three-house board ──endgame payload──► oracle-proxy (signer)
Spectator UI ──buy outcomes──► Solana spectator markets
Oracle ──resolve──► payout winning outcomes
```

| Market | Outcomes |
|--------|----------|
| First eliminated | Stark / Lannister / Targaryen |
| Who kills whom | Fixed (killer, victim) pairs |
| Ply buckets | ≤30 / 31–60 / >60 |

All three resolve from the same endgame JSON (`eliminated`, `kill`, `ply`, `winner`).

## What’s shipped

- Vite spectator UI (3 market cards + simulate endgame)
- Oracle proxy: validate endgame → signed resolve intent
- `@solana/web3.js` open → bet → resolve demo (devnet)
- Anchor program path reserved; PREDICT Spark pm-AMM noted as stretch (not claimed as core yet)

## Boundary

> **Spectators only. Player stakes never enter these markets.**

Board / legal moves stay off-chain. Settlement for spectators lives on Solana.
```

---

## Step 2–3 — Links / media (fill when ready)

| Field | Suggested value |
|-------|-----------------|
| Repo | https://github.com/rectinajh/counselors-table-spectator-pm |
| Demo / video | Screen record: Open → Place bet → Simulate endgame → Resolve |
| Docs | `docs/MARKETS.md` · `docs/PLAY.md` · `docs/devnet-evidence.json` |
| Devnet txs | See `docs/devnet-evidence.json` / `docs/SUBMIT.md` |

---

## Step 4 — Bounty Tracks（建议）

| Track | Select? | Why |
|-------|---------|-----|
| **Spark / PREDICT pm-AMM** | **No** (for now) | Must be a **core** real integration — we only reserved stretch. |
| **OrbitFlare** | Optional yes | Free RPC infra; claim on their site; mention if used. |
| **Helius** | Optional yes | Free RPC; set `SOLANA_RPC_URL` to Helius; mention if used. |

Do **not** select Spark until pm-AMM is wired end-to-end.

---

## Step 5 — Final review notes (paste into “additional” if present)

```text
Primary track: Prediction Markets (self-built spectator markets + oracle).
Scope boundary: spectators only — player table stakes never enter these markets.
Devnet evidence: docs/devnet-evidence.json (open → bet → resolve txs).
Stretch: PREDICT Spark pm-AMM / Anchor program path reserved, not claimed as day-one core.
```

---

## Elevator (≤100 words) — reuse if asked

Counselor's Table already runs off-chain three-sided chess for Stark, Lannister, and Targaryen. For Solana Perps & Prediction Markets we add a **spectator-only** layer: three correlated markets (first eliminated, kill pair, ply buckets) that resolve from a single oracle-signed endgame payload. The MVP ships a Vite gallery UI, an oracle proxy, and a `@solana/web3.js` open → bet → resolve demo. Anchor / PREDICT pm-AMM remain reserved stretch paths. Board rules stay off-chain; money for spectators lives on Solana.

## One-liner

Spectator prediction markets for a three-house Ice & Fire chess table: bet who falls first, who kills whom, and how long the war lasts — settled from one shared endgame on Solana. Player stakes never enter these markets.

## Commands (local + evidence)

```bash
cd hackathons/solana-spectator-pm-2026
npm install && npm --prefix web install
npm run proxy:oracle
npm run dev:web
# live chain (needs funded key in .env — never commit):
SOLANA_RPC_URL=https://api.devnet.solana.com npm run market:demo
```
