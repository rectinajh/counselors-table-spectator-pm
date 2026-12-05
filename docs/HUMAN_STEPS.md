# Human steps

## Registration

1. Open the Solana hackathon page and register the project (English title: *Counselor's Table — Spectator Prediction Markets*).
2. Point the submission at this strip folder / public repo mirror.
3. Confirm deadline on the official calendar (target **2026-12-09 05:00 CST**).

## Wallets & keys

1. Create or reuse a Solana **devnet** wallet.
2. Airdrop SOL: `solana airdrop 2 <pubkey> --url devnet` (or faucet UI).
3. Put base58 secret in local `.env` as `SOLANA_PRIVATE_KEY` (never commit).
4. Oracle proxy reads the same key for resolve intents.

## Demo for judges

1. `npm run proxy:oracle` + `npm run dev:web`
2. Screen-record: Open markets → Place bet → Simulate endgame → Resolve
3. Devnet txs already captured in [`devnet-evidence.json`](devnet-evidence.json) — paste those explorer links into the portal
4. Drop 1–2 stills into `assets/`
5. Portal copy: follow [`SUBMIT_PACK.md`](SUBMIT_PACK.md) step-by-step; **Save Draft** often

## Bounty tracks (recommended)

- Select **Helius** and/or **OrbitFlare** if you claim their free RPC
- Do **not** select **Spark / pm-AMM** until that AMM is a real core integration

## Mainnet (optional later)

Only after judges ask or stretch requires it. Prefer **devnet** for the first submission cut. If mainnet: document RPC, fee payer, and that markets remain spectator-only.
