# Submit — Solana Perps and Prediction Markets

| | |
|--|--|
| Event | [Perps and Prediction Markets](https://hackathons.solana.com/hackathons/perps-and-prediction-markets) |
| Soft deadline | **Tue 8 Dec 2026, 4:00pm ET** (~12/9 05:00 CST) — confirm on site |
| Primary track | Prediction Markets (main track $50k) |
| Paste pack | [`SUBMIT_PACK.md`](SUBMIT_PACK.md) |
| Judge self-score | [`JUDGE_REVIEW.md`](JUDGE_REVIEW.md) |
| Demo script | [`DEMO_SCRIPT.md`](DEMO_SCRIPT.md) |

## Official portal checklist

From the event page + [how-it-works](https://hackathons.solana.com/how-it-works):

- [x] Project registered on Solana hackathon portal
- [x] GitHub repo (public) — https://github.com/rectinajh/counselors-table-spectator-pm
- [x] Live demo — https://rectinajh.github.io/counselors-table-spectator-pm/
- [x] Pitch video ≤3 min — [ai-tavern-demo.mp4](https://github.com/rectinajh/counselors-table-spectator-pm/releases/download/demo-v1/ai-tavern-demo.mp4) (1m41s)
- [ ] Prefer also upload same mp4 to YouTube/Loom unlisted — **human** (if form wants a stream player)
- [x] README: Story / Problem / Solution / Why Solana / Built during hackathon
- [x] Full Description says what is new vs pre-existing rules engine
- [x] Devnet evidence — AI oracle trail in README + Gallery [`devnet-evidence.json`](devnet-evidence.json)
- [x] Bounty: **Helius** Yes · Spark **No** · OrbitFlare **No**
- [ ] Portal formal **Submit Project** — **human, ASAP** (edits allowed until deadline)
- [ ] Fill traction N wallets / M bets after friends play

## Evidence judges can click

### AI Tavern (primary)

| Kind | Memo | Explorer |
|------|------|----------|
| open | `ct:ai:open:ai-mxejrwvb` | [3wwTV288…](https://explorer.solana.com/tx/3wwTV2883pTQRvLgGaweT8pMBQZCKNKuGBEcbZ9uo2UBA9R7yFp6TGpaetaU1WExZ9CcwVGQERLQbaEJxF7UTYPi?cluster=devnet) |
| odds_elim | `ct:ai:o:p44:48/52/0` | [cjP4WcNa…](https://explorer.solana.com/tx/cjP4WcNasTsErCBvTa8bMmFjJ6jM5kjNo4q26fVzEpKBt6paGL3Wv4zzxC3WT4jaHnwYDjU12FAaoZfHHiakLXj?cluster=devnet) |
| resolve | `ct:ai:res:w0f2p123` | [21mPh8bs…](https://explorer.solana.com/tx/21mPh8bsQXbkCdJwQnt5QJEXU2bBgTV9egafTFeZNoZV4u3ozgLGWHKQZ34vLkQNiCU2eMD8t4dbmeHy29PtH1mX?cluster=devnet) |

Full 7-tx table in README. `npm run arena:audit` → 123 plies / 123 DeepSeek picks.

### Gallery one-truth (second tab)

| Step | Memo | Explorer |
|------|------|----------|
| Open | `ct:open:…` | https://explorer.solana.com/tx/3XL9HwgorZaapGLJ89yJHSUm6zXRewkZq8KoezCjX6eMNPAG9RdiNySWApYaaa8uYdGRfzdZEA7hrTfseqoLTMpH?cluster=devnet |
| Bet | `ct:bet:f1,k21,p3160` | https://explorer.solana.com/tx/5jgMPEhc8uRwJLAwJL3DiPJsXhtwFKfipDZt4GKuoZ92sK4jikazrkEweGcGwbANmWSvBtAb9rGDDjxxuL17Cwxd?cluster=devnet |
| Resolve | `ct:res:f1\|k21\|p3160` | https://explorer.solana.com/tx/5xdjfJ4LkAD1rBnEgTYRn1jnrAzWsEMSfQ1AQhzVR9ppGrei6bMsZGENTqf3c6czHyLqeEbMnqVKgNpmfSY8UyuL?cluster=devnet |

Payer: [`4MsA…mnBi`](https://explorer.solana.com/address/4MsAJASV6LoyX4z3gYfNPFVLjBMAWPY5KfVChKzpmnBi?cluster=devnet)

## What judges should see

**Three AIs at one table → in-play odds every ply → one board settles every ticket → price path on Solana.**  
Spectator-only. Pitch video + Pages demo + audit.
