import { RISK_LEVEL_META, RiskLevelKey } from '../data/habitsData';

interface RiskGaugeProps {
  score: number;
  level: RiskLevelKey;
  label: string;
}

export function RiskGauge({ score, level, label }: RiskGaugeProps) {
  const meta = RISK_LEVEL_META[level];
  const radius = 88;
  const strokeWidth = 14;
  const cx = 120;
  const cy = 112;
  const circumference = Math.PI * radius; // semicircle length
  const clampedScore = Math.max(0, Math.min(100, score));
  const dashOffset = circumference * (1 - clampedScore / 100);

  // Zone ticks at 0, 25, 50, 75, 100 along the top semicircle (180deg -> 0deg)
  const ticks = [0, 25, 50, 75, 100].map((val) => {
    const angleRad = Math.PI - (val / 100) * Math.PI;
    const innerR = radius - 14;
    const outerR = radius + 12;
    const labelR = radius + 24;
    return {
      val,
      x1: cx + Math.cos(angleRad) * innerR,
      y1: cy - Math.sin(angleRad) * innerR,
      x2: cx + Math.cos(angleRad) * outerR,
      y2: cy - Math.sin(angleRad) * outerR,
      lx: cx + Math.cos(angleRad) * labelR,
      ly: cy - Math.sin(angleRad) * labelR,
    };
  });

  // Colored background zone segments (subtle opacity for clear risk bands)
  const describeArc = (startPct: number, endPct: number) => {
    const startAngle = Math.PI - (startPct / 100) * Math.PI;
    const endAngle = Math.PI - (endPct / 100) * Math.PI;
    const x1 = cx + Math.cos(startAngle) * radius;
    const y1 = cy - Math.sin(startAngle) * radius;
    const x2 = cx + Math.cos(endAngle) * radius;
    const y2 = cy - Math.sin(endAngle) * radius;
    return `M ${x1} ${y1} A ${radius} ${radius} 0 0 1 ${x2} ${y2}`;
  };

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 240 138"
        className="w-full max-w-[260px] h-auto overflow-visible"
        role="img"
        aria-label={`Điểm rủi ro tổng hợp: ${score} trên 100, mức độ ${label}`}
      >
        {/* Subtle band guides */}
        <path d={describeArc(0, 25)} fill="none" stroke="#CCFBF1" strokeWidth={strokeWidth} strokeLinecap="butt" />
        <path d={describeArc(25, 50)} fill="none" stroke="#FEF3C7" strokeWidth={strokeWidth} strokeLinecap="butt" />
        <path d={describeArc(50, 75)} fill="none" stroke="#FFEDD5" strokeWidth={strokeWidth} strokeLinecap="butt" />
        <path d={describeArc(75, 100)} fill="none" stroke="#FEE2E2" strokeWidth={strokeWidth} strokeLinecap="butt" />

        {/* Active value arc */}
        <path
          d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
          fill="none"
          stroke={meta.strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{
            transition: 'stroke-dashoffset 280ms cubic-bezier(0.16, 1, 0.3, 1), stroke 220ms ease',
          }}
        />

        {/* Tick marks and scale labels */}
        {ticks.map((t) => (
          <g key={t.val}>
            <line
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke="#94A3B8"
              strokeWidth={t.val === 25 || t.val === 50 || t.val === 75 ? 1.5 : 1}
              strokeDasharray={t.val === 25 || t.val === 50 || t.val === 75 ? '2 2' : undefined}
            />
            <text
              x={t.lx}
              y={t.ly}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-[#64748B] font-mono text-[10px] tabular-nums"
            >
              {t.val}
            </text>
          </g>
        ))}

        {/* Numeric readout */}
        <text
          x={cx}
          y={cy - 18}
          textAnchor="middle"
          className="fill-[#0F172A] font-mono text-[42px] font-semibold tabular-nums"
        >
          {clampedScore}
        </text>
        <text
          x={cx}
          y={cy + 4}
          textAnchor="middle"
          className="fill-[#64748B] text-[12px] font-medium"
        >
          trên 100 điểm rủi ro
        </text>
      </svg>

      {/* Dual-coded status text label (never hue-only) */}
      <div
        className={`mt-1 inline-flex items-center gap-1.5 text-sm font-semibold ${meta.textClass}`}
      >
        <span aria-hidden="true" className="font-mono text-xs">
          {meta.symbol}
        </span>
        <span>{label}</span>
      </div>
    </div>
  );
}
