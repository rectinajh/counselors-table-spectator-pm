#!/usr/bin/env node
/**
 * Oracle proxy — validate endgame JSON and emit resolve params.
 * Secrets stay server-side (SOLANA_PRIVATE_KEY). Browser only posts endgame.
 */
import http from 'node:http'
import { createHash, createHmac, randomUUID } from 'node:crypto'
import { readFileSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { HOUSES, validateAndMap } from './endgame.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')

function loadEnv() {
  const p = resolve(root, '.env')
  if (!existsSync(p)) return
  for (const line of readFileSync(p, 'utf8').split('\n')) {
    const t = line.trim()
    if (!t || t.startsWith('#')) continue
    const i = t.indexOf('=')
    if (i < 0) continue
    const k = t.slice(0, i).trim()
    let v = t.slice(i + 1).trim()
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1)
    }
    if (!(k in process.env)) process.env[k] = v
  }
}
loadEnv()

const HOST = process.env.HOST || '127.0.0.1'
const PORT = Number(process.env.ORACLE_PORT || 18101)

function json(res, status, body) {
  const raw = JSON.stringify(body)
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  })
  res.end(raw)
}

function readBody(req) {
  return new Promise((resolvePromise, reject) => {
    const chunks = []
    req.on('data', (c) => chunks.push(c))
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8')
      if (!raw) return resolvePromise({})
      try {
        resolvePromise(JSON.parse(raw))
      } catch {
        reject(new Error('invalid JSON'))
      }
    })
    req.on('error', reject)
  })
}

function signIntent(payload) {
  const secret =
    process.env.SOLANA_PRIVATE_KEY ||
    process.env.ORACLE_HMAC_SECRET ||
    'dev-oracle-unsigned'
  const body = JSON.stringify(payload)
  const digest = createHash('sha256').update(body).digest('hex')
  const sig = createHmac('sha256', secret).update(body).digest('hex')
  return {
    digest,
    sig,
    signed: Boolean(process.env.SOLANA_PRIVATE_KEY || process.env.ORACLE_HMAC_SECRET),
  }
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    return json(res, 204, {})
  }

  const url = new URL(req.url || '/', `http://${HOST}:${PORT}`)

  if (req.method === 'GET' && url.pathname === '/healthz') {
    return json(res, 200, { ok: true, service: 'spectator-oracle' })
  }

  if (req.method === 'GET' && url.pathname === '/markets') {
    return json(res, 200, {
      houses: HOUSES,
      markets: [
        { id: 'first', outcomes: ['first_0', 'first_1', 'first_2'] },
        {
          id: 'kill',
          outcomes: ['kill_0_1', 'kill_0_2', 'kill_1_0', 'kill_1_2', 'kill_2_0', 'kill_2_1'],
        },
        { id: 'ply', outcomes: ['ply_le_30', 'ply_31_60', 'ply_gt_60'] },
      ],
    })
  }

  if (req.method === 'POST' && url.pathname === '/validate') {
    try {
      const body = await readBody(req)
      const result = validateAndMap(body.endgame || body)
      if (!result.ok) return json(res, 400, result)
      return json(res, 200, result)
    } catch (e) {
      return json(res, 400, { ok: false, error: String(e.message || e) })
    }
  }

  if (req.method === 'POST' && url.pathname === '/resolve-intent') {
    try {
      const body = await readBody(req)
      const result = validateAndMap(body.endgame || body)
      if (!result.ok) return json(res, 400, result)
      const intent = {
        intentId: randomUUID(),
        kind: 'spectator_resolve',
        ts: Date.now(),
        roomId: result.endgame.roomId,
        winners: result.winners,
        endgame: result.endgame,
        markets: ['first', 'kill', 'ply'],
      }
      const signed = signIntent(intent)
      return json(res, 200, {
        ok: true,
        intent,
        digest: signed.digest,
        signature: signed.sig,
        signed: signed.signed,
        resolveParams: {
          firstOutcome: result.winners.firstEliminated,
          killOutcome: result.winners.kill,
          plyOutcome: result.winners.plyBucket,
          voidFirst: result.winners.firstEliminated == null,
          voidKill: result.winners.kill == null,
        },
      })
    } catch (e) {
      return json(res, 400, { ok: false, error: String(e.message || e) })
    }
  }

  json(res, 404, { ok: false, error: 'not found' })
})

server.listen(PORT, HOST, () => {
  console.log(`[oracle-proxy] http://${HOST}:${PORT}`)
})
