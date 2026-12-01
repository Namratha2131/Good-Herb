/** Fine-line botanical illustrations in deep green, one per motif. */
export type BotanicalMotif = 'root' | 'leaf' | 'berry' | 'seed' | 'vine' | 'flower' | 'sprig'

const leafPath = (x: number, y: number, len: number, w: number, angle: number) => {
  const r = (angle * Math.PI) / 180
  const ex = x + Math.sin(r) * len
  const ey = y - Math.cos(r) * len
  const nx = Math.cos(r) * w
  const ny = Math.sin(r) * w
  const mx = (x + ex) / 2
  const my = (y + ey) / 2
  return `M${x},${y} Q${mx + nx},${my + ny} ${ex},${ey} Q${mx - nx},${my - ny} ${x},${y} M${x},${y} L${ex},${ey}`
}

export function Botanical({ motif, className = '', strokeWidth = 1.2 }: { motif: BotanicalMotif; className?: string; strokeWidth?: number }) {
  const s = { fill: 'none', stroke: '#183F32', strokeWidth, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return (
    <svg viewBox="0 0 200 240" className={className} aria-hidden="true">
      {motif === 'root' && (
        <g {...s}>
          <path d="M100 30 C100 60 100 80 100 100" />
          {[-38, -20, 0, 18, 36].map((a, i) => <path key={i} d={leafPath(100, 60 - i * 4, 44 - Math.abs(a) * 0.3, 11, a)} />)}
          <path d="M100 100 C96 130 88 150 70 205 M100 100 C104 135 112 160 128 212 M100 100 C100 140 98 170 100 220" />
          <path d="M84 150 C74 158 66 160 56 158 M112 150 C122 160 134 162 146 156 M92 180 C84 190 76 194 66 195 M108 185 C118 194 126 198 138 198" />
          <path d="M60 100 Q100 92 140 100" strokeDasharray="2 5" />
        </g>
      )}
      {motif === 'leaf' && (
        <g {...s}>
          <path d="M100 225 C100 170 102 120 108 30" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i}>
              <path d={leafPath(102 + i * 0.8, 200 - i * 30, 46 - i * 3, 12, -55)} />
              <path d={leafPath(102 + i * 0.8, 190 - i * 30, 46 - i * 3, 12, 55)} />
            </g>
          ))}
        </g>
      )}
      {motif === 'sprig' && (
        <g {...s}>
          <path d="M100 225 C98 180 100 120 100 40" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <path d={leafPath(100, 190 - i * 38, 40, 16, -48)} />
              <path d={leafPath(100, 190 - i * 38, 40, 16, 48)} />
            </g>
          ))}
          <path d="M100 40 C96 30 98 22 100 16 C102 22 104 30 100 40" />
          {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={100 + (i % 2 ? 5 : -5)} cy={30 - i * 3} r="2.2" />)}
        </g>
      )}
      {motif === 'berry' && (
        <g {...s}>
          <path d="M100 30 C110 60 120 80 140 100 M100 30 C90 70 80 100 60 120 M100 30 C100 80 102 120 104 150" />
          {[[140, 112], [60, 132], [104, 162], [124, 150], [80, 150]].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="16" />
              <path d={`M${x - 10},${y} Q${x},${y - 6} ${x + 10},${y}`} />
            </g>
          ))}
          <path d={leafPath(100, 40, 44, 14, -70)} />
          <path d={leafPath(100, 44, 44, 14, 70)} />
        </g>
      )}
      {motif === 'seed' && (
        <g {...s}>
          <path d="M100 225 C100 180 100 130 100 70" />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <path d={leafPath(100, 200 - i * 34, 34, 13, -60)} />
              <path d={leafPath(100, 192 - i * 34, 34, 13, 60)} />
            </g>
          ))}
          <path d="M100 70 C92 50 92 34 100 18 C108 34 108 50 100 70" />
          {Array.from({ length: 10 }, (_, i) => (
            <ellipse key={i} cx={56 + (i % 5) * 22} cy={226 - Math.floor(i / 5) * 12} rx="4.5" ry="3" />
          ))}
        </g>
      )}
      {motif === 'vine' && (
        <g {...s}>
          <path d="M40 220 C60 180 140 170 120 130 C100 90 50 100 70 60 C85 30 130 30 150 20" />
          {[[60, 186, -30], [118, 140, 40], [72, 82, -40], [138, 30, 50]].map(([x, y, a], i) => (
            <path key={i} d={`M${x},${y} c${a > 0 ? 18 : -18},-6 ${a > 0 ? 30 : -30},-22 ${a > 0 ? 18 : -18},-34 c-6,${a > 0 ? 10 : 10} ${a > 0 ? -16 : 16},10 ${a > 0 ? -18 : 18},34 Z`} />
          ))}
          <path d="M100 150 C102 175 98 200 100 225" strokeDasharray="1 5" />
        </g>
      )}
      {motif === 'flower' && (
        <g {...s}>
          <path d="M100 225 C100 190 100 150 100 110" />
          <path d={leafPath(100, 190, 40, 12, -50)} />
          <path d={leafPath(100, 170, 40, 12, 50)} />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * 360
            return <path key={i} d={leafPath(100, 80, 34, 10, a)} />
          })}
          <circle cx="100" cy="80" r="8" />
        </g>
      )}
    </svg>
  )
}
