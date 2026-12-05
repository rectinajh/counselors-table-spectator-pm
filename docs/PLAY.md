# Play — spectator markets

1. Open the spectator page (`npm run dev:web`).
2. Read the three market cards: **First out**, **Who kills whom**, **Ply length**.
3. Click **Open markets** (local state + optional Solana demo wallet).
4. Pick an outcome on each card and **Place bet** (mock pool or small SOL on demo).
5. Click **Simulate endgame** — a 30s-style fast-forward produces the shared payload.
6. Click **Resolve** — oracle validates; winning outcomes get the pool share.

Reminder banner: *Spectators only; player stakes never enter these markets.*

CLI without UI:

```bash
npm run demo:endgame
npm run market:demo
```
