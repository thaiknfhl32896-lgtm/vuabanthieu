import { Minus, Plus } from 'lucide-react';

interface HabitControlRowProps {
  id: string;
  label: string;
  helper: string;
  value: number;
  min: number;
  max: number;
  step: number;
  displayValue: string;
  safeRangeText: string;
  accentColor: string;
  onChange: (next: number) => void;
}

export function HabitControlRow({
  id,
  label,
  helper,
  value,
  min,
  max,
  step,
  displayValue,
  safeRangeText,
  accentColor,
  onChange,
}: HabitControlRowProps) {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  const clampStep = (delta: number) => {
    const raw = value + delta;
    const rounded = Math.round(raw / step) * step;
    const fixed = Number(rounded.toFixed(2));
    onChange(Math.max(min, Math.min(max, fixed)));
  };

  return (
    <div className="py-4 border-b border-[#E2E8F0] last:border-b-0">
      <div className="flex items-start justify-between gap-3 mb-2.5">
        <div className="min-w-0">
          <label htmlFor={id} className="block text-sm font-semibold text-[#0F172A]">
            {label}
          </label>
          <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">{helper}</p>
        </div>
        <span className="font-mono text-sm font-semibold text-[#0F172A] tabular-nums whitespace-nowrap shrink-0 pt-0.5">
          {displayValue}
        </span>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => clampStep(-step)}
          disabled={value <= min}
          aria-label={`Giảm ${label}`}
          className="h-9 w-9 shrink-0 inline-flex items-center justify-center rounded-md border border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F1F5F9] hover:text-[#0F172A] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>

        <div className="flex-1">
          <input
            id={id}
            type="range"
            className="habit-slider"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(parseFloat(e.target.value))}
            style={{
              background: `linear-gradient(to right, ${accentColor} 0%, ${accentColor} ${pct}%, #E2E8F0 ${pct}%, #E2E8F0 100%)`,
            }}
          />
        </div>

        <button
          type="button"
          onClick={() => clampStep(step)}
          disabled={value >= max}
          aria-label={`Tăng ${label}`}
          className="h-9 w-9 shrink-0 inline-flex items-center justify-center rounded-md border border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F1F5F9] hover:text-[#0F172A] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#64748B]">
        <span>Ngưỡng khuyến nghị: {safeRangeText}</span>
        <span className="font-mono tabular-nums">
          {min} – {max}
        </span>
      </div>
    </div>
  );
}
