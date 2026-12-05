# Judge review — self-score vs main track

Official bar: **could this be a real product that people will actually use?**

Event: [Perps and Prediction Markets](https://hackathons.solana.com/hackathons/perps-and-prediction-markets) · primary track only (not Spark).

## Criteria checklist

| Criterion | Score (self) | Notes |
|-----------|--------------|-------|
| Real user + problem | **Strong wedge** | Gallery wants skin in a live three-house war; players must not risk table bank → spectator-only markets. |
| Working end-to-end demo | **Good / hardening** | UI open→bet→simulate→resolve + oracle + tagged Solana settle proof. Gallery pools are demo units; chain proof is separate but linked in UI. |
| Why Solana | **Must be explicit** | Fast multi-market settle after one endgame; cheap tagged txs; fits live-event cadence. See README. |
| Execution quality | **Solid strip** | Clear markets encoding, oracle validation, Memo-tagged open/bet/resolve. Not a full on-chain AMM (honest). |
| What’s new in hackathon | **Pinned** | Spectator PM + oracle + Solana settle demo. Not Celo DeskEscrow / hire / Altana. |

## Gaps we own (do not oversell)

1. Gallery UI stakes are demo units until wallet UX lands — **on-chain proof is the `market-demo` Memo flow**.
2. No outcome-token AMM / PREDICT pm-AMM (stretch only; **do not claim Spark**).
3. No live Go room feed yet — endgame is simulated in-strip.
4. No production oracle key ceremony — server HMAC / resolve-intent for demo.

## Differentiator (say this first)

> **One live war → one endgame payload → three correlated markets resolve together.**  
> First out · who kills whom · ply bucket. Player stakes never enter.

That split (table money vs gallery PM) is the product, not “another generic prediction market shell.”

## Built during this hackathon

- Spectator market definitions + outcome encoding (`docs/MARKETS.md`)
- Vite gallery UI with one-truth settle UX
- `oracle-proxy` validate + resolve-intent
- `@solana/web3.js` open → bet → resolve with Memo tags + devnet evidence
- English judge narrative / submit pack

## Explicitly not built here

- Player DeskEscrow / hire fees (other strips)
- Full Anchor program / pm-AMM
- Mainnet launch
