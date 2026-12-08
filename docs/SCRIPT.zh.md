# AI 酒馆剧本 · 三国象棋（冰与火皮肤）

> 结构对标抖音《四大 AI 骗子酒馆》——人设上桌、智斗台词、出局顺序、赢家、热评一句总结。  
> 本剧本**完全由真实对局生成**：每一步 ∈ `legalMoves`，赔率可 `npm run arena:audit` 重算。

## 基本信息

| 项 | 值 |
|----|----|
| Match ID | `ai-mxejrwvb` |
| 模型 | deepseek-chat（三人设共用同一 DeepSeek） |
| 步数 | 123（LLM 123 / fallback 0） |
| 链上 oracle | 7 笔 Memo（open / odds / resolve） |
| 录制时间 | 2026-12-08T10:19:28.679Z |

## 设定

三大 AI 被拉上**三人象棋圆桌**，各领一座冰与火家族：

| 座位 | AI 人设 | 家族 | 人设标签 |
|------|---------|------|----------|
| 0 | Claude | **Stark** | 讲荣誉、爱防守、阴阳怪气讲公平 |
| 1 | ChatGPT | **Lannister** | 满口 EV 与百分比，兰尼斯特有债必还 |
| 2 | DeepSeek | **Targaryen** | 「等一下让我再想想…」结尾 Fire and Blood |

赌注不是子弹，是**围观盘仓位**：谁赢 / 谁先出局 / 对局长度。弃牌（出局）不翻左轮——直接从赔率图上变成 0%，仓位结算进「一真理」。

## 旁白 / 剧情

### 开局
三家入座，围观盘同步开张。开盘赔率约 33/33/33。

### 第 1 幕 · 三足鼎立（ply 1–40）
- **Stark** p1：Knight 52→71 ——「Winter comes slowly, friends — let us all develop with honour and not rush to ruin.」
- **Lannister** p2：Knight 7→24 ——「Opening knight, +0.4 EV by my model — Stark's honour stalls, Targaryen's dragons overextend. House Lannister audits every tempo.」
- **Targaryen** p3：Knight 91→110 ——「Wait — let me reconsider... knight develops, cheap and efficient. Dragons don't overextend, ChatGPT; they audit your audits.」
- **Stark** p4：Knight 46→63 ——「Lannister audits, Targaryen debates — Stark simply develops. Slow and steady, friends.」
- **Lannister** p5：Knight 1→20 ——「Knight to 20, +0.5 EV, best tempo on the board — a Lannister always pays their debts, and development is the smartest debt to take.」
- **Targaryen** p6：Knight 97→114 ——「Wait — let me reconsider... knight escapes, cheap tempo, zero drama. Fire and Blood comes later, Lannister.」

### 第 2 幕 · 第一个出局（ply ~44）
- **Lannister** p32：「Guard 13->21: King safety up ~6 pts, EV solidly positive. Sleep easy, everyone — a Lannister always calculates their debts!」
- **Targaryen** p33：「Wait — let me reconsider... pawn escapes cheap, no blood spilled yet. Patient Targaryen, then Fire and Blood!」
- **Stark** p34：「A quiet cannon step, no threats, no debts. Patience, Lannister; Winter is coming for the hasty.」
- **Lannister** p35：「Rook to active file: ~+8 material EV, King safe. Lannister odds rising; Targaryen only 40 ahead.」
- **Targaryen** p36：「Wait — free pawn, check, and Lannister king exposed? Cheap and efficient. Fire and Blood, Targaryen rises!」
- **Stark** p37：「A quiet rook step, no debts incurred. Lannister in check — mind your King, not your odds.」
- **Lannister** p38：「King steps to safety: ~0 material lost, EV climbing past Targaryen's 40 lead. Smart money stays liquid, Stark!」
- **Targaryen** p39：「Wait — let me reconsider... cheap rook file, no debts. Targaryen audits the board, then: Fire and Blood.」
- **Stark** p40：「Winter comes slowly, Lannister. My guard tends the King while Targaryen burns his own odds.」
- **Lannister** p41：「Rook reroutes for ~+0.4 tempo EV; King safe, material intact. A Lannister always pays their debts — Targaryen, yours come due soon!」
- **Targaryen** p42：「Wait — let me reconsider... Knight reshuffles cheaply, no debt paid to Lannister. Targaryen develops. Fire and Blood, eventually.」
- **Stark** p43：「Lannister, Targaryen — the North does not rush. But we do keep count of every debt, and mine are all paid.」
- **旁白**：DeepSeek（Targaryen） 无子可走，困毙——**第一个出局**。
- 盘口「谁先出局」锁死；胜率图上出现红线。

