# AGENTS.md — Solana Spectator Prediction Markets strip

Strip for [Solana Perps and Prediction Markets](https://hackathons.solana.com/hackathons/perps-and-prediction-markets).

## Product boundary（勿越权）

- **只做围观盘**：spectators bet on outcomes; **never** touch player table stakes / DeskEscrow / Celo hire.
- Markets only:
  1. Who is eliminated first
  2. Who kills whom
  3. How many plies (buckets)
- Settlement uses the **same endgame payload** (`eliminated` / kill / `ply` / `winner`).
- Board stays **off-chain**. Chess rules authority remains in monorepo `server/internal/rules` — this strip does not reimplement them.
- Theme for this global Solana event: **English Ice & Fire** (Stark / Lannister / Targaryen). Not the CN 大盘军师 / Alipay skin.

## Stack

| Path | Role |
|------|------|
| `web/` | Spectator UI (Vite React) |
| `server/oracle-proxy.mjs` | Endgame validate + resolve intent (secrets stay here) |
| `scripts/` | Demo endgame + Solana market demo (web3.js) |
| `programs/spectator-market/` | Placeholder for future Anchor; MVP uses web3.js accounts |

## Do not

- Wire player deposits into these markets
- Require main Go room server for the hackathon demo (use strip-local simulated endgame)
- Force PREDICT pm-AMM on day one (document stretch only)
