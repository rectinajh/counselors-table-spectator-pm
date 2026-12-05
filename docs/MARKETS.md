# Markets

Three markets settle from **one** endgame payload. House indices: `0 = Stark`, `1 = Lannister`, `2 = Targaryen`.

## Endgame payload

```ts
{
  roomId: string
  eliminated: [boolean, boolean, boolean]
  firstEliminated: 0 | 1 | 2 | null
  kill?: { killer: 0 | 1 | 2, victim: 0 | 1 | 2 }
  ply: number
  winner: 0 | 1 | 2 | null
}
```

## 1. First eliminated

| Outcome id | Label |
|------------|-------|
| `first_0` | Stark first out |
| `first_1` | Lannister first out |
| `first_2` | Targaryen first out |

Winner = `firstEliminated`. If null (no elim yet / aborted), market **voids**.

## 2. Who kills whom

Demo candidate set (fixed for hackathon UX):

| Outcome id | Label |
|------------|-------|
| `kill_0_1` | Stark eliminates Lannister |
| `kill_0_2` | Stark eliminates Targaryen |
| `kill_1_0` | Lannister eliminates Stark |
| `kill_1_2` | Lannister eliminates Targaryen |
| `kill_2_0` | Targaryen eliminates Stark |
| `kill_2_1` | Targaryen eliminates Lannister |

Winner = `kill_${killer}_${victim}` when `kill` present and `killer !== victim`. Else void.

## 3. Ply buckets

| Outcome id | Label | Rule |
|------------|-------|------|
| `ply_le_30` | ≤ 30 plies | `ply <= 30` |
| `ply_31_60` | 31–60 plies | `31 <= ply <= 60` |
| `ply_gt_60` | > 60 plies | `ply > 60` |

## Resolve mapping (oracle)

Given a valid payload, oracle returns:

```json
{
  "firstEliminated": "first_1",
  "kill": "kill_2_1",
  "plyBucket": "ply_31_60"
}
```

All three markets resolve together from the same signature intent.
