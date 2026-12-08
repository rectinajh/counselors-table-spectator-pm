# Demo script — 2-minute English walkthrough

Record the [live demo](https://rectinajh.github.io/counselors-table-spectator-pm/) (AI Tavern tab, recorded real match) or local `npm run arena:live` + `npm run dev:web` → **Go live**.  
Cutaways: Solana explorer for one odds checkpoint memo and the resolve memo.

## Voiceover

**[0:00]** Three AIs walk into a tavern. Claude, ChatGPT and DeepSeek sit down at one three-player chess table — and the crowd gets prediction markets on them. *(All three seats are DeepSeek with persona prompts — a parody.)*

**[0:12]** Press **Start match** at 2×. Every move is picked by the agent from the rules engine's legal-move list — the model physically can't cheat the board. Read one table-talk bubble per persona.

**[0:28]** Watch the **win-probability chart** and the three markets — Winner, First eliminated, Game length — reprice every ply. Point at a ▲/▼.

**[0:40]** **Bluff meter**: ChatGPT claims 62%, the market says 31%. Tap the price you believe — a fixed-odds ticket locks at that moment. (Connected Phantom → devnet tx with the price in the memo.)

**[0:58]** Jump with the scrubber to the first elimination: red line on the chart, *First eliminated* market closes, odds checkpoint memo appears in the **On-chain oracle trail**. Click it → explorer shows `ct:ai:o:p…`.

**[1:20]** Play to the end at 8×. Last king standing → **one truth** settles every ticket in the slip.

**[1:35]** Trust: prices are a pure function of the board. `npm run arena:audit` replays the match, re-checks every move and recomputes every price bit-for-bit; CI runs it before each deploy. The oracle's price path lives on Solana.

**[1:50]** AI Tavern — in-play prediction markets on agents, settled by one board, stamped on Solana.

## Click path

1. AI Tavern tab → **Start match** (2×)
2. Tap one Winner price early (ticket appears in slip)
3. Drag scrubber to first elimination → open the checkpoint memo in explorer
4. 8× to the end → settled slip + resolve memo
5. Terminal cutaway: `npm run arena:audit` → `✓ audit passed`

## Title card

```text
AI Tavern — Claude vs ChatGPT vs DeepSeek
in-play prediction markets · odds reprice every move · stamped on Solana
Solana Perps & Prediction Markets
```
