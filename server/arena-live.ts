/**
 * Live AI Tavern over SSE.
 *   GET  /arena/healthz
 *   GET  /arena/stream   → catch-up + live events (meta / frame / chain / end); starts a match if idle
 *   POST /arena/start    → start a fresh match if none is running
 *   GET  /arena/latest   → last finished MatchRecord
 * Env: ARENA_PORT (18102), ARENA_MEMO=1 to post devnet memos, ARENA_MAX_PLY.
 */
import { createServer, type ServerResponse } from 'node:http'
import { writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadDotEnv } from './arena/env'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
loadDotEnv(root)
const { runSession } = await import('./arena/session')
type SessionEvent = import('./arena/session').SessionEvent
type MatchRecord = import('./arena/session').MatchRecord

const PORT = Number(process.env.ARENA_PORT || 18102)
const HOST = process.env.HOST || '127.0.0.1'

let backlog: SessionEvent[] = []
let running = false
let latest: MatchRecord | null = null
const clients = new Set<ServerResponse>()

function send(res: ServerResponse, e: SessionEvent) {
  res.write(`event: ${e.type}\ndata: ${JSON.stringify(e.data)}\n\n`)
}

function start() {
  if (running) return false
  running = true
  backlog = []
  runSession({
    memo: process.env.ARENA_MEMO === '1',
    maxPly: Number(process.env.ARENA_MAX_PLY || 360),
    onEvent: (e) => {
      backlog.push(e)
      for (const c of clients) send(c, e)
    },
  })
    .then((rec) => {
      latest = rec
      writeFileSync(resolve(root, 'docs/arena-live-last.json'), JSON.stringify(rec) + '\n')
    })
    .catch((err) => console.error('[arena-live] match failed', err))
    .finally(() => {
      running = false
    })
  return true
}

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

createServer((req, res) => {
  const url = new URL(req.url || '/', 'http://x')
  if (req.method === 'OPTIONS') return res.writeHead(204, cors).end()
  if (url.pathname === '/arena/healthz') {
    res.writeHead(200, { ...cors, 'Content-Type': 'application/json' })
    return res.end(JSON.stringify({ ok: true, running, deepseek: !!process.env.DEEPSEEK_API_KEY }))
  }
  if (url.pathname === '/arena/start' && req.method === 'POST') {
    const started = start()
    res.writeHead(started ? 202 : 409, { ...cors, 'Content-Type': 'application/json' })
    return res.end(JSON.stringify({ started, running }))
  }
  if (url.pathname === '/arena/latest') {
    res.writeHead(latest ? 200 : 404, { ...cors, 'Content-Type': 'application/json' })
    return res.end(JSON.stringify(latest))
  }
  if (url.pathname === '/arena/stream') {
    res.writeHead(200, { ...cors, 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' })
    if (!running && (!backlog.length || backlog.at(-1)?.type === 'end') && url.searchParams.get('fresh') === '1') start()
    else if (!running && !backlog.length) start()
    for (const e of backlog) send(res, e)
    clients.add(res)
    const ping = setInterval(() => res.write(': ping\n\n'), 15000)
    req.on('close', () => {
      clearInterval(ping)
      clients.delete(res)
    })
    return
  }
  res.writeHead(404, cors).end()
}).listen(PORT, HOST, () => console.log(`[arena-live] http://${HOST}:${PORT}/arena/stream`))
