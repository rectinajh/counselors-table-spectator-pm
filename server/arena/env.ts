import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { resolve } from 'node:path'

export function loadDotEnv(root: string) {
  const p = resolve(root, '.env')
  if (!existsSync(p)) return
  for (const line of readFileSync(p, 'utf8').split('\n')) {
    const t = line.trim()
    if (!t || t.startsWith('#')) continue
    const i = t.indexOf('=')
    if (i < 0) continue
    const k = t.slice(0, i).trim()
    let v = t.slice(i + 1).trim()
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1)
    if (!(k in process.env) && v) process.env[k] = v
  }
}

/** RPC from env, else the local Solana CLI config, else public devnet. */
export function solanaRpc(): string {
  if (process.env.SOLANA_RPC_URL) return process.env.SOLANA_RPC_URL
  const cfg = resolve(homedir(), '.config/solana/cli/config.yml')
  if (existsSync(cfg)) {
    const m = readFileSync(cfg, 'utf8').match(/^json_rpc_url:\s*"?([^"\n]+)"?/m)
    if (m && m[1].includes('devnet')) return m[1].trim()
  }
  return 'https://api.devnet.solana.com'
}

export function redactRpc(url: string): string {
  return url.replace(/api-key=[^&]+/i, 'api-key=REDACTED')
}
