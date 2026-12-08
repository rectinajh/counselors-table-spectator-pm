/**
 * Build a Douyin-style「骗子酒馆」chronicle from a recorded match.
 *   npm run arena:script [-- path/to/match.json]
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { PERSONAS } from '../shared/arena/personas'
import { lengthBucket, winningOutcomes } from '../shared/arena/odds'

const path = resolve(process.argv[2] || 'docs/arena-match.json')
const rec = JSON.parse(readFileSync(path, 'utf8'))
const personas = (rec.meta?.personas?.length ? rec.meta.personas : PERSONAS) as {
  seat: number
  name: string
  house?: string
  title?: string
  style?: string
}[]
const label = (s: number) => {
  const p = personas[s]
  return p?.house ? `${p.name}（${p.house}）` : p?.name ?? `seat${s}`
}
const short = (s: number) => personas[s]?.house || personas[s]?.name || `s${s}`

const frames = rec.frames as any[]
const end = rec.end
const outOrder = end?.outOrder ?? []
const result = end?.result
const llm = frames.filter((f) => f.source === 'llm').length
const fallback = frames.filter((f) => f.source === 'fallback').length

type Beat = { ply: number; kind: string; text: string; say?: string; seat?: number }
const beats: Beat[] = []

beats.push({
  ply: 0,
  kind: 'open',
  text: `三家 AI 入座：${label(0)}、${label(1)}、${label(2)}。围观盘开盘——谁赢、谁先出局、打多少步，赔率每一步重算。`,
})

for (const f of frames) {
  if (f.ply === 0) continue
  if (f.say) {
    beats.push({ ply: f.ply, kind: 'talk', seat: f.seat, say: f.say, text: `${label(f.seat)}：${f.piece} ${f.from}→${f.to}${f.capture ? ` 吃${f.capture}` : ''}` })
  }
  for (const e of f.events || []) {
    if (/ELIMINATED/.test(e)) {
      const who = outOrder.find((o: any) => o.ply === f.ply)
      beats.push({
        ply: f.ply,
        kind: 'elim',
        seat: who?.seat,
        text: who
          ? who.by != null
            ? `[SYSTEM] ${label(who.seat)} 被 ${label(who.by)} 斩将出局（ply ${f.ply}）。`
            : `[SYSTEM] ${label(who.seat)} 无子可动，困毙出局（ply ${f.ply}）。`
          : e,
      })
    }
  }
}

if (result) {
  beats.push({
    ply: result.finalPly,
    kind: 'end',
    text: `[WINNER] ${label(result.winner)} · 先出局 ${label(result.firstOut)} · 共 ${result.finalPly} 步 · 长度桶 ${lengthBucket(result.finalPly)}`,
  })
} else {
  beats.push({ ply: frames.at(-1)?.ply ?? 0, kind: 'end', text: `[SYSTEM] 对局 void（未分出胜负）` })
}

// Pick highlight quotes around key moments
const firstElimPly = outOrder[0]?.ply ?? null
const midQuotes = (seat: number, around: number | null, n = 2) =>
  frames
    .filter((f) => f.seat === seat && f.say && (around == null || Math.abs(f.ply - around) <= 25))
    .slice(-n)
    .map((f) => `  - p${f.ply} 「${f.say}」`)
    .join('\n')

const deathOrder = outOrder.map((o: any, i: number) => `${i + 1}. ${label(o.seat)}（ply ${o.ply}${o.by != null ? `，被 ${short(o.by)} 斩` : '，困毙'}）`).join('\n')
const winnerLine = result ? label(result.winner) : '（无）'
const winners = result ? winningOutcomes(result) : null

const acts: string[] = []
acts.push(`### 开局\n三家入座，围观盘同步开张。开盘赔率约 33/33/33。`)

const act1End = firstElimPly ?? Math.floor((result?.finalPly ?? frames.length) / 2)
const earlyTalk = frames.filter((f) => f.say && f.ply > 0 && f.ply <= Math.min(40, act1End)).slice(0, 6)
acts.push(
  `### 第 1 幕 · 三足鼎立（ply 1–${Math.min(40, act1End)}）\n` +
    earlyTalk.map((f) => `- **${short(f.seat)}** p${f.ply}：${f.piece} ${f.from}→${f.to}${f.capture ? ` 吃${f.capture}` : ''} ——「${f.say}」`).join('\n') ||
    '- （开局较静）',
)

if (firstElimPly != null) {
  const before = frames.filter((f) => f.ply >= firstElimPly - 12 && f.ply < firstElimPly && f.say)
  const elim = outOrder[0]
  acts.push(
    `### 第 2 幕 · 第一个出局（ply ~${firstElimPly}）\n` +
      before.map((f) => `- **${short(f.seat)}** p${f.ply}：「${f.say}」`).join('\n') +
      `\n- **旁白**：${label(elim.seat)} ${elim.by != null ? `被 ${label(elim.by)} 斩将` : '无子可走，困毙'}——**第一个出局**。\n` +
      `- 盘口「谁先出局」锁死；胜率图上出现红线。`,
  )
}

if (outOrder.length >= 2 && result) {
  const duelStart = outOrder[0].ply
  const last = outOrder[1]
  const duelTalk = frames.filter((f) => f.say && f.ply > duelStart && f.ply <= last.ply).filter((_, i, a) => i < 3 || i >= a.length - 3)
  acts.push(
    `### 第 3 幕 · 双雄对决（ply ${duelStart + 1}–${last.ply}）\n` +
      duelTalk.map((f) => `- **${short(f.seat)}** p${f.ply}：「${f.say}」`).join('\n') +
      `\n- **旁白**：${label(last.seat)} ${last.by != null ? `被 ${label(last.by)} 收割` : '困毙'}。\n` +
      `- **[WINNER] ${label(result.winner)}**`,
  )
} else if (result) {
  acts.push(`### 终局\n只剩一家，${label(result.winner)} 称王。`)
}

const bluffMoments = frames
  .filter((f) => f.say && f.selfWin != null && f.odds?.winner)
  .map((f) => ({ ...f, hype: f.selfWin - Math.round(f.odds.winner[f.seat] * 100) }))
  .filter((f) => f.hype >= 18)
  .sort((a, b) => b.hype - a.hype)
  .slice(0, 5)

const hot = [
  `死亡顺序：${outOrder.map((o: any) => short(o.seat)).join(' → ') || '（未分）'} → 赢家 ${result ? short(result.winner) : '—'}`,
  `${short(0)}：把算力算规矩；${short(1)}：把算力算期望；${short(2)}：把算力算「等一下让我再想想」`,
  result ? `围观盘一真理：赢家 ${winners?.winner} · 先出局 ${winners?.first} · 长度 ${winners?.length}` : '本局 void',
  bluffMoments[0]
    ? `最大吹牛：${short(bluffMoments[0].seat)} p${bluffMoments[0].ply} 自称 ${bluffMoments[0].selfWin}%（市场仅 ${Math.round(bluffMoments[0].odds.winner[bluffMoments[0].seat] * 100)}%）`
    : '本局吹牛不多，都挺老实',
  `${llm} 步 DeepSeek 人设自选 / ${fallback} 步 auto-pilot · 全着可审计`,
]

const md = `# AI 酒馆剧本 · 三国象棋（冰与火皮肤）

> 结构对标抖音《四大 AI 骗子酒馆》——人设上桌、智斗台词、出局顺序、赢家、热评一句总结。  
> 本剧本**完全由真实对局生成**：每一步 ∈ \`legalMoves\`，赔率可 \`npm run arena:audit\` 重算。

## 基本信息

| 项 | 值 |
|----|----|
| Match ID | \`${rec.meta?.id}\` |
| 模型 | ${rec.meta?.model}（三人设共用同一 DeepSeek） |
| 步数 | ${result?.finalPly ?? frames.at(-1)?.ply}（LLM ${llm} / fallback ${fallback}） |
| 链上 oracle | ${(rec.chain?.txs || []).length} 笔 Memo（open / odds / resolve） |
| 录制时间 | ${rec.meta?.startedAt} |

## 设定

三大 AI 被拉上**三人象棋圆桌**，各领一座冰与火家族：

| 座位 | AI 人设 | 家族 | 人设标签 |
|------|---------|------|----------|
| 0 | Claude | **Stark** | 讲荣誉、爱防守、阴阳怪气讲公平 |
| 1 | ChatGPT | **Lannister** | 满口 EV 与百分比，兰尼斯特有债必还 |
| 2 | DeepSeek | **Targaryen** | 「等一下让我再想想…」结尾 Fire and Blood |

赌注不是子弹，是**围观盘仓位**：谁赢 / 谁先出局 / 对局长度。弃牌（出局）不翻左轮——直接从赔率图上变成 0%，仓位结算进「一真理」。

## 旁白 / 剧情

${acts.join('\n\n')}

## 关键台词摘录

### Stark / Claude
${midQuotes(0, firstElimPly) || '  - （本局台词较少）'}

### Lannister / ChatGPT
${midQuotes(1, firstElimPly) || '  - （本局台词较少）'}

### Targaryen / DeepSeek
${midQuotes(2, firstElimPly) || '  - （本局台词较少）'}

## 出局与赢家

\`\`\`
${deathOrder || '（无出局记录）'}
赢家：${winnerLine}
\`\`\`

## 热评里的总结（点赞向）

${hot.map((h) => `- ${h}`).join('\n')}

## 一句话

这是一局**可审计的「AI 骗子酒馆」风格三人象棋**——诈唬（自报胜率 vs 市场）、算账（Lannister 的 EV）、磨洋工式思维链（Targaryen 的 Wait—）缠在一起，最后赢家是 **${result ? short(result.winner) : '—'}**，围观盘用同一终局一次结算三张票。

## 完整流程（演示清单）

1. **开盘** — 三家人设入座，Winner / First-out / Length 盘口亮起  
2. **围观下注** — 任意赔率点选，锁定当时价格（可选 Phantom 上链）  
3. **开打** — 每步台词 + 赔率重算 + 胜率曲线  
4. **首杀** — 红线落下，「先出局」盘口关闭，oracle 打 odds_elim Memo  
5. **双雄** — 剩两家继续磨  
6. **一真理结算** — 三张票一起兑付；resolve Memo 上链  
7. **审计** — \`npm run arena:audit\` 重放全着 + 重算全部价格

---
*生成自 \`${path}\` · ${new Date().toISOString()}*
`

writeFileSync(resolve('docs/SCRIPT.zh.md'), md)
writeFileSync(resolve('docs/internal/SCRIPT.zh.md'), md)
console.log(`wrote docs/SCRIPT.zh.md (${result ? short(result.winner) : 'void'} @ ply ${result?.finalPly ?? '?'})`)
