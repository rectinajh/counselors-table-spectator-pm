import { useMemo, useState } from 'react'
import {
  HOUSES,
  MARKET_DEFS,
  emptyPools,
  simulateEndgame,
  mapWinnersLocal,
} from './markets.js'

const ORACLE =
  import.meta.env.VITE_ORACLE_URL ||
  (typeof window !== 'undefined' ? '/oracle' : 'http://127.0.0.1:18101')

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
  const [log, setLog] = useState([])
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(0)

  const push = (msg) => setLog((L) => [`${new Date().toLocaleTimeString()} · ${msg}`, ...L].slice(0, 12))

  const strength = useMemo(() => {
    // Fake war meter from phase
    if (phase === 'idle') return 8
    if (phase === 'open') return 22
    if (phase === 'bet') return 48
    if (phase === 'endgame') return 78
    return 100
  }, [phase])

  function openMarkets() {
    setPools(emptyPools())
    setMyBets([])
    setEndgame(null)
    setWinners(null)
    setResolveMeta(null)
    setProgress(0)
    setPhase('open')
    push('Markets opened (spectator pool only).')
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
    push(`Mock bet placed: ${picks.first}, ${picks.kill}, ${picks.ply} (+${stake} each).`)
  }

  async function runSimulate() {
    if (phase !== 'bet' && phase !== 'open') {
      push('Open markets and place a bet first (or open then simulate).')
    }
    setBusy(true)
    setProgress(0)
    push('Simulating endgame…')
    for (let i = 1; i <= 10; i++) {
      await new Promise((r) => setTimeout(r, 80))
      setProgress(i * 10)
    }
    const eg = simulateEndgame()
    setEndgame(eg)
    setPhase('endgame')
    setBusy(false)
    push(
      `Endgame ready: first=${HOUSES[eg.firstEliminated]}, kill=${HOUSES[eg.kill.killer]}→${HOUSES[eg.kill.victim]}, ply=${eg.ply}`,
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
    try {
      const res = await fetch(`${ORACLE}/resolve-intent`, {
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
        push(`Oracle error: ${data.error || res.status} — using local map.`)
      }
    } catch (e) {
      push(`Oracle unreachable — local resolve. (${e.message})`)
    }
    setWinners(mapped)
    setResolveMeta(meta)
    setPhase('resolved')
    setBusy(false)

    const winSet = new Set(
      [mapped.firstEliminated, mapped.kill, mapped.plyBucket].filter(Boolean),
    )
    const won = myBets.filter((b) => winSet.has(b.outcome))
    const payout = won.reduce((s, b) => s + b.stake, 0)
    push(
      payout > 0
        ? `Resolved. Winning tickets return ${payout} mock units.`
        : 'Resolved. No winning tickets on this gallery seat.',
    )
  }

  return (
    <div className="page">
      <header className="hero">
        <p className="eyebrow">Solana · Prediction Markets strip</p>
        <h1>Counselor's Table</h1>
        <p className="tagline">Spectator markets for a three-house war</p>
        <p className="boundary">
          Spectators only; player stakes never enter these markets.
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
            ? 'Settled on shared endgame'
            : phase === 'endgame'
              ? 'Endgame ready for oracle'
              : 'Off-chain board · on-chain spectator settle'}
        </p>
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
          Place mock bet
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
          Resolve
        </button>
      </section>

      {busy && phase !== 'resolved' && progress > 0 && progress < 100 && (
        <p className="sim-progress">Simulating… {progress}%</p>
      )}

      <section className="markets">
        {MARKET_DEFS.map((m) => (
          <article key={m.id} className="market-card">
            <h2>{m.title}</h2>
            <p>{m.blurb}</p>
            <div className="outcomes">
              {m.outcomes.map((o) => {
                const selected = picks[m.id] === o.id
                const won = winners && Object.values(winners).includes(o.id)
                return (
                  <button
                    key={o.id}
                    type="button"
                    className={`outcome ${selected ? 'selected' : ''} ${
                      won ? 'won' : ''
                    }`}
                    onClick={() =>
                      setPicks((p) => ({ ...p, [m.id]: o.id }))
                    }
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

      {(endgame || winners) && (
        <section className="settle">
          <h2>Settlement</h2>
          {endgame && (
            <pre className="code">{JSON.stringify(endgame, null, 2)}</pre>
          )}
          {winners && (
            <pre className="code">
              {JSON.stringify({ winners, resolveMeta }, null, 2)}
            </pre>
          )}
        </section>
      )}

      <section className="log">
        <h2>Event log</h2>
        <ul>
          {log.length === 0 && <li>Waiting — open markets to begin.</li>}
          {log.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p className="hint">
          Phase: <code>{phase}</code> · steps {STEPS.join(' → ')} · oracle{' '}
          <code>{ORACLE}</code>
        </p>
      </section>

      <footer>
        <p>
          Hackathon strip · Ice &amp; Fire houses as fan homage · Solana resolve
          demo via <code>npm run market:demo</code>
        </p>
      </footer>
    </div>
  )
}
