# Counselor's Table — Spectator Prediction Markets

> Gallery prediction markets for a live three-house war — **one endgame, three markets, zero player stake.**  
> [Solana Perps and Prediction Markets](https://hackathons.solana.com/hackathons/perps-and-prediction-markets)

| | |
|---|---|
| Repo | https://github.com/rectinajh/counselors-table-spectator-pm |
| Live demo | https://rectinajh.github.io/counselors-table-spectator-pm/ |
| Track | Prediction Markets (self-built + oracle; **not** Spark pm-AMM) |
| Scope | **Spectators only** — player table stakes never enter these markets |
| RPC | Devnet via **Helius** (demo evidence) + public fallback |

![One-truth settle](assets/shots/one-truth.png)

![On-chain evidence](assets/shots/evidence.png)

## The wedge

Friends play. **Everyone else watches.** The gallery wants exposure — who falls first, who lands the kill, how long the war lasts — without touching the players' bank.

We open **three correlated markets** on that single war. When the board ends, **one endgame payload** resolves all three. Pack them as a **one-truth parlay**. That correlated settle is the product.

Skin: Stark · Lannister · Targaryen (fan homage). Product name stays on **Spectator PM**.

## Why Solana

- **Live-event cadence** — elim / kill / final can settle in seconds.
- **Cheap multi-market settle** — three outcomes, one oracle moment, Memo-tagged txs on explorer.
- **Optional Phantom Devnet bet** from the gallery UI against the demo vault.

## Problem → Solution

1. Spectators want skin in the game **without risking the players' bank** → separate gallery markets.  
2. Three related questions need **one** source of truth → shared endgame JSON + parimutuel odds.  
3. Judges need a short path → Open → Bet (optional Phantom) → Simulate → **One-truth Resolve** → explorer proof.

```text
Off-chain three-house board ──endgame──► oracle-proxy
Spectator gallery ──parimutuel + optional Phantom bet──► Solana Memo settle proof
Oracle ──resolve──► payout winning outcomes
```

| Market | Outcomes |
|--------|----------|
| First eliminated | Stark / Lannister / Targaryen |
| Who kills whom | Fixed (killer, victim) pairs |
| Ply buckets | ≤30 / 31–60 / >60 |

Details: [`docs/MARKETS.md`](docs/MARKETS.md) · Judge self-score: [`docs/JUDGE_REVIEW.md`](docs/JUDGE_REVIEW.md)

## Built during this hackathon

| New | Not this strip |
|-----|----------------|
| Spectator PM UI + one-truth settle + parimutuel odds + parlay | Player DeskEscrow / hire / Altana (Celo strip) |
| Random endgame scenarios + chronicle | Full chess rules engine rewrite |
| Oracle validate → resolve-intent | PREDICT pm-AMM (not claimed) |
| Memo-tagged Solana open→bet→resolve + optional Phantom bet | Production Anchor AMM |
| Devnet evidence + submit pack | Live Go room `game_over` feed (roadmap) |

## Traction (devnet gallery)

| Metric | Value |
|--------|-------|
| Demo payer wallets with settle flow | 1+ (`4MsA…mnBi`) |
| Memo-tagged open / bet / resolve txs | 3 (see evidence) |
| Live Phantom bets from gallery UI | *fill after friends play — N wallets / M bets* |

## Devnet settle proof (Memo-tagged)

| Step | Memo | Explorer |
|------|------|----------|
| Open | `ct:open:…` | [tx](https://explorer.solana.com/tx/3XL9HwgorZaapGLJ89yJHSUm6zXRewkZq8KoezCjX6eMNPAG9RdiNySWApYaaa8uYdGRfzdZEA7hrTfseqoLTMpH?cluster=devnet) |
| Bet | `ct:bet:f1,k21,p3160` | [tx](https://explorer.solana.com/tx/5jgMPEhc8uRwJLAwJL3DiPJsXhtwFKfipDZt4GKuoZ92sK4jikazrkEweGcGwbANmWSvBtAb9rGDDjxxuL17Cwxd?cluster=devnet) |
| Resolve | `ct:res:f1\|k21\|p3160` | [tx](https://explorer.solana.com/tx/5xdjfJ4LkAD1rBnEgTYRn1jnrAzWsEMSfQ1AQhzVR9ppGrei6bMsZGENTqf3c6czHyLqeEbMnqVKgNpmfSY8UyuL?cluster=devnet) |

Full payload: [`docs/devnet-evidence.json`](docs/devnet-evidence.json)

## Demo & local

```bash
npm install && npm --prefix web install
npm run proxy:oracle          # :18101
npm run dev:web               # gallery UI
npm run market:demo           # Memo-tagged Solana flow (needs funded key)
```

Phantom: switch to **Devnet**, Connect, Place gallery bet (sends ~0.001 SOL + Memo to the demo vault).

Walkthrough script: [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md) · Portal paste: [`docs/SUBMIT_PACK.md`](docs/SUBMIT_PACK.md)

## Roadmap (after hackathon / P2)

- Anchor market accounts + on-chain outcome tokens
- Optional PREDICT Spark pm-AMM liquidity (only if wired as core)
- Push live Go room `game_over` into oracle-proxy

## Boundary

> Spectators only. Player stakes never enter these markets.  
> Chain claim = **devnet settlement proof for spectator pools** — not an on-chain AMM.
