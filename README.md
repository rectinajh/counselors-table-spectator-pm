# Counselor's Table — Spectator Prediction Markets (Solana)

> Submission strip for [Solana Perps and Prediction Markets](https://hackathons.solana.com/hackathons/perps-and-prediction-markets)

| | |
|---|---|
| Repo | https://github.com/rectinajh/counselors-table-spectator-pm |
| Track | Prediction Markets (self-built market + oracle resolve; PREDICT pm-AMM reserved) |
| Theme | Ice & Fire houses · **Stark · Lannister · Targaryen** (fan homage) |
| Board | Off-chain three-sided chess |
| Scope | **Spectators only** — player table stakes never enter these markets |

## Story

Three houses share one table. Friends play; **everyone else watches**. This strip turns the gallery into a **prediction market**: who falls first, who lands the killing blow, how long the war lasts. Fun stays in the spectator UI; **settlement lives on Solana**.

Hackathon-new work is the **spectator PM + oracle**. The board / legal moves stay off-chain (same shape as our Counselor's Table endgame). We deliberately do **not** wrap player deposits here.

## Problem

1. **Spectators want skin in the game without risking the players' bank.** → Separate markets from table escrow.
2. **Three correlated questions, one truth.** → First-elim / killer / ply must settle from the **same** endgame.
3. **Judges need a short demo path.** → Open → bet → simulate endgame → resolve on Solana (devnet or local keypair).

## How we solve it

```text
Off-chain three-house board ──endgame payload──► oracle-proxy (signer)
Spectator UI ──buy outcomes──► Solana spectator markets
Oracle ──resolve──► payout winning outcomes
```

| Layer | Mechanism |
|-------|-----------|
| **Markets** | First eliminated · Who kills whom · Ply buckets (see [`docs/MARKETS.md`](docs/MARKETS.md)) |
| **Oracle** | Validates endgame JSON → resolve intents ([`server/oracle-proxy.mjs`](server/oracle-proxy.mjs)) |
| **Chain MVP** | `@solana/web3.js` market demo ([`scripts/market-demo.mjs`](scripts/market-demo.mjs)); Anchor folder reserved |
| **Not in this strip** | Player DeskEscrow, hire fees, Celo Altana sessions |

## Done / deferred

| Item | Status |
|------|--------|
| Docs + English narrative + market encoding | **Done** |
| Spectator Vite UI (3 markets + simulate endgame) | **Done** |
| Oracle proxy validate + resolve params | **Done** |
| Devnet open → bet → resolve demo | **Done** (web3.js) — [`docs/devnet-evidence.json`](docs/devnet-evidence.json) |
| Portal paste pack | **Done** — [`docs/SUBMIT_PACK.md`](docs/SUBMIT_PACK.md) |
| Anchor on-chain program | **Deferred** — path in `programs/spectator-market/` |
| PREDICT Spark pm-AMM | **Stretch** — do not claim bounty until wired |
| Live Go room `game_over` → oracle | **Later PR** |

## Devnet evidence (quick)

| Step | Tx |
|------|-----|
| Open | [explorer](https://explorer.solana.com/tx/3TRfPiBes1NYVKnwd3H44C2rL9yKcmtsjga46YpmB9RAZyWbjzmp869mKVVzPsM61rqPzRvBtVsPjkDL9dPejJgm?cluster=devnet) |
| Bet | [explorer](https://explorer.solana.com/tx/58aUKS8d1FpEqscX6H76uf6WdJHb37RCGjWTdmqEqPoxnCnMLb3oMw4HhqpJz2TWV4XbRbd7YBuCgKxcmspXMPqj?cluster=devnet) |
| Resolve | [explorer](https://explorer.solana.com/tx/5rs6PbwxXFY1NBTj8pozQUceKeJbzPGdm1gZB5TvANstZeADueWwGGZRhXpyLzsfU2xh5oaAVpErizBnDRu1n3KW?cluster=devnet) |

## Demo & local

```bash
cd hackathons/solana-spectator-pm-2026
npm install
npm --prefix web install
npm run proxy:oracle          # :18101
npm run dev:web               # Vite spectator page
npm run demo:endgame          # print sample endgame + market winners
npm run market:demo           # Solana open → bet → resolve (needs SOLANA_PRIVATE_KEY or ephemeral)
```

Playbook: [`docs/PLAY.md`](docs/PLAY.md) · Submit: [`docs/SUBMIT.md`](docs/SUBMIT.md) · Human steps: [`docs/HUMAN_STEPS.md`](docs/HUMAN_STEPS.md)

## Boundary reminder

> Spectators only. Player stakes never enter these markets.
