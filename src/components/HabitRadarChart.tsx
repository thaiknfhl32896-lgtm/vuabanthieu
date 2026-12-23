import { useState } from 'react';
import { HabitRiskResult, RISK_LEVEL_META } from '../data/habitsData';

interface HabitRadarChartProps {
  habits: HabitRiskResult[];
}

export function HabitRadarChart({ habits }: HabitRadarChartProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const size = 320;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 104;
  const levels = [25, 50, 75, 100];
  const count = habits.length;

  const pointAt = (index: number, value: number) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    const r = (Math.max(0, Math.min(100, value)) / 100) * maxR;
    return {
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
      angle,
    };
  };

  const polygonPoints = (values: number[]) =>
    values
      .map((val, idx) => {
        const pt = pointAt(idx, val);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ');

  const benchmarkPolygon = polygonPoints(habits.map(() => 25));
  const userPolygon = polygonPoints(habits.map((h) => h.score));
  const hoveredHabit = habits.find((h) => h.id === hoveredId) ?? null;

  return (
    <div className="relative flex flex-col items-center">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full max-w-[320px] h-auto overflow-visible"
        role="img"
        aria-label="Biểu đồ mạng nhện mức độ rủi ro 6 thói quen so với ngưỡng an toàn 25 điểm"
      >
        {/* Concentric grid polygons */}
        {levels.map((lvl) => (
          <polygon
            key={lvl}
            points={polygonPoints(habits.map(() => lvl))}
            fill="none"
            stroke={lvl === 25 ? '#99F6E4' : '#E2E8F0'}
            strokeWidth={lvl === 25 ? 1.2 : 1}
            strokeDasharray={lvl === 25 ? '4 3' : undefined}
          />
        ))}

        {/* Radial axes */}
        {habits.map((habit, idx) => {
          const outer = pointAt(idx, 100);
          return (
            <line
              key={habit.id}
              x1={cx}
              y1={cy}
              x2={outer.x}
              y2={outer.y}
              stroke="#E2E8F0"
              strokeWidth={1}
            />
          );
        })}

        {/* Safe benchmark polygon (25/100) */}
        <polygon
          points={benchmarkPolygon}
          fill="#0F766E"
          fillOpacity={0.07}
          stroke="#0F766E"
          strokeWidth={1.25}
          strokeDasharray="4 3"
        />

        {/* User risk polygon */}
        <polygon
          points={userPolygon}
          fill="#0F766E"
          fillOpacity={0.18}
          stroke="#0F766E"
          strokeWidth={2}
          strokeLinejoin="round"
          style={{ transition: 'all 240ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        />

        {/* Interactive axis vertices & labels */}
        {habits.map((habit, idx) => {
          const pt = pointAt(idx, habit.score);
          const labelPt = pointAt(idx, 126);
          const meta = RISK_LEVEL_META[habit.level];
          const isHovered = hoveredId === habit.id;

          let textAnchor: 'start' | 'middle' | 'end' = 'middle';
          if (labelPt.x < cx - 18) textAnchor = 'end';
          else if (labelPt.x > cx + 18) textAnchor = 'start';

          return (
            <g
              key={habit.id}
              onMouseEnter={() => setHoveredId(habit.id)}
              onMouseLeave={() => setHoveredId(null)}
              className="cursor-pointer"
            >
              {/* Vertex dot */}
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isHovered ? 6.5 : 4.5}
                fill={meta.barColor}
                stroke="#FFFFFF"
                strokeWidth={2}
                style={{ transition: 'r 150ms ease' }}
              />
              {/* Axis label */}
              <text
                x={labelPt.x}
                y={labelPt.y - 5}
                textAnchor={textAnchor}
                dominantBaseline="middle"
                className={`text-[11px] font-medium ${isHovered ? 'fill-[#0F172A]' : 'fill-[#334155]'}`}
              >
                {habit.shortLabel}
              </text>
              <text
                x={labelPt.x}
                y={labelPt.y + 9}
                textAnchor={textAnchor}
                dominantBaseline="middle"
                className="fill-[#64748B] font-mono text-[10px] tabular-nums"
              >
                {habit.score}/100
              </text>
            </g>
          );
        })}

        {/* Scale ring indicator on top vertical axis */}
        <text x={cx + 5} y={cy - maxR * 0.5 + 3} className="fill-[#94A3B8] font-mono text-[9px]">
          50
        </text>
        <text x={cx + 5} y={cy - maxR + 3} className="fill-[#94A3B8] font-mono text-[9px]">
          100
        </text>
      </svg>

      {/* Legend & hover readout */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs text-[#475569]">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block w-3 h-0.5 bg-[#0F766E]" aria-hidden="true" />
          Điểm rủi ro của bạn
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block w-3 border-t border-dashed border-[#0F766E]" aria-hidden="true" />
          Ngưỡng an toàn (25)
        </span>
      </div>

      <div className="mt-2 min-h-[20px] text-xs text-[#475569] text-center">
        {hoveredHabit ? (
          <span>
            <strong className="text-[#0F172A]">{hoveredHabit.label}:</strong>{' '}
            <span className="font-mono tabular-nums">{hoveredHabit.currentDisplay}</span> ·{' '}
            <span className={RISK_LEVEL_META[hoveredHabit.level].textClass}>
              {RISK_LEVEL_META[hoveredHabit.level].label} ({hoveredHabit.score} điểm)
            </span>
          </span>
        ) : (
          <span className="text-[#64748B]">Rê chuột vào từng đỉnh để xem chỉ số chi tiết (điểm càng gần tâm càng an toàn)</span>
        )}
      </div>
    </div>
  );
}
