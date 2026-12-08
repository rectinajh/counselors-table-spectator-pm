import { useEffect, useMemo, useRef, useState } from 'react'
import { ArenaBoard } from './ArenaBoard'
import { ARENA_MARKETS, decimalOdds, winningOutcomes, oddsVector } from '../../../shared/arena/odds'
import { connectWallet, getProvider, placeOnChainBet, explorerTx } from '../wallet.js'
import './arena.css'

const arenaBase = import.meta.env.VITE_ARENA_URL || (import.meta.env.DEV ? '/arena' : null)
const SPEEDS = [1, 2, 4, 8]
const STAKE = 10
const START_CHIPS = 200
const MCODE = { winner: 'w', first: 'f', length: 'l' }

const EMPTY = { meta: null, frames: [], end: null, chain: { txs: [] } }

function seatLabel(p) {
  if (!p) return '?'
  return p.house ? `${p.name} · ${p.house}` : p.name
}

function outcomeLabel(personas, market, outcome) {
  const i = Number(outcome.split('_')[1])
  if (market === 'winner') return `${seatLabel(personas[i])} wins`
  if (market === 'first') return `${seatLabel(personas[i])} out first`
  const [, a, b] = outcome.split('_')
  if (a === 'le') return `≤ ${b} plies`
  if (a === 'gt') return `> ${b} plies`
  return `${a}–${b} plies`
}

