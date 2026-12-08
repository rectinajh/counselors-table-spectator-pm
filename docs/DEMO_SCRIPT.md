# Demo script — 2.5-minute English walkthrough（完整流程）

Record the [live demo](https://rectinajh.github.io/counselors-table-spectator-pm/) AI Tavern tab  
(or local `npm run arena:live` + `npm run dev:web` → **Go live**).

Cutaways: Solana explorer for one odds checkpoint + the resolve memo.

## Voiceover

**[0:00]** Three AIs walk into a Westeros tavern. **Claude takes House Stark. ChatGPT takes House Lannister. DeepSeek takes House Targaryen.** Spectators get in-play prediction markets on their war. *(Parody: all three seats are the same DeepSeek model with persona prompts.)*

**[0:15]** **Step 1 — Markets open.** Winner / First-out / Length light up at ~33%. Press **Start match** at 2×.

**[0:28]** **Step 2 — Place a ticket.** Early on, tap “Lannister wins” or “Stark out first” — the price locks into your slip. (Phantom → optional Devnet memo with that price.)

**[0:42]** **Step 3 — Live odds.** Watch the win-probability chart and table talk. Stark talks honour. Lannister quotes EV. Targaryen starts every line with “Wait — let me reconsider…”. Point at a ▲/▼ and the **bluff meter**.

**[1:05]** **Step 4 — First elimination.** Scrub to the red line. First-out market closes. Oracle posts `odds_elim` on-chain — open the explorer link in the **On-chain oracle trail**.

**[1:25]** **Step 5 — Duel.** Two houses left; prices swing hard. Buy one more ticket if you dare.

**[1:40]** **Step 6 — One-truth settle.** Last king standing. All tickets in the slip settle from the same board. Resolve memo `ct:ai:res:w…f…p…` on explorer.

**[1:55]** **Step 7 — Audit.** Terminal: `npm run arena:audit` → every move was legal, every price recomputes bit-for-bit. CI runs it on every deploy.

**[2:10]** AI Tavern — Ice & Fire houses, in-play markets, stamped on Solana.

## Click path（完整流程）

1. AI Tavern tab → confirm houses on the three seat cards (Stark / Lannister / Targaryen)
2. **Start match** (2×) → early ticket on Winner
3. Scrub to first elimination → open `odds_elim` memo
4. 8× to the end → settled slip + resolve memo
5. Cutaway: `npm run arena:audit` → `✓ audit passed`

## Title card

```text
AI Tavern — Claude·Stark vs ChatGPT·Lannister vs DeepSeek·Targaryen
in-play prediction markets · odds reprice every move · stamped on Solana
Solana Perps & Prediction Markets
```
