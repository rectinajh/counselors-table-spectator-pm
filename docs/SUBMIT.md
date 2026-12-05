# Submit — Solana Perps and Prediction Markets

| | |
|--|--|
| Event | [Perps and Prediction Markets](https://hackathons.solana.com/hackathons/perps-and-prediction-markets) |
| Soft deadline (CST) | **2026-12-09 05:00** (Shanghai) — confirm on official page |
| Primary track | Prediction Markets |
| Language | English materials |
| Paste pack | [`SUBMIT_PACK.md`](SUBMIT_PACK.md) |

## Checklist

- [x] Project registered on Solana hackathon portal
- [x] Repo live — https://github.com/rectinajh/counselors-table-spectator-pm
- [x] README Story / Problem / Solution filled
- [ ] Short walkthrough (screen record: open → bet → simulate → resolve)
- [x] Devnet tx evidence for market-demo — [`devnet-evidence.json`](devnet-evidence.json)
- [x] Explicit note: **spectator markets only; no player stake**
- [x] Bounty picks recommended: Helius ± OrbitFlare; **not** Spark until pm-AMM is core
- [x] Optional stretch: PREDICT pm-AMM note in SUBMIT_PACK (not claimed)

## Evidence (devnet)

| Step | Explorer |
|------|----------|
| Open markets | https://explorer.solana.com/tx/3TRfPiBes1NYVKnwd3H44C2rL9yKcmtsjga46YpmB9RAZyWbjzmp869mKVVzPsM61rqPzRvBtVsPjkDL9dPejJgm?cluster=devnet |
| Place bets | https://explorer.solana.com/tx/58aUKS8d1FpEqscX6H76uf6WdJHb37RCGjWTdmqEqPoxnCnMLb3oMw4HhqpJz2TWV4XbRbd7YBuCgKxcmspXMPqj?cluster=devnet |
| Resolve payout | https://explorer.solana.com/tx/5rs6PbwxXFY1NBTj8pozQUceKeJbzPGdm1gZB5TvANstZeADueWwGGZRhXpyLzsfU2xh5oaAVpErizBnDRu1n3KW?cluster=devnet |
| Payer | [`4MsA…mnBi`](https://explorer.solana.com/address/4MsAJASV6LoyX4z3gYfNPFVLjBMAWPY5KfVChKzpmnBi?cluster=devnet) |
| Vault | [`J5hX…ba36`](https://explorer.solana.com/address/J5hXj6Rg2gR741uCQWGGVW1qQ3BrwKPp2X74tH8jba36?cluster=devnet) |

Machine-readable: [`devnet-evidence.json`](devnet-evidence.json)

## Portal paste shortcuts

| Field | Source |
|-------|--------|
| Name / short / full | [`SUBMIT_PACK.md`](SUBMIT_PACK.md) Step 1 |
| Bounty tracks | Helius + OrbitFlare optional; skip Spark |
| Chain evidence | table above |

## What judges should see

One vertical slice: **three markets, one endgame oracle, Solana resolve** — not a full perp DEX, not player escrow.
