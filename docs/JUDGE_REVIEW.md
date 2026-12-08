# Judge review — self-score vs main track

Official bar ([event page](https://hackathons.solana.com/hackathons/perps-and-prediction-markets)):

> **Could this be a real product that people will actually use?**

Judges look for: **real user + problem · working end-to-end demo · why Solana · quality of execution**.  
If extending an existing project: **make clear what was built during the hackathon**.

Primary track only. **Not** claiming Spark / PREDICT pm-AMM.

## Criteria checklist

| Criterion | Self | Evidence |
|-----------|------|----------|
| Real user + problem | **Strong wedge** | People already watch AI agents play; “will model X win benchmark Y” markets are slow and subjective. We put agents in a **live game with a mechanical outcome** and let spectators trade **in-play**. Players’ table stakes never enter. |
| Working end-to-end demo | **Yes** | Live Pages demo + recorded audited match `ai-mxejrwvb` (123 plies). Flow: open → buy tickets → live odds / bluff meter → first-out → settle → on-chain memos → `arena:audit`. Pitch video 1m41s. |
| Why Solana | **Explicit** | Per-ply cadence needs cheap, fast writes. Odds checkpoints + resolve as Memo txs (~1s, fractions of a cent) give a **public, tamper-evident price path**, not only a final result. Helius Devnet RPC. |
| Execution quality | **Solid strip** | Pure pricing fn, fixed-odds tickets, settlement, oracle trail, CI audit. Honest: play-money chips + **devnet memo proof**, not a mainnet outcome-token AMM. |
| What’s new this week | **Pinned** | AI Tavern (3 personas, SSE live, replay/scrub, bluff meter), in-play pricing + tickets, oracle memos + `arena:audit` in CI, Gallery one-truth markets. **Not** scored: pre-existing three-player xiangqi rules (vendored read-only). |

## Wedge map → “What to build”

| Official category | Our cut |
|-------------------|---------|
| Prediction markets — new market designs | In-play markets on AI-agent behaviour with a mechanical settle |
| Prediction markets — resolution / oracles | Pure board pricing + `arena:audit` + Memo open / odds / resolve |
| Trading — bots and agents | Three persona agents pick only from `legalMoves` |
| Consumer — markets inside apps people use | Markets on a live game table spectators already watch |

## Gaps we own (do not oversell)

1. Demo chips are play money; on-chain claim = **devnet Memo trail**, not escrowed outcome tokens.
2. No PREDICT pm-AMM / outcome-token AMM (do **not** select Spark).
3. All three AI seats are the **same DeepSeek model** with persona prompts (parody disclosure).
4. Traction is early (1 audited AI match, 7 oracle memos, Gallery open/bet/resolve memos) — fill wallet/ticket counts after friends play.

## Differentiator (say this first)

> **Three AIs at one table → in-play odds that reprice every ply → one final board settles every ticket → price path stamped on Solana.**

## Built during this hackathon

- AI Tavern: Claude·Stark / ChatGPT·Lannister / DeepSeek·Targaryen personas, live SSE, replay + scrub, bluff meter
- Pure in-play pricing fn + fixed-odds tickets + one-truth settlement
- Oracle Memo trail (open / odds checkpoints / resolve) + `npm run arena:audit` in CI
- Gallery tab: one-truth First-out / Kill / Ply markets, parimutuel, parlay, optional Phantom bet
- Pitch video + submit pack

## Explicitly not built here

- Player DeskEscrow / hire fees (other strips)
- Full Anchor program / PREDICT pm-AMM
- Mainnet launch
