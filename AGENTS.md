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

### AI Tavern（围观 AI 三方对局）

- 三个座位 Claude / ChatGPT / DeepSeek **都是 DeepSeek + 人设 prompt**，文档与 UI 必须如实披露。
- AI **只能按索引从 `legalMoves` 候选里选**；解析失败/超时走 auto-pilot（候选 0），不得自造着法。
- `shared/rules/` 是 `packages/rules` 的只读镜像，**不在条带里改棋规**；同步时整目录覆盖。
- 赔率 `shared/arena/odds.ts` 必须是盘面的纯函数；改定价后需重录 `docs/arena-match.json` 并跑 `npm run arena:audit`。
- `DEEPSEEK_API_KEY` 只放 `.env`（已 gitignore）。

## Stack

| Path | Role |
|------|------|
| `web/` | Spectator UI (Vite React) |
| `server/oracle-proxy.mjs` | Endgame validate + resolve intent (secrets stay here) |
| `server/arena/` · `server/arena-live.ts` | AI Tavern match engine, DeepSeek client, devnet memo oracle, SSE |
| `shared/` | Vendored rules mirror + arena personas / tactics / pricing (used by server and web) |
| `scripts/` | Demo endgame + Solana market demo (web3.js) |
| `programs/spectator-market/` | Placeholder for future Anchor; MVP uses web3.js accounts |

## Do not

- Wire player deposits into these markets
- Require main Go room server for the hackathon demo (use strip-local simulated endgame)
- Force PREDICT pm-AMM on day one (document stretch only)
