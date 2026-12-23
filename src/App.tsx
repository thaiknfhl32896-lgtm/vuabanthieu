import { useEffect, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  DEFAULT_INPUTS,
  HABIT_PRESETS,
  HabitInputs,
  RISK_LEVEL_META,
  SavedAssessment,
  calculateAssessment,
  formatBedtime,
} from './data/habitsData';
import { HabitControlRow } from './components/HabitControlRow';
import { RiskGauge } from './components/RiskGauge';
import { HabitRadarChart } from './components/HabitRadarChart';
import { HabitThresholdBars } from './components/HabitThresholdBars';
import { RecommendationsSection } from './components/RecommendationsSection';
import { HistoryAndSources } from './components/HistoryAndSources';

const STORAGE_KEY = 'nhip_song_history_v1';

function readStoredHistory(): SavedAssessment[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [inputs, setInputs] = useState<HabitInputs>(DEFAULT_INPUTS);
  const [activePresetId, setActivePresetId] = useState<string>('typical');
  const [activeChart, setActiveChart] = useState<'radar' | 'bars'>('radar');
  const [highlightedHabitId, setHighlightedHabitId] = useState<string | null>(null);
  const [history, setHistory] = useState<SavedAssessment[]>(() => readStoredHistory());
  const [copied, setCopied] = useState(false);

  const summary = useMemo(() => calculateAssessment(inputs), [inputs]);
  const overallMeta = RISK_LEVEL_META[summary.overallLevel];

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors silently
    }
  }, [history]);

  const updateInput = <K extends keyof HabitInputs>(key: K, value: HabitInputs[K]) => {
    setActivePresetId('');
    setInputs((prev) => ({ ...prev, [key]: value }));
  };

  const applyPreset = (presetId: string) => {
    const found = HABIT_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setActivePresetId(found.id);
    setInputs({ ...found.inputs });
  };

  const handleReset = () => {
    setActivePresetId('typical');
    setInputs({ ...DEFAULT_INPUTS });
    setHighlightedHabitId(null);
  };

  const handleApplyRecommendation = (patch: Partial<HabitInputs>, habitId: string) => {
    setActivePresetId('');
    setInputs((prev) => ({ ...prev, ...patch }));
    setHighlightedHabitId(habitId);
    window.setTimeout(() => setHighlightedHabitId(null), 1800);
  };

  const handleJumpToAdvice = (habitId: string) => {
    setHighlightedHabitId(habitId);
    const el = document.getElementById(`advice-${habitId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    window.setTimeout(() => setHighlightedHabitId(null), 2200);
  };

  const handleSaveCurrent = (note: string) => {
    const now = new Date();
    const timestamp = now.toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    const record: SavedAssessment = {
      id: `${Date.now()}`,
      timestamp,
      note,
      inputs: { ...inputs },
      overallScore: summary.overallScore,
      overallLevel: summary.overallLevel,
      overallLabel: summary.overallLabel,
      plasticKgPerYear: summary.plasticKgPerYear,
      sugarGramsPerWeek: summary.sugarGramsPerWeek,
    };
    setHistory((prev) => [record, ...prev].slice(0, 20));
  };

  const handleLoadRecord = (record: SavedAssessment) => {
    setActivePresetId('');
    setInputs({ ...record.inputs });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteRecord = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const handleCopyReport = async () => {
    const lines = [
      'BÁO CÁO TỰ ĐÁNH GIÁ THÓI QUEN — NHỊP SỐNG',
      `Điểm rủi ro tổng hợp: ${summary.overallScore}/100 (${summary.overallLabel})`,
      `Nhóm tuổi: ${inputs.ageGroup === 'teen' ? 'Học sinh (13–18 tuổi)' : 'Sinh viên / Người lớn'}`,
      `Đường ước tính từ trà sữa/nước ngọt: ${summary.sugarGramsPerWeek} g/tuần (~${summary.sugarTeaspoonsPerWeek} muỗng cà phê)`,
      `Rác thải nhựa ước tính: ${summary.plasticItemsPerYear} cái/năm (~${summary.plasticKgPerYear} kg nhựa, ~${summary.co2KgPerYear} kg CO₂e)`,
      '',
      'Chi tiết từng yếu tố:',
      ...summary.habits.map(
        (h) => `- ${h.label}: ${h.currentDisplay} -> ${h.score}/100 (${h.levelLabel}) | Nguồn: ${h.citationOrg}`
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const isTeen = inputs.ageGroup === 'teen';

  const getHabitColor = (id: string) => {
    const h = summary.habits.find((item) => item.id === id);
    return h ? RISK_LEVEL_META[h.level].barColor : '#0F766E';
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FA] text-[#0F172A]">
      {/* Top Bar Contract: exactly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E2E8F0]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
          >
            Nhịp Sống
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#475569]">
            <a
              href="#assess"
              className="hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0"
            >
              Đánh giá
            </a>
            <a
              href="#recommendations"
              className="hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0"
            >
              Khuyến nghị
            </a>
            <a
              href="#history"
              className="hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0"
            >
              Lịch sử
            </a>
            <a
              href="#sources"
              className="hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0"
            >
              Nguồn khoa học
            </a>
          </nav>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#0F766E] rounded-md hover:bg-[#115E59] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Làm lại
          </button>
        </div>
      </header>

      <main id="top" className="flex-1 max-w-[1280px] w-full mx-auto px-5 sm:px-6 py-8 sm:py-10 space-y-12">
        {/* Compact Intro & Presets */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#475569] mb-2">
              Công cụ tự đánh giá · Dữ liệu WHO, CDC, NSF, UNEP &amp; Harvard T.H. Chan
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] leading-tight">
              Tự đánh giá thói quen &amp; cảnh báo rủi ro hàng ngày
            </h1>
            <p className="mt-3 text-[15px] text-[#475569] leading-relaxed">
              Điều chỉnh các thói quen ăn uống, giấc ngủ, vận động và sử dụng nhựa bên dưới để tính điểm rủi ro tức thì, xem biểu đồ so sánh với chuẩn khoa học và nhận khuyến nghị hành động.
            </p>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
            <span className="text-xs text-[#64748B]">Thử nhanh mẫu thói quen</span>
            <div className="flex flex-wrap items-center gap-2">
              {HABIT_PRESETS.map((preset) => {
                const isActive = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset.id)}
                    title={preset.description}
                    className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#0F766E] text-white border-[#0F766E]'
                        : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
                    }`}
                  >
                    {preset.name}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Main Asymmetric Two-Zone Console */}
        <section
          id="assess"
          className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          {/* Left Zone: Parameter Input Deck */}
          <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-lg p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
              <h2 className="text-base font-semibold text-[#0F172A]">
                Nhập thói quen của bạn
              </h2>

              {/* Interactive Age Group Segmented Control */}
              <div
                className="inline-flex items-center p-1 bg-[#F1F5F9] rounded-md"
                role="group"
                aria-label="Chọn nhóm tuổi áp dụng ngưỡng khoa học"
              >
                <button
                  type="button"
                  onClick={() => updateInput('ageGroup', 'teen')}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isTeen
                      ? 'bg-white text-[#0F172A] shadow-sm'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  13–18 tuổi
                </button>
                <button
                  type="button"
                  onClick={() => updateInput('ageGroup', 'adult')}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    !isTeen
                      ? 'bg-white text-[#0F172A] shadow-sm'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  Người lớn
                </button>
              </div>
            </div>

            <div className="mt-1">
              <HabitControlRow
                id="milk-tea"
                label="Trà sữa & nước ngọt có đường"
                helper="Tính theo ly tiêu chuẩn 500 ml (~38 g đường tự do/ly)"
                value={inputs.milkTeaPerWeek}
                min={0}
                max={21}
                step={1}
                displayValue={`${inputs.milkTeaPerWeek} ly/tuần`}
                safeRangeText="≤ 1–2 ly/tuần"
                accentColor={getHabitColor('sugar')}
                onChange={(val) => updateInput('milkTeaPerWeek', val)}
              />

              <HabitControlRow
                id="bedtime"
                label="Giờ đi ngủ trung bình"
                helper="Thời điểm tắt đèn bắt đầu ngủ mỗi tối"
                value={inputs.bedtimeHour}
                min={21}
                max={27}
                step={0.5}
                displayValue={formatBedtime(inputs.bedtimeHour)}
                safeRangeText={isTeen ? 'trước 23:00' : 'trước 23:30'}
                accentColor={getHabitColor('sleep')}
                onChange={(val) => updateInput('bedtimeHour', val)}
              />

              <HabitControlRow
                id="sleep-hours"
                label="Thời lượng ngủ mỗi đêm"
                helper={`Chuẩn ${isTeen ? 'thanh thiếu niên 13–18' : 'người trưởng thành'} theo NSF / CDC`}
                value={inputs.sleepHours}
                min={4}
                max={10.5}
                step={0.5}
                displayValue={`${inputs.sleepHours.toFixed(1)} giờ/đêm`}
                safeRangeText={isTeen ? '8.0 – 10.0 giờ' : '7.0 – 9.0 giờ'}
                accentColor={getHabitColor('sleep')}
                onChange={(val) => updateInput('sleepHours', val)}
              />

              <HabitControlRow
                id="screen-hours"
                label="Thời gian màn hình giải trí"
                helper="Điện thoại, mạng xã hội, game ngoài giờ học/làm việc"
                value={inputs.screenHours}
                min={0}
                max={12}
                step={0.5}
                displayValue={`${inputs.screenHours.toFixed(1)} giờ/ngày`}
                safeRangeText="≤ 2.0 giờ/ngày"
                accentColor={getHabitColor('screen')}
                onChange={(val) => updateInput('screenHours', val)}
              />

              <HabitControlRow
                id="exercise"
                label="Vận động thể chất"
                helper="Tổng số phút đi bộ nhanh, đạp xe, thể thao mỗi tuần"
                value={inputs.exerciseMinutes}
                min={0}
                max={480}
                step={15}
                displayValue={`${inputs.exerciseMinutes} phút/tuần`}
                safeRangeText={isTeen ? '≥ 420 phút/tuần' : '≥ 150 phút/tuần'}
                accentColor={getHabitColor('exercise')}
                onChange={(val) => updateInput('exerciseMinutes', val)}
              />

              <HabitControlRow
                id="plastic"
                label="Chai / ly nhựa dùng một lần"
                helper="Chai nước PET, ly trà sữa/cà phê mang đi mỗi ngày"
                value={inputs.plasticPerDay}
                min={0}
                max={10}
                step={1}
                displayValue={`${inputs.plasticPerDay} cái/ngày`}
                safeRangeText="0 cái/ngày"
                accentColor={getHabitColor('plastic')}
                onChange={(val) => updateInput('plasticPerDay', val)}
              />

              <HabitControlRow
                id="water"
                label="Lượng nước lọc uống hàng ngày"
                helper="Nước lọc, nước đun sôi để nguội không đường"
                value={inputs.waterLiters}
                min={0.5}
                max={3.5}
                step={0.1}
                displayValue={`${inputs.waterLiters.toFixed(1)} lít/ngày`}
                safeRangeText={isTeen ? '1.8 – 2.5 lít' : '2.0 – 2.5 lít'}
                accentColor={getHabitColor('water')}
                onChange={(val) => updateInput('waterLiters', val)}
              />
            </div>
          </div>

          {/* Right Zone: Live Risk Gauge, KPI Summary & Interactive Charts */}
          <div className="lg:col-span-7 space-y-6">
            {/* Risk Score Overview Panel */}
            <div className="bg-white border border-[#E2E8F0] rounded-lg p-6">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-5 flex flex-col items-center justify-center">
                  <RiskGauge
                    score={summary.overallScore}
                    level={summary.overallLevel}
                    label={summary.overallLabel}
                  />
                </div>

                <div className="md:col-span-7 space-y-4">
                  <div>
                    <div className="text-xs text-[#64748B] mb-1">
                      Kết luận tổng quan · {summary.safeCount} đạt chuẩn · {summary.warningCount} cảnh báo · {summary.highRiskCount} rủi ro cao
                    </div>
                    <h2 className="text-xl font-semibold text-[#0F172A] leading-snug">
                      Mức độ rủi ro:{' '}
                      <span className={overallMeta.textClass}>{summary.overallLabel}</span>
                    </h2>
                    <p className="mt-2 text-sm text-[#475569] leading-relaxed">
                      {summary.overallMessage}
                    </p>
                  </div>

                  {/* Quantitative Impact Summary Strip (flat hairline dividers, no card-in-card) */}
                  <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#E2E8F0]">
                    <div>
                      <div className="text-[11px] text-[#64748B]">Đường / tuần</div>
                      <div className="mt-0.5 font-mono text-lg font-semibold text-[#0F172A] tabular-nums">
                        {summary.sugarGramsPerWeek}
                        <span className="text-xs font-normal text-[#64748B] ml-1">g</span>
                      </div>
                      <div className="text-[11px] text-[#64748B] font-mono tabular-nums">
                        ≈ {summary.sugarTeaspoonsPerWeek} muỗng
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#64748B]">Nhựa thải / năm</div>
                      <div className="mt-0.5 font-mono text-lg font-semibold text-[#0F172A] tabular-nums">
                        {summary.plasticKgPerYear}
                        <span className="text-xs font-normal text-[#64748B] ml-1">kg</span>
                      </div>
                      <div className="text-[11px] text-[#64748B] font-mono tabular-nums">
                        {summary.plasticItemsPerYear.toLocaleString('vi-VN')} cái
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#64748B]">CO₂ ước tính / năm</div>
                      <div className="mt-0.5 font-mono text-lg font-semibold text-[#0F172A] tabular-nums">
                        {summary.co2KgPerYear}
                        <span className="text-xs font-normal text-[#64748B] ml-1">kg</span>
                      </div>
                      <div className="text-[11px] text-[#64748B]">từ rác nhựa</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Chart Stage */}
            <div className="bg-white border border-[#E2E8F0] rounded-lg p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
                <div>
                  <h2 className="text-base font-semibold text-[#0F172A]">
                    Phân tích trực quan 6 nhóm thói quen
                  </h2>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Điểm rủi ro càng thấp (&lt; 25) càng sát chuẩn khuyến nghị khoa học.
                  </p>
                </div>

                {/* Segmented View Toggle */}
                <div className="inline-flex items-center p-1 bg-[#F1F5F9] rounded-md">
                  <button
                    type="button"
                    onClick={() => setActiveChart('radar')}
                    className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeChart === 'radar'
                        ? 'bg-white text-[#0F172A] shadow-sm'
                        : 'text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    Biểu đồ mạng nhện
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveChart('bars')}
                    className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeChart === 'bars'
                        ? 'bg-white text-[#0F172A] shadow-sm'
                        : 'text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    Thanh đo chi tiết
                  </button>
                </div>
              </div>

              <div className="pt-5">
                {activeChart === 'radar' ? (
                  <HabitRadarChart habits={summary.habits} />
                ) : (
                  <HabitThresholdBars
                    habits={summary.habits}
                    onSelectHabit={handleJumpToAdvice}
                  />
                )}
              </div>

              {/* Risk Legend Scale (always visible, explicit labels) */}
              <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="text-[#64748B] font-medium">Thang phân loại rủi ro:</span>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  {(['safe', 'mild', 'moderate', 'high'] as const).map((key, idx) => {
                    const m = RISK_LEVEL_META[key];
                    const ranges = ['0–24', '25–49', '50–74', '75–100'];
                    return (
                      <span key={key} className={`inline-flex items-center gap-1 font-medium ${m.textClass}`}>
                        <span aria-hidden="true" className="font-mono">
                          {m.symbol}
                        </span>
                        {m.label}
                        <span className="font-mono text-[#64748B] font-normal tabular-nums">
                          ({ranges[idx]})
                        </span>
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Prioritized Scientific Recommendations */}
        <RecommendationsSection
          habits={summary.habits}
          highlightedId={highlightedHabitId}
          onApplyRecommendation={handleApplyRecommendation}
          onResetInputs={handleReset}
        />

        {/* History Comparison & Scientific Sources Table */}
        <HistoryAndSources
          inputs={inputs}
          summary={summary}
          history={history}
          onSaveCurrent={handleSaveCurrent}
          onLoadRecord={handleLoadRecord}
          onDeleteRecord={handleDeleteRecord}
          onClearHistory={handleClearHistory}
          onCopyReport={handleCopyReport}
          copied={copied}
        />
      </main>

      <footer className="mt-16 border-t border-[#E2E8F0] bg-white">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#64748B]">
          <span>Nhịp Sống · Ứng dụng tự đánh giá thói quen dựa trên dữ liệu khoa học công khai</span>
          <span>Dữ liệu lịch sử được lưu cục bộ trên trình duyệt của bạn</span>
        </div>
      </footer>
    </div>
  );
}
