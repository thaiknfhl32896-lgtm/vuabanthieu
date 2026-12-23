import { HabitRiskResult, RISK_LEVEL_META } from '../data/habitsData';

interface HabitThresholdBarsProps {
  habits: HabitRiskResult[];
  onSelectHabit?: (habitId: string) => void;
}

export function HabitThresholdBars({ habits, onSelectHabit }: HabitThresholdBarsProps) {
  return (
    <div className="divide-y divide-[#E2E8F0]">
      {habits.map((habit) => {
        const meta = RISK_LEVEL_META[habit.level];
        return (
          <button
            key={habit.id}
            type="button"
            onClick={() => onSelectHabit?.(habit.id)}
            className="w-full py-3.5 text-left hover:bg-[#F8FAFC] transition-colors rounded-md px-2 -mx-2 focus-visible:outline-2 focus-visible:outline-[#0F766E]"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
              <div className="flex items-baseline gap-2 min-w-0">
                <span className="text-sm font-medium text-[#0F172A]">{habit.label}</span>
                <span className="text-xs text-[#64748B] font-mono tabular-nums whitespace-nowrap">
                  {habit.currentDisplay}
                </span>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className={`text-xs font-medium ${meta.textClass} whitespace-nowrap`}>
                  <span aria-hidden="true" className="font-mono mr-1">
                    {meta.symbol}
                  </span>
                  {meta.shortLabel}
                </span>
                <span className="font-mono text-xs font-semibold text-[#0F172A] tabular-nums w-12 text-right">
                  {habit.score}/100
                </span>
              </div>
            </div>

            <div className="relative h-2.5 w-full bg-[#E2E8F0]/80 rounded-full overflow-visible">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.max(3, habit.score)}%`,
                  backgroundColor: meta.barColor,
                  transition: 'width 240ms cubic-bezier(0.16, 1, 0.3, 1), background-color 200ms ease',
                }}
              />
              {/* Scientific safe benchmark marker at 25% */}
              <div
                className="absolute -top-1 -bottom-1 w-px border-l border-dashed border-[#0F766E]"
                style={{ left: '25%' }}
                title="Ngưỡng an toàn khuyến nghị (25 điểm)"
                aria-hidden="true"
              />
            </div>

            <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#64748B]">
              <span>Khuyến nghị: {habit.benchmarkDisplay}</span>
              <span>Nguồn: {habit.citationOrg}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
