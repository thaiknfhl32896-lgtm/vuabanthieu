import { ArrowRight, ExternalLink, RotateCcw } from 'lucide-react';
import { HabitInputs, HabitRiskResult, RISK_LEVEL_META } from '../data/habitsData';

interface RecommendationsSectionProps {
  habits: HabitRiskResult[];
  highlightedId: string | null;
  onApplyRecommendation: (patch: Partial<HabitInputs>, habitId: string) => void;
  onResetInputs: () => void;
}

export function RecommendationsSection({
  habits,
  highlightedId,
  onApplyRecommendation,
  onResetInputs,
}: RecommendationsSectionProps) {
  // Rank highest risk first so the user sees top priorities immediately
  const ranked = [...habits].sort((a, b) => b.score - a.score);

  return (
    <section id="recommendations" className="scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-[#0F172A]">
            Khuyến nghị &amp; cảnh báo khoa học
          </h2>
          <p className="text-sm text-[#475569] mt-1 max-w-[68ch]">
            Xếp theo mức độ ưu tiên từ rủi ro cao nhất đến thấp nhất. Nhấn &ldquo;Thử áp dụng&rdquo; để mô phỏng tác động ngay trên biểu đồ và thanh đo.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetInputs}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Đặt lại mặc định
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {ranked.map((habit) => {
          const meta = RISK_LEVEL_META[habit.level];
          const isHighlighted = highlightedId === habit.id;
          const isAlreadySafe = habit.score < 25;

          return (
            <article
              key={habit.id}
              id={`advice-${habit.id}`}
              className={`flex flex-col justify-between bg-white rounded-lg border p-5 transition-colors ${
                isHighlighted
                  ? 'border-[#0F766E] ring-2 ring-[#0F766E]/20'
                  : 'border-[#E2E8F0]'
              }`}
            >
              <div>
                {/* Quiet unboxed metadata line */}
                <div className="flex items-center justify-between gap-2 text-xs text-[#64748B] mb-2">
                  <span>
                    {habit.category} · {habit.citationOrg}
                  </span>
                  <span className={`font-semibold whitespace-nowrap ${meta.textClass}`}>
                    <span aria-hidden="true" className="font-mono mr-1">
                      {meta.symbol}
                    </span>
                    {habit.levelLabel}
                  </span>
                </div>

                <h3 className="text-base font-semibold text-[#0F172A] leading-snug">
                  {habit.label}
                </h3>

                <p className="mt-1.5 font-mono text-xs text-[#334155] tabular-nums">
                  Hiện tại: {habit.currentDisplay} · Điểm: {habit.score}/100
                </p>

                <p className="mt-2.5 text-xs text-[#475569] leading-relaxed">
                  {habit.impactSummary}
                </p>

                <div className="my-3.5 border-t border-[#E2E8F0]" />

                <p className="text-sm text-[#0F172A] leading-relaxed">{habit.advice}</p>

                <p className="mt-3 text-xs text-[#64748B] leading-relaxed">
                  Dẫn chứng: {habit.citationDetail}
                </p>
              </div>

              <div className="mt-5 pt-3.5 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
                <a
                  href={habit.citationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#475569] hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0"
                >
                  Tài liệu gốc
                  <ExternalLink className="w-3 h-3" />
                </a>

                {!isAlreadySafe ? (
                  <button
                    type="button"
                    onClick={() => onApplyRecommendation(habit.recommendedPatch, habit.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#0F766E] rounded-md hover:bg-[#115E59] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Thử áp dụng
                    <ArrowRight className="w-3 h-3" />
                  </button>
                ) : (
                  <span className="text-xs font-medium text-[#0F766E] whitespace-nowrap">
                    ✓ Đang ở mức tốt
                  </span>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
