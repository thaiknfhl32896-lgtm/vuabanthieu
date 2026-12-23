import { SavedAssessment, RISK_LEVEL_META } from '../data/habitsData';

interface HistoryTrendChartProps {
  records: SavedAssessment[];
}

export function HistoryTrendChart({ records }: HistoryTrendChartProps) {
  if (records.length < 2) return null;

  // Render chronologically oldest -> newest
  const chronological = [...records].reverse();
  const width = 680;
  const height = 180;
  const padLeft = 40;
  const padRight = 24;
  const padTop = 20;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const getX = (index: number) =>
    chronological.length === 1
      ? padLeft + plotW / 2
      : padLeft + (index / (chronological.length - 1)) * plotW;

  const getY = (score: number) => padTop + (1 - Math.max(0, Math.min(100, score)) / 100) * plotH;

  const polyline = chronological.map((r, i) => `${getX(i).toFixed(1)},${getY(r.overallScore).toFixed(1)}`).join(' ');

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full min-w-[420px] h-auto"
        role="img"
        aria-label="Biểu đồ xu hướng điểm rủi ro qua các lần lưu"
      >
        {/* Horizontal grid lines */}
        {[0, 25, 50, 75, 100].map((val) => {
          const y = getY(val);
          return (
            <g key={val}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke={val === 25 ? '#99F6E4' : '#E2E8F0'}
                strokeWidth={1}
                strokeDasharray={val === 25 ? '4 3' : undefined}
              />
              <text
                x={padLeft - 8}
                y={y + 3}
                textAnchor="end"
                className="fill-[#64748B] font-mono text-[10px] tabular-nums"
              >
                {val}
              </text>
            </g>
          );
        })}

        {/* Safe line label */}
        <text
          x={width - padRight}
          y={getY(25) - 5}
          textAnchor="end"
          className="fill-[#0F766E] text-[10px] font-medium"
        >
          Ngưỡng an toàn (25)
        </text>

        {/* Trend path */}
        <polyline
          points={polyline}
          fill="none"
          stroke="#0F766E"
          strokeWidth={2.25}
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* Data points */}
        {chronological.map((item, idx) => {
          const x = getX(idx);
          const y = getY(item.overallScore);
          const meta = RISK_LEVEL_META[item.overallLevel];
          const shortDate = item.note.trim() ? item.note.slice(0, 12) : `#${idx + 1}`;
          return (
            <g key={item.id}>
              <circle cx={x} cy={y} r={5} fill={meta.barColor} stroke="#FFFFFF" strokeWidth={2} />
              <text
                x={x}
                y={y - 10}
                textAnchor="middle"
                className="fill-[#0F172A] font-mono text-[10px] font-semibold tabular-nums"
              >
                {item.overallScore}
              </text>
              <text
                x={x}
                y={height - 12}
                textAnchor="middle"
                className="fill-[#64748B] text-[10px]"
              >
                {shortDate}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