function OddsChart({ frames, idx, colors }) {
  const W = 320
  const H = 110
  const upto = frames.slice(0, idx + 1)
  const maxPly = Math.max(40, frames.at(-1)?.ply ?? 40)
  const line = (seat) =>
    upto.map((f) => `${((f.ply / maxPly) * W).toFixed(1)},${(H - f.odds.winner[seat] * H).toFixed(1)}`).join(' ')
  const outs = upto.filter((f, i) => i > 0 && f.eliminated.filter(Boolean).length > upto[i - 1].eliminated.filter(Boolean).length)
  return (
    <svg className="odds-chart" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-label="Win probability over time">
      {[0.25, 0.5, 0.75].map((y) => (
        <line key={y} x1="0" x2={W} y1={H - y * H} y2={H - y * H} className="grid" />
      ))}
      {outs.map((f) => (
        <line key={f.ply} x1={(f.ply / maxPly) * W} x2={(f.ply / maxPly) * W} y1="0" y2={H} className="elim-line" />
      ))}
      {[0, 1, 2].map((s) => (
        <polyline key={s} points={line(s)} fill="none" stroke={colors[s]} strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  )
}

export default function Arena({ evidence }) {
  const [rec, setRec] = useState(EMPTY)
  const [idx, setIdx] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(2)
  const [mode, setMode] = useState('replay')
  const [liveOk, setLiveOk] = useState(false)
  const [tickets, setTickets] = useState([])
  const [chips, setChips] = useState(START_CHIPS)
  const [wallet, setWallet] = useState(null)
  const [note, setNote] = useState('')
  const esRef = useRef(null)
  const replayRef = useRef(EMPTY)

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}arena-match.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (!j) return
        replayRef.current = j
        setRec(j)
        setIdx(0)
      })
      .catch(() => {})
    if (arenaBase) {
      fetch(`${arenaBase}/healthz`)
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => setLiveOk(!!j?.ok))
        .catch(() => {})
    }
    return () => esRef.current?.close()
  }, [])

  const frames = rec.frames
  const last = frames.length - 1
  const f = frames[Math.min(idx, last)]
  const personas = rec.meta?.personas ?? []
  const colors = personas.map((p) => p.color)
  const finished = !!rec.end && idx >= last

  useEffect(() => {
    if (mode !== 'replay' || !playing) return
    if (idx >= last) {
      setPlaying(false)
      return
    }
    const t = setTimeout(() => setIdx((i) => Math.min(i + 1, last)), 1400 / speed)
    return () => clearTimeout(t)
  }, [mode, playing, idx, last, speed])

  useEffect(() => {
    if (mode === 'live') setIdx(Math.max(0, last))
  }, [mode, last])

  function resetBook() {
    setTickets([])
    setChips(START_CHIPS)
  }

  function goLive() {
    if (!arenaBase) return
    esRef.current?.close()
    resetBook()
    setMode('live')
    setRec(EMPTY)
    setIdx(0)
    const es = new EventSource(`${arenaBase}/stream?fresh=1`)
    esRef.current = es
    es.addEventListener('meta', (e) => setRec({ ...EMPTY, meta: JSON.parse(e.data), chain: { txs: [] } }))
    es.addEventListener('frame', (e) => setRec((r) => ({ ...r, frames: [...r.frames, JSON.parse(e.data)] })))
    es.addEventListener('chain', (e) => setRec((r) => ({ ...r, chain: { ...r.chain, txs: [...r.chain.txs, JSON.parse(e.data)] } })))
    es.addEventListener('end', (e) => {
      setRec((r) => ({ ...r, end: JSON.parse(e.data) }))
      es.close()
    })
    es.onerror = () => setNote('Live stream interrupted — is `npm run arena:live` running?')
  }

  function backToReplay() {
    esRef.current?.close()
    resetBook()
    setMode('replay')
    setRec(replayRef.current)
    setIdx(0)
    setPlaying(false)
  }

  async function bet(market, outcome, price, oi) {
    if (!f || finished || chips < STAKE) return
    const t = { id: `${Date.now()}`, market, outcome, price, ply: f.ply, stake: STAKE }
    setChips((c) => c - STAKE)
    setTickets((T) => [t, ...T])
    const vault = evidence?.vault
    if (wallet && vault) {
      try {
        const memo = `ct:ai:b:${MCODE[market]}${oi}@${price}p${f.ply}`.slice(0, 32)
        const r = await placeOnChainBet({ vaultAddress: vault, memo })
        setTickets((T) => T.map((x) => (x.id === t.id ? { ...x, sig: r.signature } : x)))
      } catch (e) {
        setNote(`On-chain ticket skipped: ${e.message}`)
      }
    }
  }

  async function onConnect() {
    try {
      const { publicKey } = await connectWallet()
      setWallet(publicKey.toString())
    } catch (e) {
      setNote(`Wallet: ${e.message}`)
    }
  }

  const winners = useMemo(() => (rec.end?.result ? winningOutcomes(rec.end.result) : null), [rec.end])
  const settled = useMemo(() => {
    if (!finished) return null
    const rows = tickets.map((t) => {
      const won = !!winners && winners[t.market] === t.outcome
      const payout = !winners ? t.stake : won ? Math.round(t.stake * t.price * 100) / 100 : 0
      return { ...t, won, payout }
    })
    return { rows, total: rows.reduce((a, r) => a + r.payout, 0) }
  }, [finished, tickets, winners])

  const feed = useMemo(() => {
    const out = []
    for (const fr of frames.slice(0, idx + 1)) {
      if (fr.say != null && fr.seat != null) out.push({ k: `s${fr.ply}`, ply: fr.ply, seat: fr.seat, text: fr.say })
      fr.events.forEach((e, j) => {
        if (/takes|ELIMINATED|CHECK|froze|tavern/.test(e)) out.push({ k: `e${fr.ply}-${j}`, ply: fr.ply, seat: null, text: e, hot: /ELIMINATED/.test(e) })
      })
    }
    return out.reverse().slice(0, 40)
  }, [frames, idx])

  const lastSay = useMemo(() => {
    const m = {}
    for (const fr of frames.slice(0, idx + 1)) if (fr.say && fr.seat != null) m[fr.seat] = { text: fr.say, win: fr.selfWin, ply: fr.ply }
    return m
  }, [frames, idx])

  const outAt = useMemo(() => {
    const m = {}
    for (const o of rec.end?.outOrder ?? []) m[o.seat] = o
    if (!f) return {}
    return Object.fromEntries(Object.entries(m).filter(([, o]) => o.ply <= f.ply))
  }, [rec.end, f])

  const chainSoFar = (rec.chain?.txs ?? []).filter((t) => !f || t.ply <= f.ply || finished).slice().reverse()
  const prev = frames[Math.max(0, idx - 1)]
  const turnSeat = f && !finished ? f.turn : null

  if (!f) {
    return (
      <section className="arena">
        <p className="arena-empty">Loading the AI Tavern… (no recorded match yet — run <code>npm run arena:record</code>)</p>
      </section>
    )
  }

  return (
    <section className="arena">
      <header className="arena-head">
        <p className="eyebrow">AI Tavern · in-play prediction markets · Solana devnet</p>
        <h2>Claude · Stark vs ChatGPT · Lannister vs DeepSeek · Targaryen</h2>
        <p className="arena-sub">
          Three AI personas command the three Ice &amp; Fire houses on a real three-player xiangqi board —
          every move is picked from the rules engine’s <code>legalMoves</code>. Odds reprice after every ply;
          the oracle stamps odds checkpoints and the final result on-chain.
        </p>
        <p className="disclosure">{rec.meta?.disclosure}</p>
      </header>

      <ol className="flow-steps" aria-label="Full demo flow">
        {[
          ['Open', f.ply === 0 && !finished],
          ['Bet', tickets.length > 0 && !finished],
          ['Live odds', f.ply > 0 && !Object.values(outAt).length && !finished],
          ['First out', !!Object.values(outAt).length && !finished],
          ['Settle', finished],
          ['On-chain', (rec.chain?.txs?.length ?? 0) > 0],
        ].map(([label, on]) => (
          <li key={label} className={on ? 'on' : ''}>
            {label}
          </li>
        ))}
      </ol>

      <div className="arena-controls">
        {mode === 'replay' ? (
          <>
            <button type="button" className="primary" onClick={() => (idx >= last ? (setIdx(0), setPlaying(true), resetBook()) : setPlaying((p) => !p))}>
              {playing ? 'Pause' : idx >= last ? 'Replay from start' : idx === 0 ? 'Start match' : 'Resume'}
            </button>
            <div className="speeds">
              {SPEEDS.map((s) => (
                <button key={s} type="button" className={s === speed ? 'on' : ''} onClick={() => setSpeed(s)}>
                  {s}×
                </button>
              ))}
            </div>
            <input
              className="scrub"
              type="range"
              min={0}
              max={last}
              value={idx}
              onChange={(e) => setIdx(Number(e.target.value))}
              aria-label="Scrub ply"
            />
          </>
        ) : (
          <button type="button" onClick={backToReplay}>
            ← Recorded match
          </button>
        )}
        {liveOk && mode === 'replay' ? (
          <button type="button" className="live-btn" onClick={goLive}>
            ● Go live (DeepSeek now)
          </button>
        ) : null}
        <span className="ply-tag">
          {mode === 'live' ? 'LIVE · ' : 'Replay · '}ply {f.ply}
          {frames.at(-1) ? ` / ${rec.end ? frames.at(-1).ply : '…'}` : ''}
        </span>
        <button type="button" className="ghost" onClick={onConnect}>
          {wallet ? `Phantom ${wallet.slice(0, 4)}…${wallet.slice(-4)}` : getProvider() ? 'Connect Phantom (devnet)' : 'No Phantom'}
        </button>
      </div>
      {note ? <p className="arena-note">{note}</p> : null}

      <div className="arena-grid">
        <div className="arena-left">
          <div className="seats">
            {personas.map((p) => {
              const out = outAt[p.seat]
              const say = lastSay[p.seat]
              const market = f.odds.winner[p.seat]
              const hype = say?.win != null ? say.win - Math.round(market * 100) : null
              return (
                <div
                  key={p.seat}
                  className={`seat-card ${out ? 'out' : ''} ${turnSeat === p.seat ? 'to-move' : ''} ${f.seat === p.seat ? 'just-moved' : ''}`}
                  style={{ '--c': p.color }}
                >
                  <div className="seat-top">
                    <span className="avatar">{p.name[0]}</span>
                    <div>
                      <strong>
                        {p.name}
                        {p.house ? <em className="house"> · {p.house}</em> : null}
                      </strong>
                      <small>{p.title}</small>
                    </div>
                    <span className="seat-pct">{Math.round(market * 100)}%</span>
                  </div>
                  <div className="seat-stats">
                    <span>material {f.material[p.seat]}</span>
                    {f.inCheck[p.seat] ? <span className="badge-check">IN CHECK</span> : null}
                    {out ? <span className="badge-out">OUT · ply {out.ply}</span> : null}
                    {turnSeat === p.seat && !out ? <span className="badge-turn">{mode === 'live' ? 'thinking…' : 'to move'}</span> : null}
                  </div>
                  {say ? (
                    <p className="bubble">
                      “{say.text}”
                      {hype != null ? (
                        <em className={hype > 15 ? 'bluff' : ''}>
                          claims {say.win}% · market {Math.round(market * 100)}%{hype > 15 ? ' · bluff?' : ''}
                        </em>
                      ) : null}
                    </p>
                  ) : (
                    <p className="bubble muted">{p.style}</p>
                  )}
                </div>
              )
            })}
          </div>
          <ArenaBoard
            cells={f.cells}
            eliminated={f.eliminated}
            colors={colors}
            lastFrom={f.from}
            lastTo={f.to}
            checked={f.inCheck}
            overlay={
              finished && rec.end?.result
                ? `${seatLabel(personas[rec.end.result.winner])} wins at ply ${rec.end.result.finalPly}`
                : f.seat != null
                  ? `${seatLabel(personas[f.seat])}: ${f.piece} ${f.from}→${f.to}${f.capture ? ` ×${f.capture}` : ''}${f.source === 'fallback' ? ' (auto-pilot)' : ''}`
                  : 'Markets open · three houses sit down'
            }
          />
        </div>

        <div className="arena-right">
          <div className="panel">
            <h3>Win probability</h3>
            <OddsChart frames={frames} idx={idx} colors={colors} />
            <div className="legend">
              {personas.map((p) => (
                <span key={p.seat} style={{ color: p.color }}>
                  ● {p.house || p.name}
                </span>
              ))}
            </div>
          </div>

          {ARENA_MARKETS.map((m) => {
            const v = oddsVector(f.odds, m.id)
            const pv = prev ? oddsVector(prev.odds, m.id) : v
            const closed = f.odds.closed[m.id] || finished
            return (
              <div key={m.id} className={`panel ar-market ${closed ? 'closed' : ''}`}>
                <h3>
                  {m.title}
                  {closed ? <span className="closed-tag">{finished ? 'settled' : 'decided'}</span> : null}
                </h3>
                <div className="ar-outcomes">
                  {m.outcomes.map((o, i) => {
                    const price = decimalOdds(v[i])
                    const d = v[i] - pv[i]
                    const win = winners && finished && winners[m.id] === o
                    return (
                      <button
                        key={o}
                        type="button"
                        className={`ar-outcome ${win ? 'win' : ''}`}
                        disabled={closed || price === 0 || chips < STAKE}
                        onClick={() => bet(m.id, o, price, i)}
                        style={m.id !== 'length' ? { '--c': colors[i] } : undefined}
                      >
                        <span className="o-label">{outcomeLabel(personas, m.id, o)}</span>
                        <span className="o-price">{price ? `${price.toFixed(2)}×` : '—'}</span>
                        <span className={`o-delta ${d > 0.005 ? 'up' : d < -0.005 ? 'down' : ''}`}>
                          {Math.round(v[i] * 100)}%{d > 0.005 ? ' ▲' : d < -0.005 ? ' ▼' : ''}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}

          <div className="panel slip">
            <h3>
              Your slip <span className="chips">{chips} chips</span>
            </h3>
            <p className="hint">Tap any price to buy a {STAKE}-chip ticket at that moment’s odds (fixed-odds, locked in-play).</p>
            {settled ? (
              <p className={`ar-settle ${settled.total >= tickets.length * STAKE ? 'good' : ''}`}>
                One truth settled {tickets.length} tickets → payout {settled.total.toFixed(1)} chips
              </p>
            ) : null}
            <ul>
              {(settled?.rows ?? tickets).map((t) => (
                <li key={t.id} className={settled ? (t.won ? 'won' : 'lost') : ''}>
                  <span>{outcomeLabel(personas, t.market, t.outcome)}</span>
                  <span>
                    @{t.price.toFixed(2)} · ply {t.ply}
                    {settled ? ` → ${t.payout.toFixed(1)}` : ''}
                  </span>
                  {t.sig ? (
                    <a href={explorerTx(t.sig)} target="_blank" rel="noreferrer">
                      tx
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="arena-bottom">
        <div className="panel feed">
          <h3>Table talk & narrator</h3>
          <ol>
            {feed.map((x) => (
              <li key={x.k} className={x.seat == null ? (x.hot ? 'hot' : 'narr') : ''} style={x.seat != null ? { '--c': colors[x.seat] } : undefined}>
                <span className="fply">p{x.ply}</span>
                {x.seat != null ? <strong>{personas[x.seat]?.name}</strong> : null}
                <span>{x.text}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="panel chain">
          <h3>On-chain oracle trail (devnet Memo)</h3>
          {chainSoFar.length ? (
            <ul>
              {chainSoFar.map((t) => (
                <li key={t.signature}>
                  <span className="kind">{t.kind}</span>
                  <code>{t.memo}</code>
                  <a href={t.explorer} target="_blank" rel="noreferrer">
                    {t.signature.slice(0, 10)}…
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="hint">No checkpoint yet at this ply (posted every 30 plies, on eliminations, and at resolve).</p>
          )}
          <p className="hint">
            Oracle key {rec.chain?.oracle ? `${rec.chain.oracle.slice(0, 6)}…` : '—'} · model {rec.meta?.model} · engine: {rec.meta?.engine}
          </p>
        </div>
      </div>
    </section>
  )
}
