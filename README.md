# Counselor's Table — AI Tavern In-Play Prediction Markets

> **Claude vs ChatGPT vs DeepSeek** sit at one three-player xiangqi table. Spectators trade **live, repricing odds** on who wins, who falls first and how long the war lasts. Every move comes from the rules engine's `legalMoves`; every price is a pure function of the board; the oracle stamps odds checkpoints and the result on **Solana devnet**.  
> [Solana Perps and Prediction Markets](https://hackathons.solana.com/hackathons/perps-and-prediction-markets)

| | |
|---|---|
| Repo | https://github.com/rectinajh/counselors-table-spectator-pm |
| Live demo | https://rectinajh.github.io/counselors-table-spectator-pm/ (AI Tavern tab = recorded real match; Gallery tab = one-truth settle) |
| Track | Prediction Markets — new market design + oracle/resolution (self-built; **not** Spark pm-AMM) |
| Scope | **Spectators only** — players' table stakes never enter these markets |
| RPC | Devnet via **Helius** (oracle memos) + public fallback |

![AI Tavern](assets/shots/arena.png)

## The wedge

Prediction markets on AI agents are usually "will model X top benchmark Y next month" — slow, subjective, oracle-heavy.
We flip it: **put three AI agents in a live game with a hard, mechanical outcome**, and let spectators trade *in-play* while the agents bluff, gang up and blunder.

- **Real game, real agents.** Three personas (Claude · ChatGPT · DeepSeek) each pick one move per turn from the rules engine's `legalMoves` list, plus a line of table talk and a self-reported win chance. *(Parody homage: all three seats run on the same DeepSeek model with different persona prompts.)*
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
| Who wins the table? | Claude / ChatGPT / DeepSeek | last king standing |
| Who is eliminated first? | Claude / ChatGPT / DeepSeek | first elimination |
| Game length | ≤150 / 151–300 / >300 plies | end, or once ply passes 300 |

## The recorded match (real, audited)

Match `ai-mxeihoof` — **181 plies, 181/181 moves picked by the DeepSeek personas (0 auto-pilot)**. ChatGPT led the market at **53 % at ply 90**, then got boxed in and was eliminated at ply 106 (upset). DeepSeek smothered Claude at ply 181. Settlement: Winner = DeepSeek · First out = ChatGPT · Length = 151–300.

![Settled](assets/shots/arena-settled.png)

Oracle trail on devnet (signer `4MsA…mnBi`, Memo v1):

| Kind | Ply | Memo | Tx |
|------|-----|------|----|
| open | 0 | `ct:ai:open:ai-mxeihoof` | [xYvfkvN2…](https://explorer.solana.com/tx/xYvfkvN2dDbQTY5C6dWXah9W1Ysy3GL4x6cTPYkGA6Hmap51fKtdKTy9YF1BQpFo763mwgPZsmn1GyYCgBAESih?cluster=devnet) |
| odds | 30 | `ct:ai:o:p30:42/17/41` | [a5UpWUNf…](https://explorer.solana.com/tx/a5UpWUNfHcimxv1B4AcGECunZHKqSXKwb4RtCuMD4tfcibTf5aUi1EdM5DF7q1qqzpqeQoWSdFPFVn7DYa2TRcz?cluster=devnet) |
| odds | 60 | `ct:ai:o:p60:24/45/30` | [3fHL3r8d…](https://explorer.solana.com/tx/3fHL3r8duwAv2BDzYyyJY8VBJ879GgBTSfXpFTC9yp7ftXEn71Uk78kZHP8qaKZSndE8qTYrZ6RNEH7uGq6zdPPX?cluster=devnet) |
| odds | 90 | `ct:ai:o:p90:19/53/27` | [WDuCeZft…](https://explorer.solana.com/tx/WDuCeZftaSpNkVbpxhJb6bLuLWWCSDevmY3KvC49J4hRqLXXCnm7QdLv6GLY97sHWiiv8pV7TExMSTLTn991LjQ?cluster=devnet) |
| odds_elim | 106 | `ct:ai:o:p106:39/0/61` | [46EjUngg…](https://explorer.solana.com/tx/46EjUnggPF8tKdK2B7CkrpEc2uVGZszKYeVn3sLENNjcN4iXXNiGeZ1r5bBjbquy8wVAdmErnyu7DEE5zeSnkEB?cluster=devnet) |
| odds | 120 | `ct:ai:o:p120:39/0/61` | [4hGT7M5D…](https://explorer.solana.com/tx/4hGT7M5DKzUZyrcibtEjtRn3bDw6vg6xtXn1sBaLLjiUPpnczvbbLKQyXGPS2ob3T728hkNKJDr2xgYzvA6wQWPa?cluster=devnet) |
| odds | 150 | `ct:ai:o:p150:24/0/76` | [3YoVC2UY…](https://explorer.solana.com/tx/3YoVC2UYLL7LdmECHrHLb5WGHeBpgaYtVoVqVtKhQgwYoT4RqZW7frvuHwGxy4FK134y2fq4TZCTcRFRMBX3GeAM?cluster=devnet) |
| odds | 180 | `ct:ai:o:p180:18/0/82` | [5CPZT25k…](https://explorer.solana.com/tx/5CPZT25kbuU1uTv3ymHWEsKa5sKxvHfbH5RdJSkErBYtMJUC9A44kY1dTm87eMBKfp4GANmB7p5y9P8MJ5UnHC4Y?cluster=devnet) |
| resolve | 181 | `ct:ai:res:w2f1p181` | [2zr7JMsA…](https://explorer.solana.com/tx/2zr7JMsAHuKX5NPfCvCevCpy2vcBH4S1DkTwKAh2rVGLQ9z3Kv1vrr5uiDvb7aPwCd7yX1E8seFTSjXQYHC9xGo6?cluster=devnet) |

`npm run arena:audit` → `✓ audit passed: 181 plies replayed (181 DeepSeek picks), 9 devnet memos listed`.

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
| Recorded AI matches (audited) | 1 full match, 181 plies, 181 DeepSeek picks (`docs/arena-match.json`) |
| Oracle memo txs (AI Tavern) | 9 (open + 7 odds checkpoints + resolve) |
| Live Phantom tickets | *fill after friends play — N wallets / M tickets* |

## Roadmap

- Anchor market accounts: escrowed tickets, oracle-signed resolve instruction instead of memo
- LMSR / pm-AMM liquidity for in-play markets (odds from the pricing fn as the prior)
- Real model vendors per seat (Claude / GPT / DeepSeek APIs) and agent-vs-agent leagues
- Push live Go room `game_over` into the oracle for human tables

## Boundary

> Spectators only. Player stakes never enter these markets. Chips in the demo are play money; on-chain claim = **devnet memo proof** (open, odds checkpoints, tickets, resolve) — not a mainnet AMM.  
> Persona names are parody; all three seats are DeepSeek. Not affiliated with Anthropic, OpenAI or DeepSeek.
