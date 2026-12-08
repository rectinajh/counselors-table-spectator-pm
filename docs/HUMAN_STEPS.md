# Human steps (only you can click these)

Deadline: **Tue 8 Dec 2026, 4:00pm ET** ≈ **12/9 05:00 CST**. Edits allowed until close.

## 1. Portal — Submit Project (blocking)

1. Open https://hackathons.solana.com/hackathons/perps-and-prediction-markets → sign in → **Submit Project**.
2. Paste fields from [`SUBMIT_PACK.md`](SUBMIT_PACK.md) (name, short, full description, notes).
3. Links:
   - Repo: `https://github.com/rectinajh/counselors-table-spectator-pm`
   - Demo: `https://rectinajh.github.io/counselors-table-spectator-pm/`
   - Pitch video: `https://github.com/rectinajh/counselors-table-spectator-pm/releases/download/demo-v1/ai-tavern-demo.mp4`
4. Sponsor tracks: **Helius = Yes**. Spark = No. OrbitFlare = No.
5. **Save Draft**, then **Submit Project**. Re-open and tweak until the deadline if needed.

## 2. Optional but recommended — streamable video

The release mp4 works as a download link. If the form expects YouTube/Loom:

1. Upload `~/Desktop/ai-tavern-demo.mp4` (or `assets/demo/ai-tavern-demo.mp4`) as **Unlisted**.
2. Paste that URL into the portal video field (keep the GitHub release as backup).

## 3. Traction numbers (if friends play before close)

Update README Traction + portal notes with real `N` wallets / `M` Phantom tickets. Do **not** invent numbers.

## 4. Local keys (dev only — never commit)

1. Solana devnet key for oracle memos: `~/.config/solana/id.json` (or `.env` `SOLANA_PRIVATE_KEY`).
2. DeepSeek: strip `.env` `DEEPSEEK_API_KEY` for live arena.
3. Helius RPC already in Solana CLI config for memo posts.

## 5. Do not

- Select Spark / pm-AMM (not integrated).
- Claim mainnet or outcome-token AMM.
- Commit `.env` or wallet secrets.
