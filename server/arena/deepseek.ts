export type ChatMsg = { role: 'system' | 'user' | 'assistant'; content: string }

export type DeepSeekReply = { pick: number; say: string; win: number | null }

const BASE = (process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com').replace(/\/$/, '')
const MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-chat'
const TIMEOUT_MS = Number(process.env.DEEPSEEK_TIMEOUT_MS || 12000)

export function deepseekEnabled(): boolean {
  return !!process.env.DEEPSEEK_API_KEY
}

export function deepseekModel(): string {
  return MODEL
}

export function parseReply(content: string): DeepSeekReply | null {
  const i = content.indexOf('{')
  const j = content.lastIndexOf('}')
  if (i < 0 || j <= i) return null
  try {
    const o = JSON.parse(content.slice(i, j + 1))
    const pick = Number(o.pick)
    if (!Number.isInteger(pick)) return null
    const say = String(o.say ?? '').replace(/\s+/g, ' ').trim().slice(0, 140)
    const w = Number(o.win)
    return { pick, say, win: Number.isFinite(w) ? Math.max(0, Math.min(100, Math.round(w))) : null }
  } catch {
    return null
  }
}

export async function askDeepSeek(messages: ChatMsg[]): Promise<{ reply: DeepSeekReply | null; model: string; error?: string }> {
  const key = process.env.DEEPSEEK_API_KEY
  if (!key) return { reply: null, model: MODEL, error: 'NO_KEY' }
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(`${BASE}/chat/completions`, {
      method: 'POST',
      signal: ctl.signal,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: MODEL,
        messages,
        max_tokens: 120,
        temperature: 0.95,
        response_format: { type: 'json_object' },
        thinking: { type: 'disabled' },
      }),
    })
    if (!res.ok) return { reply: null, model: MODEL, error: `HTTP_${res.status}` }
    const j: any = await res.json()
    const content = j?.choices?.[0]?.message?.content ?? ''
    return { reply: parseReply(content), model: j?.model || MODEL, error: undefined }
  } catch (e: any) {
    return { reply: null, model: MODEL, error: e?.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK' }
  } finally {
    clearTimeout(timer)
  }
}
