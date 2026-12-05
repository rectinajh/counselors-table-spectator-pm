import { useEffect, useMemo, useState } from 'react'
import {
  HOUSES,
  MARKET_DEFS,
  emptyPools,
  simulateEndgame,
  mapWinnersLocal,
  chronicleLines,
  outcomeLabel,
} from './markets.js'

// Dev: Vite proxies /oracle → oracle-proxy. Static Pages: local one-truth map.
const oracleBase =
  import.meta.env.VITE_ORACLE_URL ||
  (import.meta.env.DEV ? '/oracle' : null)

const STEPS = ['idle', 'open', 'bet', 'endgame', 'resolved']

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
  const [oneTruthFlash, setOneTruthFlash] = useState(false)
  const [evidence, setEvidence] = useState(null)
  const [log, setLog] = useState([])
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(0)

  const push = (msg) =>
    setLog((L) => [`${new Date().toLocaleTimeString()} · ${msg}`, ...L].slice(0, 12))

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

  function openMarkets() {
    setPools(emptyPools())
    setMyBets([])
    setEndgame(null)
    setWinners(null)
    setResolveMeta(null)
    setOneTruthFlash(false)
    setProgress(0)
    setPhase('open')
    push('Gallery markets opened — spectator pool only.')
  }

  function placeBet() {
    if (phase !== 'open' && phase !== 'bet') return
    const stake = 10
    setPools((prev) => {
      const next = structuredClone(prev)
      for (const m of MARKET_DEFS) {
        const oid = picks[m.id]
        next[m.id][oid] = (next[m.id][oid] || 0) + stake
      }
      return next
    })
    setMyBets([
      { market: 'first', outcome: picks.first, stake },
      { market: 'kill', outcome: picks.kill, stake },
      { market: 'ply', outcome: picks.ply, stake },
    ])
    setPhase('bet')
    push(
      `Gallery tickets: ${outcomeLabel(picks.first)}, ${outcomeLabel(picks.kill)}, ${outcomeLabel(picks.ply)} (+${stake} demo units each).`,
    )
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
            signature: data.signature,
            signed: data.signed,
            resolveParams: data.resolveParams,
          }
          push(`Oracle resolve-intent ok (${meta.intentId || 'no id'}).`)
        } else {
          push(`Oracle error: ${data.error || res.status} — local map.`)
        }
      } catch (e) {
        push(`Oracle unreachable — local one-truth map. (${e.message})`)
      }
    } else {
      push('Static demo — resolving with local one-truth map.')
    }
    setWinners(mapped)
    setResolveMeta(meta)
    setPhase('resolved')
    setOneTruthFlash(true)
    setBusy(false)

    const winSet = new Set(
      [mapped.firstEliminated, mapped.kill, mapped.plyBucket].filter(Boolean),
    )
    const won = myBets.filter((b) => winSet.has(b.outcome))
    const payout = won.reduce((s, b) => s + b.stake, 0)
    push(
      payout > 0
        ? `One truth settled. Winning gallery tickets return ${payout} demo units.`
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
          Gallery markets for a live three-house war — one endgame, three markets
        </p>
        <p className="boundary">
          Spectators only; player stakes never enter these markets.
        </p>
        <p className="proof-note">
          Gallery demo units above · on-chain settle proof below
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
                    <span>{o.label}</span>
                    <span className="pool">{pools[m.id][o.id] || 0}</span>
                  </button>
                )
              })}
            </div>
          </article>
        ))}
      </section>

      {evidence?.transactions && (
        <section className="evidence">
          <h2>On-chain settle proof (devnet)</h2>
          <p className="evidence-blurb">
            Memo-tagged open → bet → resolve. Spectators only.
          </p>
          <ul className="evidence-links">
            {Object.entries(evidence.transactions).map(([key, tx]) => (
              <li key={key}>
                <span className="ev-key">{key}</span>{' '}
                <a href={tx.explorer} target="_blank" rel="noreferrer">
                  explorer
                </a>
              </li>
            ))}
          </ul>
          {evidence.payer && (
            <p className="hint">
              Payer <code>{evidence.payer}</code>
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
