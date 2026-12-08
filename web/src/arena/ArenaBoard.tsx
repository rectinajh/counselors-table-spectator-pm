import { useMemo } from 'react'
import { sanrenPieceLabel, type Piece } from '../../../shared/rules/index'
import { OPT_CIRCLE_VB, OPT_CIRCLE_XY, OPT_PIECE_R } from './optCircleDisplay'
import { BoardFace } from './BoardFace'

const FACE = 'Georgia, "Times New Roman", "Noto Serif", serif'
const R = OPT_PIECE_R * 1.08

type Props = {
  cells: [number, number, number][]
  eliminated: boolean[]
  colors: string[]
  lastFrom?: number | null
  lastTo?: number | null
  checked?: boolean[]
  overlay?: string | null
}

export function ArenaBoard({ cells, eliminated, colors, lastFrom = null, lastTo = null, checked = [], overlay = null }: Props) {
  const thick = Math.max(6.5, R * 0.28)
  const pieces = useMemo(() => cells.map(([node, piece, seat]) => ({ node, piece, seat })), [cells])

  return (
    <div className="arena-board" role="img" aria-label="Three-player xiangqi board, AI vs AI vs AI">
      {overlay ? <div className="board-chip">{overlay}</div> : null}
      <svg viewBox={OPT_CIRCLE_VB.join(' ')}>
        <defs>
          <filter id="arShadow" x="-50%" y="-40%" width="200%" height="200%">
            <feDropShadow dx="1.2" dy="2.4" stdDeviation="1.4" floodColor="#1a1008" floodOpacity="0.35" />
          </filter>
          <radialGradient id="arWood" cx="34%" cy="28%" r="74%">
            <stop offset="0%" stopColor="#fffdf6" />
            <stop offset="30%" stopColor="#f7ebcf" />
            <stop offset="70%" stopColor="#e4c898" />
            <stop offset="100%" stopColor="#c9a66e" />
          </radialGradient>
          <linearGradient id="arSide" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#b89562" />
            <stop offset="100%" stopColor="#4a3018" />
          </linearGradient>
        </defs>
        <BoardFace />
        {lastFrom != null && OPT_CIRCLE_XY[lastFrom] ? (
          <circle cx={OPT_CIRCLE_XY[lastFrom][0]} cy={OPT_CIRCLE_XY[lastFrom][1]} r={R * 0.55} fill="rgba(90,120,160,0.3)" />
        ) : null}
        {pieces.map((p) => {
          const [x, y] = OPT_CIRCLE_XY[p.node] || [0, 0]
          const ink = colors[p.seat] || '#222'
          const isKingInCheck = p.piece === 1 && checked[p.seat]
          return (
            <g key={p.node} transform={`translate(${x} ${y})`} className={`ar-piece ${p.node === lastTo ? 'moved' : ''}`}>
              {isKingInCheck ? <circle r={R + 12} fill="none" stroke="#e0322d" strokeWidth={5} className="check-ring" /> : null}
              {p.node === lastTo ? <circle r={R + 7} fill="none" stroke={ink} strokeWidth={4} /> : null}
              <g filter="url(#arShadow)">
                <circle cy={thick} r={R} fill="url(#arSide)" />
              </g>
              <circle r={R} fill="url(#arWood)" />
              <circle r={R - 3} fill="none" stroke={ink} strokeWidth={3.2} opacity={eliminated[p.seat] ? 0.3 : 0.95} />
              <text
                textAnchor="middle"
                dominantBaseline="central"
                y={0.6}
                fill={ink}
                fontSize={R * 1.1}
                fontWeight={700}
                fontFamily={FACE}
              >
                {sanrenPieceLabel(p.piece as Piece, p.seat)}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
