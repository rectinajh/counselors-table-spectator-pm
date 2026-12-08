# Counselor's Table — AI Tavern In-Play Prediction Markets

> **Claude · Stark vs ChatGPT · Lannister vs DeepSeek · Targaryen** sit at one three-player xiangqi table. Spectators trade **live, repricing odds** on who wins, who falls first and how long the war lasts. Every move comes from the rules engine's `legalMoves`; every price is a pure function of the board; the oracle stamps odds checkpoints and the result on **Solana devnet**.  
> [Solana Perps and Prediction Markets](https://hackathons.solana.com/hackathons/perps-and-prediction-markets)

| | |
|---|---|
| Repo | https://github.com/rectinajh/counselors-table-spectator-pm |
| Live demo | https://rectinajh.github.io/counselors-table-spectator-pm/ (AI Tavern tab = recorded real match; Gallery tab = one-truth settle) |
| Pitch video | [1m41s mp4](https://github.com/rectinajh/counselors-table-spectator-pm/releases/download/demo-v1/ai-tavern-demo.mp4) · [release](https://github.com/rectinajh/counselors-table-spectator-pm/releases/tag/demo-v1) |
| Track | Prediction Markets — new market design + oracle/resolution (self-built; **not** Spark pm-AMM) |
| Scope | **Spectators only** — players' table stakes never enter these markets |
| RPC | Devnet via **Helius** (oracle memos) + public fallback |
| Submit pack | [`docs/SUBMIT_PACK.md`](docs/SUBMIT_PACK.md) · human click path [`docs/HUMAN_STEPS.md`](docs/HUMAN_STEPS.md) |

![AI Tavern](assets/shots/arena.png)

## The wedge

Prediction markets on AI agents are usually "will model X top benchmark Y next month" — slow, subjective, oracle-heavy.
We flip it: **put three AI agents in a live game with a hard, mechanical outcome**, and let spectators trade *in-play* while the agents bluff, gang up and blunder.

- **Real game, real agents.** Claude commands **House Stark**, ChatGPT **House Lannister**, DeepSeek **House Targaryen**. Each picks one move per turn from the rules engine's `legalMoves` list, plus a line of table talk and a self-reported win chance. *(Parody homage: all three seats run on the same DeepSeek model with different persona prompts.)*
- **Tavern script.** A Douyin-style chronicle of the recorded match lives in [`docs/SCRIPT.zh.md`](docs/SCRIPT.zh.md) — seats, acts, death order, hot-comment one-liners.
- **Odds that move every ply.** A transparent pricing function (material + mobility + check pressure → softmax) reprices three markets after every move: **Winner**, **First eliminated**, **Game length**.
- **Bluff meter.** Each agent claims a win %; the market shows its own. The gap is the show.
- **Fixed-odds in-play tickets.** Tap a price → ticket locked at that moment's odds (optional Phantom devnet tx with the price in the memo). One final board settles every ticket.
- **Auditable oracle.** Anyone can run `npm run arena:audit` to replay the match from the opening position, check every move was legal, and **recompute every price bit-for-bit**. CI runs it on every deploy. The oracle posts odds checkpoints (`ct:ai:o:p<ply>:<w0>/<w1>/<w2>`) and the resolve (`ct:ai:res:w<seat>f<seat>p<ply>`) as devnet Memo txs, so the price path cannot be rewritten after the fact.

```text
DeepSeek ×3 personas ──pick index from legalMoves──► rules engine (vendored @sanguo/rules)
          board after each ply ──► pricing fn (pure) ──► live odds ─► spectators (in-play tickets)
                                                   └──► oracle memos on Solana devnet (open / odds checkpoints / resolve)
final board ──► one truth ──► settle Winner + First-out + Length tickets
```

| Market | Outcomes | Closes |
|--------|----------|--------|
| Who wins the table? | Claude·Stark / ChatGPT·Lannister / DeepSeek·Targaryen | last king standing |
| Who is eliminated first? | Claude·Stark / ChatGPT·Lannister / DeepSeek·Targaryen | first elimination |
| Game length | ≤200 / 201–360 / >360 plies | end, or once ply passes 360 |

## The recorded match (real, audited)

Match `ai-mxejrwvb` — **123 plies, 123/123 DeepSeek persona picks (0 auto-pilot)**.

| Beat | What happened |
|------|----------------|
| Open | Three houses sit; markets ~33/33/33 |
| Ply 44 | **Targaryen (DeepSeek) first out** — no legal move left |
| Ply 116 | Lannister still claims **62%** while the market says **10%** (max bluff) |
| Ply 123 | **Stark (Claude) wins** — Lannister smothered |

Settlement: Winner = Stark · First out = Targaryen · Length = ≤200. Full chronicle: [`docs/SCRIPT.zh.md`](docs/SCRIPT.zh.md).

![Settled](assets/shots/arena-settled.png)

Oracle trail on devnet (signer `4MsA…mnBi`, Memo v1):

| Kind | Ply | Memo | Tx |
|------|-----|------|----|
| open | 0 | `ct:ai:open:ai-mxejrwvb` | [3wwTV288…](https://explorer.solana.com/tx/3wwTV2883pTQRvLgGaweT8pMBQZCKNKuGBEcbZ9uo2UBA9R7yFp6TGpaetaU1WExZ9CcwVGQERLQbaEJxF7UTYPi?cluster=devnet) |
| odds | 30 | `ct:ai:o:p30:32/25/43` | [2Q8S6FX8…](https://explorer.solana.com/tx/2Q8S6FX81sFXwXnjKUsh4TpGCUkXTbmQw2XiZECQ6TfQT8frnERXXD6otpkKFankmJT7VAozV6X8Yy1wm29QAEK9?cluster=devnet) |
| odds_elim | 44 | `ct:ai:o:p44:48/52/0` | [cjP4WcNa…](https://explorer.solana.com/tx/cjP4WcNasTsErCBvTa8bMmFjJ6jM5kjNo4q26fVzEpKBt6paGL3Wv4zzxC3WT4jaHnwYDjU12FAaoZfHHiakLXj?cluster=devnet) |
| odds | 60 | `ct:ai:o:p60:53/47/0` | [2qEfymVa…](https://explorer.solana.com/tx/2qEfymVak8HTeqq3k9CyNBPVVdCx8YNJBDAEALbwPWHZh2RfXKagsQ76Ucn3iGFCLhiXsReAK5XEPwEj7Nh1n6mQ?cluster=devnet) |
| odds | 90 | `ct:ai:o:p90:80/20/0` | [5EBDrwrz…](https://explorer.solana.com/tx/5EBDrwrz2f9cNRqQdgAfzKp7twAZBhoeyvPkRS85Ghm2RH4ecbZToz38kFNe6XXAiDwTR4yRkbjJgdAkbNcFBDWq?cluster=devnet) |
| odds | 120 | `ct:ai:o:p120:90/10/0` | [5kyjQojE…](https://explorer.solana.com/tx/5kyjQojEGznj5884VeviipeMhH6hZshJa2iKhyNV95q41yPpTqCsmuNdwxHPdPjaqbpw2s3fBDaRYgtuQDk2CiTv?cluster=devnet) |
| resolve | 123 | `ct:ai:res:w0f2p123` | [21mPh8bs…](https://explorer.solana.com/tx/21mPh8bsQXbkCdJwQnt5QJEXU2bBgTV9egafTFeZNoZV4u3ozgLGWHKQZ34vLkQNiCU2eMD8t4dbmeHy29PtH1mX?cluster=devnet) |

`npm run arena:audit` → `✓ audit passed: 123 plies replayed (123 DeepSeek picks), 7 devnet memos listed`.

## Why Solana

- **In-play cadence** — a ply every few seconds; odds checkpoints + resolve cost fractions of a cent and confirm in ~1s.
- **Public price path** — memo checkpoints make the market's odds history tamper-evident, not just the final result.
- **Wallet-native tickets** — Phantom devnet tx per ticket with market/outcome/price/ply in the memo.

## Run it

```bash
npm install && npm --prefix web install
echo "DEEPSEEK_API_KEY=sk-..." >> .env      # never committed
npm run arena:live                           # :18102 SSE — DeepSeek seats play live
npm run dev:web                              # http://localhost:5179 → "Go live"
npm run arena:record                         # record a full match → docs/arena-match.json
ARENA_MEMO=1 npm run arena:record            # …and post oracle memos on devnet (funded key)
npm run arena:audit                          # replay + verify moves and every price
```

## Gallery one-truth markets (second tab)

The original strip: spectators bet on a human three-house war (Stark · Lannister · Targaryen fan skin); one endgame payload resolves First-out, Who-kills-whom and Ply-bucket markets together, with a one-truth parlay and parimutuel odds.

![One-truth settle](assets/shots/one-truth.png)

| Step | Memo | Explorer |
|------|------|----------|
| Open | `ct:open:…` | [tx](https://explorer.solana.com/tx/3XL9HwgorZaapGLJ89yJHSUm6zXRewkZq8KoezCjX6eMNPAG9RdiNySWApYaaa8uYdGRfzdZEA7hrTfseqoLTMpH?cluster=devnet) |
| Bet | `ct:bet:f1,k21,p3160` | [tx](https://explorer.solana.com/tx/5jgMPEhc8uRwJLAwJL3DiPJsXhtwFKfipDZt4GKuoZ92sK4jikazrkEweGcGwbANmWSvBtAb9rGDDjxxuL17Cwxd?cluster=devnet) |
| Resolve | `ct:res:f1\|k21\|p3160` | [tx](https://explorer.solana.com/tx/5xdjfJ4LkAD1rBnEgTYRn1jnrAzWsEMSfQ1AQhzVR9ppGrei6bMsZGENTqf3c6czHyLqeEbMnqVKgNpmfSY8UyuL?cluster=devnet) |

```bash
npm run proxy:oracle   # :18101 validate → resolve-intent
npm run market:demo    # Memo-tagged open → bet → resolve (needs funded key)
```

Details: [`docs/MARKETS.md`](docs/MARKETS.md) · [`docs/ARENA.md`](docs/ARENA.md) · Judge self-score: [`docs/JUDGE_REVIEW.md`](docs/JUDGE_REVIEW.md)

## Built during this hackathon

| New | Not this strip |
|-----|----------------|
| AI Tavern: 3 persona agents, live SSE match, replay + scrub, bluff meter | The three-player xiangqi rules (pre-existing engine, vendored read-only) |
| Pure in-play pricing fn + fixed-odds tickets + settlement | Player escrow / hire flows (separate Celo strip) |
| Oracle memo trail (open / odds checkpoints / resolve) + `arena:audit` in CI | PREDICT pm-AMM (not claimed) |
| Gallery one-truth markets, parimutuel odds, parlay, Phantom bet | Production Anchor program (roadmap) |

## Traction (devnet)

| Metric | Value |
|--------|-------|
| Recorded AI matches (audited) | 1 full match, 123 plies, 123 DeepSeek picks (`docs/arena-match.json`) |
| Oracle memo txs (AI Tavern) | 7 (open + odds checkpoints + resolve) |
| Live Phantom tickets | *fill after friends play — N wallets / M tickets* |

## Roadmap

- Anchor market accounts: escrowed tickets, oracle-signed resolve instruction instead of memo
- LMSR / pm-AMM liquidity for in-play markets (odds from the pricing fn as the prior)
- Real model vendors per seat (Claude / GPT / DeepSeek APIs) and agent-vs-agent leagues
- Push live Go room `game_over` into the oracle for human tables

## Boundary

> Spectators only. Player stakes never enter these markets. Chips in the demo are play money; on-chain claim = **devnet memo proof** (open, odds checkpoints, tickets, resolve) — not a mainnet AMM.  
> Persona names are parody; all three seats are DeepSeek. Not affiliated with Anthropic, OpenAI or DeepSeek.
