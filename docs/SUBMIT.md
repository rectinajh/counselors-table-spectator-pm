# Submit — Solana Perps and Prediction Markets

| | |
|--|--|
| Event | [Perps and Prediction Markets](https://hackathons.solana.com/hackathons/perps-and-prediction-markets) |
| Soft deadline | **Tue 8 Dec 2026, 4:00pm ET** (~12/9 05:00 CST) — confirm on site |
| Primary track | Prediction Markets |
| Paste pack | [`SUBMIT_PACK.md`](SUBMIT_PACK.md) |
| Judge self-score | [`JUDGE_REVIEW.md`](JUDGE_REVIEW.md) |
| Demo script | [`DEMO_SCRIPT.md`](DEMO_SCRIPT.md) |

## Checklist

- [x] Project registered on Solana hackathon portal
- [x] Repo live — https://github.com/rectinajh/counselors-table-spectator-pm
- [x] README Story / Problem / Solution / Why Solana / Built during hackathon
- [x] Live demo — https://rectinajh.github.io/counselors-table-spectator-pm/ (enable Pages after first workflow)
- [ ] Short walkthrough video (record with DEMO_SCRIPT.md) — **human**
- [x] Devnet Memo-tagged evidence — [`devnet-evidence.json`](devnet-evidence.json)
- [x] Parimutuel odds + random scenarios + one-truth parlay in UI
- [x] Optional Phantom Devnet bet from gallery
- [x] Explicit note: **spectator markets only; no player stake**
- [x] Bounty: Helius OK · **not** Spark
- [ ] Portal formal Submit (human — do ASAP; edits allowed until deadline)
- [ ] Fill traction N wallets / M bets after friends play

## Evidence (devnet, Memo-tagged)

| Step | Memo | Explorer |
|------|------|----------|
| Open | `ct:open:…` | https://explorer.solana.com/tx/3XL9HwgorZaapGLJ89yJHSUm6zXRewkZq8KoezCjX6eMNPAG9RdiNySWApYaaa8uYdGRfzdZEA7hrTfseqoLTMpH?cluster=devnet |
| Bet | `ct:bet:f1,k21,p3160` | https://explorer.solana.com/tx/5jgMPEhc8uRwJLAwJL3DiPJsXhtwFKfipDZt4GKuoZ92sK4jikazrkEweGcGwbANmWSvBtAb9rGDDjxxuL17Cwxd?cluster=devnet |
| Resolve | `ct:res:f1\|k21\|p3160` | https://explorer.solana.com/tx/5xdjfJ4LkAD1rBnEgTYRn1jnrAzWsEMSfQ1AQhzVR9ppGrei6bMsZGENTqf3c6czHyLqeEbMnqVKgNpmfSY8UyuL?cluster=devnet |

Payer: [`4MsA…mnBi`](https://explorer.solana.com/address/4MsAJASV6LoyX4z3gYfNPFVLjBMAWPY5KfVChKzpmnBi?cluster=devnet)

## What judges should see

**One live war → one endgame → three correlated gallery markets.** Zero player stake. Solana settle proof with readable Memos.
