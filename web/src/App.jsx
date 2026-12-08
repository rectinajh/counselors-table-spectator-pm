import { useEffect, useMemo, useState } from 'react'
import {
  HOUSES,
  MARKET_DEFS,
  emptyPools,
  simulateEndgame,
  mapWinnersLocal,
  chronicleLines,
  outcomeLabel,
  outcomeOdds,
  ticketPayout,
  parlayOdds,
  shortPickCode,
} from './markets.js'
import { connectWallet, getProvider, placeOnChainBet } from './wallet.js'

const oracleBase =
  import.meta.env.VITE_ORACLE_URL ||
  (import.meta.env.DEV ? '/oracle' : null)

const STEPS = ['idle', 'open', 'bet', 'endgame', 'resolved']
const STAKE = 10

export default function App() {
  const [phase, setPhase] = useState('idle')
  const [pools, setPools] = useState(emptyPools)
  const [picks, setPicks] = useState({
    first: 'first_1',
    kill: 'kill_2_1',
    ply: 'ply_31_60',
  })
  const [myBets, setMyBets] = useState([])
  const [endgame, setEndgame] = useState(null)
  const [winners, setWinners] = useState(null)
  const [resolveMeta, setResolveMeta] = useState(null)
  const [payouts, setPayouts] = useState([])
  const [oneTruthFlash, setOneTruthFlash] = useState(false)
  const [evidence, setEvidence] = useState(null)
  const [walletAddr, setWalletAddr] = useState(null)
  const [liveTxs, setLiveTxs] = useState([])
  const [log, setLog] = useState([])
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(0)

  const push = (msg) =>
    setLog((L) => [`${new Date().toLocaleTimeString()} · ${msg}`, ...L].slice(0, 14))

  useEffect(() => {
    const url = `${import.meta.env.BASE_URL}devnet-evidence.json`
    fetch(url)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => j && setEvidence(j))
      .catch(() => {})
  }, [])

  const strength = useMemo(() => {
    if (phase === 'idle') return 8
    if (phase === 'open') return 22
    if (phase === 'bet') return 48
    if (phase === 'endgame') return 78
    return 100
  }, [phase])

  const chronicle = useMemo(() => chronicleLines(endgame), [endgame])
  const parlay = useMemo(() => parlayOdds(pools, picks), [pools, picks])

  function openMarkets() {
    setPools(emptyPools())
    setMyBets([])
    setEndgame(null)
    setWinners(null)
    setResolveMeta(null)
    setPayouts([])
    setOneTruthFlash(false)
    setLiveTxs([])
    setProgress(0)
    setPhase('open')
    push('Gallery markets opened — spectator pool only (seeded parimutuel).')
  }

  async function onConnect() {
    try {
      const { publicKey } = await connectWallet()
      const addr = publicKey.toString()
      setWalletAddr(addr)
      push(`Wallet connected: ${addr.slice(0, 4)}…${addr.slice(-4)} (use Devnet).`)
    } catch (e) {
      push(`Wallet: ${e.message}`)
    }
  }

  async function placeBet() {
    if (phase !== 'open' && phase !== 'bet') return
    setBusy(true)

    setPools((prev) => {
      const next = structuredClone(prev)
      for (const m of MARKET_DEFS) {
        const oid = picks[m.id]
        next[m.id][oid] = (next[m.id][oid] || 0) + STAKE
      }
      return next
    })
    setMyBets([
      { market: 'first', outcome: picks.first, stake: STAKE },
      { market: 'kill', outcome: picks.kill, stake: STAKE },
      { market: 'ply', outcome: picks.ply, stake: STAKE },
    ])
    setPhase('bet')

    const codes = [
      shortPickCode(picks.first),
      shortPickCode(picks.kill),
      shortPickCode(picks.ply),
    ].join(',')
    push(
      `Gallery tickets: ${outcomeLabel(picks.first)}, ${outcomeLabel(picks.kill)}, ${outcomeLabel(picks.ply)} (+${STAKE} units each).`,
    )

    // Optional on-chain bet if wallet + vault available
    const vault = evidence?.vault
    const provider = getProvider()
    if (vault && (walletAddr || provider)) {
      try {
        const memo = `ct:bet:${codes}`.slice(0, 32)
        const result = await placeOnChainBet({ vaultAddress: vault, memo })
        setWalletAddr(result.wallet)
        setLiveTxs((T) => [
          { kind: 'place_bets', ...result },
          ...T,
        ])
        push(`On-chain bet tx: ${result.signature.slice(0, 8)}…`)
      } catch (e) {
        push(`On-chain bet skipped: ${e.message}`)
      }
    } else if (!vault) {
      push('No vault in evidence — gallery units only (CLI proof still below).')
    } else {
      push('Connect Phantom (Devnet) to attach a live bet tx.')
    }
    setBusy(false)
  }

  async function runSimulate() {
    if (phase === 'idle') {
      push('Open markets first.')
      return
    }
    setBusy(true)
    setProgress(0)
    setOneTruthFlash(false)
    push('Fast-forwarding war…')
    for (let i = 1; i <= 10; i++) {
      await new Promise((r) => setTimeout(r, 80))
      setProgress(i * 10)
    }
    const eg = simulateEndgame()
    setEndgame(eg)
    setPhase('endgame')
    setBusy(false)
    push(
      `Endgame locked: ${HOUSES[eg.firstEliminated]} first out · ${HOUSES[eg.kill.killer]}→${HOUSES[eg.kill.victim]} · ${eg.ply} plies`,
    )
  }

  async function resolveMarkets() {
    if (!endgame) {
      push('Simulate endgame before resolve.')
      return
    }
    setBusy(true)
    let mapped = mapWinnersLocal(endgame)
    let meta = { source: 'local' }
    if (oracleBase) {
      try {
        const res = await fetch(`${oracleBase}/resolve-intent`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endgame }),
        })
        const data = await res.json()
        if (data.ok) {
          mapped = data.winners || data.intent?.winners || mapped
          meta = {
            source: 'oracle',
            intentId: data.intent?.intentId,
            digest: data.digest,
            signed: data.signed,
          }
          push(`Oracle resolve-intent ok (${meta.intentId || 'no id'}).`)
        } else {
          push(`Oracle error — local map.`)
        }
      } catch (e) {
        push(`Oracle unreachable — local one-truth map.`)
      }
    } else {
      push('Static demo — local one-truth map.')
    }

    const winSet = new Set(
      [mapped.firstEliminated, mapped.kill, mapped.plyBucket].filter(Boolean),
    )
    const lines = myBets.map((b) => {
      const won = winSet.has(b.outcome)
      const pay = won ? ticketPayout(pools[b.market], b.outcome, b.stake) : 0
      return {
        market: b.market,
        outcome: b.outcome,
        stake: b.stake,
        won,
        payout: pay,
      }
    })
    const totalPay = lines.reduce((s, x) => s + x.payout, 0)

    setWinners(mapped)
    setResolveMeta(meta)
    setPayouts(lines)
    setPhase('resolved')
    setOneTruthFlash(true)
    setBusy(false)
    push(
      totalPay > 0
        ? `One truth settled. Parimutuel return ≈ ${totalPay.toFixed(1)} units.`
        : 'One truth settled. No winning tickets on this seat.',
    )
  }

  const winList = winners
    ? [winners.firstEliminated, winners.kill, winners.plyBucket].filter(Boolean)
    : []

  return (
    <div className="page">
      <header className="hero">
        <p className="eyebrow">Solana · Prediction Markets</p>
        <h1>Counselor's Table</h1>
        <p className="tagline">
          Gallery prediction markets for a live three-house war — one endgame,
          three markets
        </p>
        <p className="boundary">
          Spectators only; player stakes never enter these markets.
        </p>
        <p className="proof-note">
          Parimutuel gallery units · optional Phantom Devnet bet · settle proof below
        </p>
      </header>

      <section className="board-strip" aria-label="War progress">
        <div className="houses">
          {HOUSES.map((h, i) => (
            <div
              key={h}
              className={`house h-${i} ${
                endgame?.eliminated?.[i] ? 'fallen' : ''
              }`}
            >
              <span className="house-name">{h}</span>
              <span className="house-state">
                {endgame?.eliminated?.[i] ? 'Fallen' : 'Standing'}
              </span>
            </div>
          ))}
        </div>
        <div className="meter">
          <div className="meter-fill" style={{ width: `${strength}%` }} />
        </div>
        <p className="meter-label">
          {phase === 'resolved'
            ? 'One truth — three markets settled together'
            : phase === 'endgame'
              ? 'Endgame ready for one-truth resolve'
              : 'Off-chain board · Solana gallery settle'}
        </p>
        {chronicle.length > 0 && (
          <ul className="chronicle">
            {chronicle.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        )}
      </section>

      <section className="actions">
        <button type="button" onClick={openMarkets} disabled={busy}>
          Open markets
        </button>
        <button type="button" onClick={onConnect} disabled={busy}>
          {walletAddr
            ? `${walletAddr.slice(0, 4)}…${walletAddr.slice(-4)}`
            : 'Connect Phantom'}
        </button>
        <button
          type="button"
          onClick={placeBet}
          disabled={busy || (phase !== 'open' && phase !== 'bet')}
        >
          Place gallery bet
        </button>
        <button
          type="button"
          onClick={runSimulate}
          disabled={busy || phase === 'idle'}
        >
          Simulate endgame
        </button>
        <button
          type="button"
          className="primary"
          onClick={resolveMarkets}
          disabled={busy || !endgame}
        >
          Resolve — one truth
        </button>
      </section>

      {parlay.combo && phase !== 'idle' && (
        <section className="parlay">
          <h2>One-truth parlay</h2>
          <p>
            Same endgame settles all three legs — pack them as one ticket.
          </p>
          <p className="parlay-odds">
            Combined decimal odds{' '}
            <strong>{parlay.combo.toFixed(2)}×</strong>
            {STAKE > 0 && (
              <>
                {' '}
                · illustrative ticket stake {STAKE} → ~
                {(parlay.combo * STAKE).toFixed(1)} (product of leg decimals)
              </>
            )}
          </p>
          <ul className="parlay-legs">
            {parlay.legs.map((leg) => (
              <li key={leg.outcome}>
                {outcomeLabel(leg.outcome)} · {leg.decimal.toFixed(2)}× (
                {leg.pct.toFixed(0)}%)
              </li>
            ))}
          </ul>
        </section>
      )}

      {busy && phase !== 'resolved' && progress > 0 && progress < 100 && (
        <p className="sim-progress">Simulating… {progress}%</p>
      )}

      {phase === 'resolved' && oneTruthFlash && (
        <section className={`one-truth ${oneTruthFlash ? 'flash' : ''}`}>
          <h2>One truth</h2>
          <p>Same endgame resolved every market at once.</p>
          <div className="truth-pills">
            {winList.map((id) => (
              <span key={id} className="truth-pill">
                {outcomeLabel(id)}
              </span>
            ))}
          </div>
          {payouts.length > 0 && (
            <ul className="payout-list">
              {payouts.map((p) => (
                <li key={p.market}>
                  {outcomeLabel(p.outcome)}:{' '}
                  {p.won
                    ? `won ≈ ${p.payout.toFixed(1)} units`
                    : 'lost'}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section className="markets">
        {MARKET_DEFS.map((m) => (
          <article
            key={m.id}
            className={`market-card ${
              winners && winList.some((id) => m.outcomes.some((o) => o.id === id))
                ? 'market-won'
                : ''
            }`}
          >
            <h2>{m.title}</h2>
            <p>{m.blurb}</p>
            <div className="outcomes">
              {m.outcomes.map((o) => {
                const selected = picks[m.id] === o.id
                const won = winners && winList.includes(o.id)
                const odds = outcomeOdds(pools[m.id], o.id)
                return (
                  <button
                    key={o.id}
                    type="button"
                    className={`outcome ${selected ? 'selected' : ''} ${
                      won ? 'won' : ''
                    }`}
                    onClick={() => setPicks((p) => ({ ...p, [m.id]: o.id }))}
                    disabled={phase === 'resolved'}
                  >
                    <span className="outcome-main">
                      <span>{o.label}</span>
                      <span className="odds-line">
                        {odds.decimal
                          ? `${odds.decimal.toFixed(2)}× · ${odds.pct.toFixed(0)}%`
                          : '—'}
                      </span>
                    </span>
                    <span className="pool">{odds.share}</span>
                  </button>
                )
              })}
            </div>
          </article>
        ))}
      </section>

      {(evidence?.transactions || liveTxs.length > 0) && (
        <section className="evidence">
          <h2>On-chain settle proof (devnet)</h2>
          <p className="evidence-blurb">
            Memo-tagged open → bet → resolve. Spectators only. RPC: Helius / public
            Devnet.
          </p>
          {liveTxs.length > 0 && (
            <ul className="evidence-links">
              {liveTxs.map((tx) => (
                <li key={tx.signature}>
                  <span className="ev-key">live {tx.kind}</span>{' '}
                  <a href={tx.explorer} target="_blank" rel="noreferrer">
                    explorer
                  </a>
                </li>
              ))}
            </ul>
          )}
          {evidence?.transactions && (
            <ul className="evidence-links">
              {Object.entries(evidence.transactions).map(([key, tx]) => (
                <li key={key}>
                  <span className="ev-key">{key}</span>{' '}
                  <a href={tx.explorer} target="_blank" rel="noreferrer">
                    explorer
                  </a>
                  {tx.memo && <code className="memo"> {tx.memo}</code>}
                </li>
              ))}
            </ul>
          )}
          {evidence?.payer && (
            <p className="hint">
              Demo payer <code>{evidence.payer}</code>
              {evidence.vault && (
                <>
                  {' '}
                  · vault <code>{evidence.vault}</code>
                </>
              )}
            </p>
          )}
        </section>
      )}

      {resolveMeta && (
        <section className="settle">
          <h2>Oracle meta</h2>
          <pre className="code">{JSON.stringify(resolveMeta, null, 2)}</pre>
        </section>
      )}

      <section className="log">
        <h2>Event log</h2>
        <ul>
          {log.length === 0 && <li>Waiting — open gallery markets to begin.</li>}
          {log.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p className="hint">
          Phase: <code>{phase}</code> · {STEPS.join(' → ')}
        </p>
      </section>

      <footer>
        <p>
          Hackathon strip · one endgame, three markets ·{' '}
          <a
            href="https://github.com/rectinajh/counselors-table-spectator-pm"
            target="_blank"
            rel="noreferrer"
          >
            repo
          </a>
        </p>
      </footer>
    </div>
  )
}