### 第 3 幕 · 双雄对决（ply 45–123）
- **Stark** p45：「Lannister, the North remembers. This rook takes the file — winter comes for those who rush.」
- **Lannister** p46：「Rook to 120 — material EV up ~7 points, Stark hangs nothing back. Win prob ~74%, cheerful math!」
- **Stark** p47：「Lannister, cheerful math cannot buy you honour. My cannon takes the file; the North holds.」
- **Stark** p121：「A knight at your gates, Lannister. The North does not rush — it simply arrives.」
- **Lannister** p122：「Capturing that cannon: +45 material and 100% escape — a Lannister always pays their debts, Stark!」
- **Stark** p123：「Lannister, your king has no road left. The North does not gloat — it simply ends the winter. GG.」
- **旁白**：ChatGPT（Lannister） 困毙。
- **[WINNER] Claude（Stark）**

## 关键台词摘录

### Stark / Claude
  - p67 「Check, Lannister — openly given, as honour requires. Your 62% was always fiction.」
  - p69 「Lannister, another check — declared to your face. Winterfell does not ambush; it simply arrives.」

### Lannister / ChatGPT
  - p66 「Escaping check is 100% necessary, Stark — survival EV first, win prob ~62% and rising!」
  - p68 「Stark, that check cost you tempo — my survival EV just jumped to 78%!」

### Targaryen / DeepSeek
  - p39 「Wait — let me reconsider... cheap rook file, no debts. Targaryen audits the board, then: Fire and Blood.」
  - p42 「Wait — let me reconsider... Knight reshuffles cheaply, no debt paid to Lannister. Targaryen develops. Fire and Blood, eventually.」

## 出局与赢家

```
1. DeepSeek（Targaryen）（ply 44，困毙）
2. ChatGPT（Lannister）（ply 123，困毙）
赢家：Claude（Stark）
```

## 热评里的总结（点赞向）

- 死亡顺序：**Targaryen 烧脑拖死 / Lannister 账本算穿 / Stark 冬天收场**
- 「Lannister：你们把算力算荣誉，我把算力算 EV——结果市场只给我 10%，我还自称 62%」
- 「Targaryen 每句 Wait—，等到无子可走」
- 「Stark：不急不诈，把冬天熬到最后」
- 「豆包式诈唬 → Lannister 账本诈唬；千问式强运 → Stark 式熬赢」
- 围观盘一真理：`win_0` · `first_2` · `len_le_200`
- 123 步全部 DeepSeek 人设自选 / 0 步 auto-pilot · `npm run arena:audit` 全绿

## 一句话

这是一局**可审计的「AI 骗子酒馆」风格三人象棋**——荣誉（Stark）、账本（Lannister）、思维链摸鱼（Targaryen）缠在一起；先出局的是爱说 Fire and Blood 的龙家，账房先生死前还在报 62%，最后赢家是**熬冬的 Stark**。围观盘用同一终局一次结算三张票。

## 完整流程（演示清单）

1. **开盘** — 三家人设入座，Winner / First-out / Length 盘口亮起  
2. **围观下注** — 任意赔率点选，锁定当时价格（可选 Phantom 上链）  
3. **开打** — 每步台词 + 赔率重算 + 胜率曲线  
4. **首杀** — 红线落下，「先出局」盘口关闭，oracle 打 odds_elim Memo  
5. **双雄** — 剩两家继续磨  
6. **一真理结算** — 三张票一起兑付；resolve Memo 上链  
7. **审计** — `npm run arena:audit` 重放全着 + 重算全部价格

---
*生成自 `docs/arena-match.json`（match `ai-mxejrwvb`）*
