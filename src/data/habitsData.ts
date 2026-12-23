export type AgeGroup = 'teen' | 'adult';

export type RiskLevelKey = 'safe' | 'mild' | 'moderate' | 'high';

export interface HabitInputs {
  ageGroup: AgeGroup;
  milkTeaPerWeek: number;    // ly trà sữa / nước ngọt có đường (500ml) mỗi tuần (0–21)
  bedtimeHour: number;       // giờ đi ngủ dạng số thập phân (21.0 = 21:00, 24.5 = 00:30, 27.0 = 03:00)
  sleepHours: number;        // số giờ ngủ trung bình mỗi đêm (4.0–10.5)
  screenHours: number;       // số giờ nhìn màn hình giải trí ngoài học tập/làm việc mỗi ngày (0–12)
  exerciseMinutes: number;   // số phút vận động vừa–mạnh mỗi tuần (0–450)
  plasticPerDay: number;     // số chai/ly nhựa dùng một lần mỗi ngày (0–10)
  waterLiters: number;       // số lít nước lọc mỗi ngày (0.5–3.5)
}

export interface HabitRiskResult {
  id: string;
  key: keyof Omit<HabitInputs, 'ageGroup' | 'bedtimeHour'> | 'sleepComposite';
  label: string;
  shortLabel: string;
  category: 'Sức khỏe' | 'Môi trường';
  score: number;              // 0 (rất an toàn) -> 100 (rủi ro rất cao)
  level: RiskLevelKey;
  levelLabel: string;
  currentDisplay: string;
  benchmarkDisplay: string;
  impactSummary: string;
  advice: string;
  citationOrg: string;
  citationTitle: string;
  citationDetail: string;
  citationYear: string;
  citationUrl: string;
  recommendedPatch: Partial<HabitInputs>;
  recommendedLabel: string;
  weight: number;
}

export interface AssessmentSummary {
  overallScore: number;       // 0–100
  overallLevel: RiskLevelKey;
  overallLabel: string;
  overallMessage: string;
  sugarGramsPerWeek: number;
  sugarTeaspoonsPerWeek: number;
  plasticItemsPerYear: number;
  plasticKgPerYear: number;
  co2KgPerYear: number;
  habits: HabitRiskResult[];
  safeCount: number;
  warningCount: number;
  highRiskCount: number;
}

export interface SavedAssessment {
  id: string;
  timestamp: string;
  note: string;
  inputs: HabitInputs;
  overallScore: number;
  overallLevel: RiskLevelKey;
  overallLabel: string;
  plasticKgPerYear: number;
  sugarGramsPerWeek: number;
}

export interface HabitPreset {
  id: string;
  name: string;
  description: string;
  inputs: HabitInputs;
}

export interface ScientificSource {
  id: string;
  org: string;
  topic: string;
  threshold: string;
  metricUsed: string;
  year: string;
  citation: string;
  url: string;
}

export const DEFAULT_INPUTS: HabitInputs = {
  ageGroup: 'teen',
  milkTeaPerWeek: 4,
  bedtimeHour: 24.0, // 00:00
  sleepHours: 6.5,
  screenHours: 4.5,
  exerciseMinutes: 120,
  plasticPerDay: 2,
  waterLiters: 1.4,
};

export const HABIT_PRESETS: HabitPreset[] = [
  {
    id: 'typical',
    name: 'Học sinh điển hình',
    description: '4 ly trà sữa/tuần, ngủ sau 0h, ít vận động',
    inputs: {
      ageGroup: 'teen',
      milkTeaPerWeek: 4,
      bedtimeHour: 24.0,
      sleepHours: 6.5,
      screenHours: 4.5,
      exerciseMinutes: 120,
      plasticPerDay: 2,
      waterLiters: 1.4,
    },
  },
  {
    id: 'healthy',
    name: 'Lối sống xanh & khỏe',
    description: 'Uống ít đường, ngủ đủ 8.5h, mang bình cá nhân',
    inputs: {
      ageGroup: 'teen',
      milkTeaPerWeek: 1,
      bedtimeHour: 22.5,
      sleepHours: 8.5,
      screenHours: 1.5,
      exerciseMinutes: 360,
      plasticPerDay: 0,
      waterLiters: 2.2,
    },
  },
  {
    id: 'critical',
    name: 'Cảnh báo rủi ro cao',
    description: '8 ly trà sữa/tuần, thức khuya 2h, 5 chai nhựa/ngày',
    inputs: {
      ageGroup: 'adult',
      milkTeaPerWeek: 8,
      bedtimeHour: 26.0,
      sleepHours: 5.0,
      screenHours: 8.0,
      exerciseMinutes: 30,
      plasticPerDay: 5,
      waterLiters: 0.8,
    },
  },
];

export const RISK_LEVEL_META: Record<
  RiskLevelKey,
  {
    label: string;
    shortLabel: string;
    textClass: string;
    bgClass: string;
    borderClass: string;
    barColor: string;
    strokeColor: string;
    symbol: string;
  }
> = {
  safe: {
    label: 'An toàn',
    shortLabel: 'Đạt chuẩn',
    textClass: 'text-[#0F766E]',
    bgClass: 'bg-[#F0FDFA]',
    borderClass: 'border-[#99F6E4]',
    barColor: '#0F766E',
    strokeColor: '#0F766E',
    symbol: '✓',
  },
  mild: {
    label: 'Cảnh báo nhẹ',
    shortLabel: 'Cận ngưỡng',
    textClass: 'text-[#B45309]',
    bgClass: 'bg-[#FFFBEB]',
    borderClass: 'border-[#FDE68A]',
    barColor: '#D97706',
    strokeColor: '#D97706',
    symbol: '!',
  },
  moderate: {
    label: 'Rủi ro trung bình',
    shortLabel: 'Vượt ngưỡng',
    textClass: 'text-[#C2410C]',
    bgClass: 'bg-[#FFF7ED]',
    borderClass: 'border-[#FDBA74]',
    barColor: '#EA580C',
    strokeColor: '#EA580C',
    symbol: '▲',
  },
  high: {
    label: 'Rủi ro cao',
    shortLabel: 'Nguy cấp',
    textClass: 'text-[#B91C1C]',
    bgClass: 'bg-[#FEF2F2]',
    borderClass: 'border-[#FECACA]',
    barColor: '#DC2626',
    strokeColor: '#DC2626',
    symbol: '✖',
  },
};

export const SCIENTIFIC_SOURCES: ScientificSource[] = [
  {
    id: 'who-sugar',
    org: 'WHO',
    topic: 'Đường tự do & đồ uống ngọt',
    threshold: '< 25 g/ngày (tối ưu) · < 50 g/ngày (tối đa)',
    metricUsed: 'Giả định 1 ly trà sữa tiêu chuẩn 500 ml ≈ 38 g đường tự do',
    year: '2015',
    citation: 'Guideline: Sugars intake for adults and children, World Health Organization',
    url: 'https://www.who.int/publications/i/item/9789241549028',
  },
  {
    id: 'nsf-sleep',
    org: 'National Sleep Foundation / CDC',
    topic: 'Thời lượng & nhịp sinh học giấc ngủ',
    threshold: 'Thanh thiếu niên: 8–10 giờ/đêm · Người lớn: 7–9 giờ/đêm',
    metricUsed: 'Khuyến nghị đi ngủ trước 23:00 (học sinh) hoặc 23:30 (người lớn)',
    year: '2022',
    citation: 'How Much Sleep Do I Need?, CDC & National Sleep Foundation Consensus',
    url: 'https://www.cdc.gov/sleep/about/index.html',
  },
  {
    id: 'aap-screen',
    org: 'AAP & CSEP',
    topic: 'Thời gian màn hình giải trí',
    threshold: '≤ 2 giờ/ngày (giải trí ngoài học tập/làm việc)',
    metricUsed: 'Đánh giá mức phơi nhiễm ánh sáng xanh và hành vi tĩnh tại',
    year: '2020',
    citation: 'Media and Young Minds (AAP) & Canadian 24-Hour Movement Guidelines',
    url: 'https://csepguidelines.ca/',
  },
  {
    id: 'who-activity',
    org: 'WHO',
    topic: 'Vận động thể chất hàng tuần',
    threshold: '13–18 tuổi: ≥ 420 phút/tuần (60 phút/ngày) · Người lớn: ≥ 150 phút/tuần',
    metricUsed: 'Thời lượng vận động cường độ vừa đến mạnh (đi bộ nhanh, đạp xe, thể thao)',
    year: '2020',
    citation: 'WHO Guidelines on Physical Activity and Sedentary Behaviour',
    url: 'https://www.who.int/publications/i/item/9789240015128',
  },
  {
    id: 'unep-plastic',
    org: 'UNEP',
    topic: 'Rác thải nhựa dùng một lần',
    threshold: '0 chai/ly nhựa dùng một lần (tối ưu)',
    metricUsed: 'Ước tính vòng đời: 20 g nhựa & 0,082 kg CO₂e cho mỗi chai PET 500 ml',
    year: '2023',
    citation: 'Turning off the Tap: How the world can end plastic pollution, UNEP',
    url: 'https://www.unep.org/resources/turning-off-tap-end-plastic-pollution-create-circular-economy',
  },
  {
    id: 'efsa-water',
    org: 'EFSA / Harvard T.H. Chan',
    topic: 'Cung cấp nước lọc hàng ngày',
    threshold: 'Khoảng 1,8 – 2,2 lít nước lọc/ngày (tùy thể trạng & vận động)',
    metricUsed: 'Chỉ tính nước lọc / nước không đường để bù dịch trực tiếp',
    year: '2021',
    citation: 'Healthy Beverage Guidelines, Harvard T.H. Chan School of Public Health',
    url: 'https://nutritionsource.hsph.harvard.edu/water/',
  },
];

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function classifyRisk(score: number): RiskLevelKey {
  if (score < 25) return 'safe';
  if (score < 50) return 'mild';
  if (score < 75) return 'moderate';
  return 'high';
}

export function formatBedtime(hourDecimal: number): string {
  const normalized = ((Math.round(hourDecimal * 2) / 2) % 24 + 24) % 24;
  const h = Math.floor(normalized);
  const m = normalized % 1 === 0.5 ? '30' : '00';
  return `${String(h).padStart(2, '0')}:${m}`;
}

export function calculateAssessment(inputs: HabitInputs): AssessmentSummary {
  const isTeen = inputs.ageGroup === 'teen';

  // 1. Đường & trà sữa (38g đường tự do / ly 500ml tiêu chuẩn)
  const sugarPerCup = 38;
  const sugarGramsPerWeek = Math.round(inputs.milkTeaPerWeek * sugarPerCup);
  const sugarPerDay = sugarGramsPerWeek / 7;
  const sugarTeaspoonsPerWeek = Math.round((sugarGramsPerWeek / 4) * 10) / 10;
  // WHO: <= 25g/ngày tốt (~4.6 ly/tuần ở ngưỡng tối đa 50g/ngày, ~2 ly/tuần khuyến nghị)
  const sugarScore = Math.round(
    clamp(
      inputs.milkTeaPerWeek <= 1
        ? inputs.milkTeaPerWeek * 12
        : inputs.milkTeaPerWeek <= 2
          ? 12 + (inputs.milkTeaPerWeek - 1) * 12
          : inputs.milkTeaPerWeek <= 5
            ? 24 + (inputs.milkTeaPerWeek - 2) * 16
            : 72 + (inputs.milkTeaPerWeek - 5) * 6.5,
      0,
      100
    )
  );

  // 2. Giấc ngủ (thời lượng + giờ đi ngủ)
  const sleepTargetMin = isTeen ? 8.0 : 7.0;
  const sleepTargetMax = isTeen ? 10.0 : 9.0;
  const bedtimeTarget = isTeen ? 23.0 : 23.5;

  let durationPenalty = 0;
  if (inputs.sleepHours < sleepTargetMin) {
    durationPenalty = (sleepTargetMin - inputs.sleepHours) * 26;
  } else if (inputs.sleepHours > sleepTargetMax) {
    durationPenalty = (inputs.sleepHours - sleepTargetMax) * 12;
  }

  let bedtimePenalty = 0;
  if (inputs.bedtimeHour > bedtimeTarget) {
    bedtimePenalty = (inputs.bedtimeHour - bedtimeTarget) * 14;
  }

  const sleepScore = Math.round(clamp(durationPenalty * 0.72 + bedtimePenalty * 0.52, 0, 100));

  // 3. Thời gian màn hình giải trí
  const screenScore = Math.round(
    clamp(
      inputs.screenHours <= 2
        ? inputs.screenHours * 9
        : inputs.screenHours <= 4
          ? 18 + (inputs.screenHours - 2) * 16
          : 50 + (inputs.screenHours - 4) * 10.5,
      0,
      100
    )
  );

  // 4. Vận động thể chất
  const exerciseTarget = isTeen ? 420 : 150;
  let exerciseScore = 0;
  if (inputs.exerciseMinutes >= exerciseTarget) {
    exerciseScore = 5;
  } else {
    const ratio = inputs.exerciseMinutes / exerciseTarget;
    exerciseScore = Math.round(clamp((1 - ratio) * 92 + 5, 5, 97));
  }

  // 5. Rác thải nhựa dùng một lần
  const plasticItemsPerYear = Math.round(inputs.plasticPerDay * 365);
  const plasticKgPerYear = Math.round(plasticItemsPerYear * 0.02 * 10) / 10; // 20g / chai PET 500ml
  const co2KgPerYear = Math.round(plasticItemsPerYear * 0.082 * 10) / 10;   // ~82g CO2e / chai
  const plasticScore = Math.round(
    clamp(
      inputs.plasticPerDay === 0
        ? 0
        : inputs.plasticPerDay <= 1
          ? 24
          : inputs.plasticPerDay <= 3
            ? 24 + (inputs.plasticPerDay - 1) * 20
            : 64 + (inputs.plasticPerDay - 3) * 9,
      0,
      100
    )
  );

  // 6. Nước lọc mỗi ngày
  const waterTarget = isTeen ? 1.8 : 2.0;
  let waterScore = 0;
  if (inputs.waterLiters >= waterTarget && inputs.waterLiters <= 3.2) {
    waterScore = 6;
  } else if (inputs.waterLiters > 3.2) {
    waterScore = Math.round(clamp(12 + (inputs.waterLiters - 3.2) * 20, 12, 30));
  } else {
    const deficit = waterTarget - inputs.waterLiters;
    waterScore = Math.round(clamp((deficit / 1.5) * 92, 6, 95));
  }

  const habits: HabitRiskResult[] = [
    {
      id: 'sugar',
      key: 'milkTeaPerWeek',
      label: 'Đồ uống ngọt & trà sữa',
      shortLabel: 'Đường ngọt',
      category: 'Sức khỏe',
      score: sugarScore,
      level: classifyRisk(sugarScore),
      levelLabel: RISK_LEVEL_META[classifyRisk(sugarScore)].label,
      currentDisplay: `${inputs.milkTeaPerWeek} ly/tuần`,
      benchmarkDisplay: '≤ 1–2 ly/tuần',
      impactSummary: `≈ ${sugarGramsPerWeek} g đường/tuần (${sugarTeaspoonsPerWeek} muỗng cà phê · TB ${sugarPerDay.toFixed(1)} g/ngày)`,
      advice:
        sugarScore < 25
          ? 'Lượng đường từ đồ uống đang nằm trong ngưỡng kiểm soát. Hãy duy trì thói quen chọn ít đường hoặc uống trà không đường.'
          : inputs.milkTeaPerWeek >= 5
            ? `Chỉ riêng trà sữa đã chiếm ${Math.round((sugarPerDay / 50) * 100)}% giới hạn đường tối đa/ngày của WHO. Hãy giảm xuống 1–2 ly/tuần, chọn mức 30% đường và hạn chế topping trân châu.`
            : 'Nên cắt giảm dần 1 ly mỗi tuần và giảm mức đường xuống 30–50% để đưa lượng đường tự do về gần ngưỡng tối ưu 25 g/ngày của WHO.',
      citationOrg: 'WHO (2015)',
      citationTitle: 'Guideline: Sugars intake for adults and children',
      citationDetail: 'WHO khuyến nghị giới hạn đường tự do dưới 10% năng lượng (~50 g/ngày), và dưới 5% (~25 g/ngày) để mang lại lợi ích sức khỏe bổ sung, phòng ngừa sâu răng và béo phì.',
      citationYear: '2015',
      citationUrl: 'https://www.who.int/publications/i/item/9789241549028',
      recommendedPatch: { milkTeaPerWeek: 1 },
      recommendedLabel: 'Giảm còn 1 ly/tuần',
      weight: 0.22,
    },
    {
      id: 'sleep',
      key: 'sleepComposite',
      label: 'Giấc ngủ & giờ đi ngủ',
      shortLabel: 'Giấc ngủ',
      category: 'Sức khỏe',
      score: sleepScore,
      level: classifyRisk(sleepScore),
      levelLabel: RISK_LEVEL_META[classifyRisk(sleepScore)].label,
      currentDisplay: `${inputs.sleepHours.toFixed(1)} giờ · ngủ ${formatBedtime(inputs.bedtimeHour)}`,
      benchmarkDisplay: isTeen ? '8–10 giờ · trước 23:00' : '7–9 giờ · trước 23:30',
      impactSummary:
        inputs.sleepHours < sleepTargetMin
          ? `Thiếu khoảng ${((sleepTargetMin - inputs.sleepHours) * 7).toFixed(1)} giờ ngủ mỗi tuần so với chuẩn lứa tuổi`
          : `Đạt thời lượng ngủ khuyến nghị cho nhóm ${isTeen ? 'thanh thiếu niên' : 'người lớn'}`,
      advice:
        sleepScore < 25
          ? 'Nhịp ngủ của bạn tương đối đều đặn và đủ giờ. Giữ giờ thức dậy cố định cả cuối tuần để ổn định đồng hồ sinh học.'
          : `Đặt báo thức đi ngủ lúc ${isTeen ? '22:30' : '23:00'} và rời màn hình 45–60 phút trước khi ngủ để cơ thể tiết melatonin tự nhiên.`,
      citationOrg: 'NSF & CDC (2022)',
      citationTitle: 'Consensus Sleep Duration Recommendations',
      citationDetail: isTeen
        ? 'National Sleep Foundation và CDC khuyến nghị thanh thiếu niên 14–17 tuổi ngủ 8–10 giờ mỗi đêm để hỗ trợ trí nhớ, tăng trưởng và ổn định cảm xúc.'
        : 'Người trưởng thành cần 7–9 giờ ngủ mỗi đêm. Ngủ thiếu kéo dài làm tăng nguy cơ giảm tập trung, rối loạn chuyển hóa và suy giảm miễn dịch.',
      citationYear: '2022',
      citationUrl: 'https://www.cdc.gov/sleep/about/index.html',
      recommendedPatch: {
        bedtimeHour: isTeen ? 22.5 : 23.0,
        sleepHours: isTeen ? 8.5 : 7.5,
      },
      recommendedLabel: isTeen ? 'Ngủ 22:30 (8.5 giờ)' : 'Ngủ 23:00 (7.5 giờ)',
      weight: 0.22,
    },
    {
      id: 'screen',
      key: 'screenHours',
      label: 'Màn hình giải trí',
      shortLabel: 'Màn hình',
      category: 'Sức khỏe',
      score: screenScore,
      level: classifyRisk(screenScore),
      levelLabel: RISK_LEVEL_META[classifyRisk(screenScore)].label,
      currentDisplay: `${inputs.screenHours.toFixed(1)} giờ/ngày`,
      benchmarkDisplay: '≤ 2.0 giờ/ngày',
      impactSummary: `≈ ${(inputs.screenHours * 7).toFixed(0)} giờ/tuần (${Math.round(inputs.screenHours * 365)} giờ/năm) giải trí trước màn hình`,
      advice:
        screenScore < 25
          ? 'Thời gian giải trí trước màn hình hợp lý. Vẫn nên áp dụng quy tắc 20-20-20 để bảo vệ điều tiết mắt.'
          : 'Áp dụng quy tắc 20-20-20 (mỗi 20 phút nhìn xa 6 m trong 20 giây) và bật giới hạn ứng dụng giải trí để cắt xuống ≤ 2 giờ/ngày.',
      citationOrg: 'AAP & CSEP (2020)',
      citationTitle: '24-Hour Movement & Media Guidelines',
      citationDetail: 'Các hướng dẫn vận động 24 giờ khuyến nghị giới hạn thời gian màn hình giải trí không quá 2 giờ/ngày nhằm giảm nguy cơ mỏi mắt, ít vận động và rối loạn giấc ngủ.',
      citationYear: '2020',
      citationUrl: 'https://csepguidelines.ca/',
      recommendedPatch: { screenHours: 2.0 },
      recommendedLabel: 'Giảm còn 2.0 giờ/ngày',
      weight: 0.14,
    },
    {
      id: 'exercise',
      key: 'exerciseMinutes',
      label: 'Vận động thể chất',
      shortLabel: 'Vận động',
      category: 'Sức khỏe',
      score: exerciseScore,
      level: classifyRisk(exerciseScore),
      levelLabel: RISK_LEVEL_META[classifyRisk(exerciseScore)].label,
      currentDisplay: `${inputs.exerciseMinutes} phút/tuần`,
      benchmarkDisplay: `≥ ${exerciseTarget} phút/tuần`,
      impactSummary:
        inputs.exerciseMinutes < exerciseTarget
          ? `Còn thiếu ${exerciseTarget - inputs.exerciseMinutes} phút/tuần (~${Math.ceil((exerciseTarget - inputs.exerciseMinutes) / 7)} phút/ngày)`
          : `Vượt mục tiêu ${inputs.exerciseMinutes - exerciseTarget} phút/tuần`,
      advice:
        exerciseScore < 25
          ? 'Bạn đang duy trì mức vận động tích cực. Hãy kết hợp bài tập tim mạch và giãn cơ/tăng sức bền 2 ngày mỗi tuần.'
          : isTeen
            ? 'Thanh thiếu niên nên vận động trung bình 60 phút/ngày. Bạn có thể chia nhỏ: đi bộ/đạp xe đi học + 30 phút chơi thể thao buổi chiều.'
            : 'Chia nhỏ 150 phút/tuần thành 5 buổi × 30 phút đi bộ nhanh, đạp xe hoặc tập sức bền tại nhà để dễ duy trì.',
      citationOrg: 'WHO (2020)',
      citationTitle: 'Guidelines on Physical Activity and Sedentary Behaviour',
      citationDetail: isTeen
        ? 'WHO khuyến nghị trẻ em và thanh thiếu niên (5–17 tuổi) thực hiện trung bình ít nhất 60 phút/ngày hoạt động thể chất cường độ vừa đến mạnh.'
        : 'WHO khuyến nghị người lớn vận động hiếu khí cường độ vừa từ 150–300 phút/tuần để giảm rủi ro bệnh tim mạch, tiểu đường và cải thiện sức khỏe tinh thần.',
      citationYear: '2020',
      citationUrl: 'https://www.who.int/publications/i/item/9789240015128',
      recommendedPatch: { exerciseMinutes: exerciseTarget },
      recommendedLabel: `Tăng lên ${exerciseTarget} phút/tuần`,
      weight: 0.16,
    },
    {
      id: 'plastic',
      key: 'plasticPerDay',
      label: 'Nhựa dùng một lần',
      shortLabel: 'Rác nhựa',
      category: 'Môi trường',
      score: plasticScore,
      level: classifyRisk(plasticScore),
      levelLabel: RISK_LEVEL_META[classifyRisk(plasticScore)].label,
      currentDisplay: `${inputs.plasticPerDay} cái/ngày`,
      benchmarkDisplay: '0 cái/ngày (lý tưởng)',
      impactSummary: `${plasticItemsPerYear.toLocaleString('vi-VN')} chai/ly mỗi năm · ≈ ${plasticKgPerYear} kg nhựa · ≈ ${co2KgPerYear} kg CO₂e`,
      advice:
        plasticScore < 25
          ? 'Tác động rác thải nhựa ở mức rất thấp. Tiếp tục mang theo bình nước cá nhân và từ chối ống hút/ly nhựa dùng một lần.'
          : `Chỉ cần mang theo bình nước inox hoặc ly cá nhân, bạn có thể cắt giảm ~${plasticKgPerYear} kg rác nhựa và ~${co2KgPerYear} kg CO₂e mỗi năm.`,
      citationOrg: 'UNEP (2023)',
      citationTitle: 'Turning off the Tap: End Plastic Pollution',
      citationDetail: 'Chương trình Môi trường Liên Hợp Quốc (UNEP) nhấn mạnh cắt giảm sản phẩm nhựa dùng một lần là giải pháp nhanh nhất để giảm rác thải nhựa rò rỉ ra đại dương và khí thải vòng đời.',
      citationYear: '2023',
      citationUrl: 'https://www.unep.org/resources/turning-off-tap-end-plastic-pollution-create-circular-economy',
      recommendedPatch: { plasticPerDay: 0 },
      recommendedLabel: 'Chuyển về 0 cái/ngày',
      weight: 0.16,
    },
    {
      id: 'water',
      key: 'waterLiters',
      label: 'Uống nước lọc',
      shortLabel: 'Nước lọc',
      category: 'Sức khỏe',
      score: waterScore,
      level: classifyRisk(waterScore),
      levelLabel: RISK_LEVEL_META[classifyRisk(waterScore)].label,
      currentDisplay: `${inputs.waterLiters.toFixed(1)} lít/ngày`,
      benchmarkDisplay: `${waterTarget.toFixed(1)}–2.5 lít/ngày`,
      impactSummary:
        inputs.waterLiters < waterTarget
          ? `Thiếu khoảng ${(waterTarget - inputs.waterLiters).toFixed(1)} lít (~${Math.ceil(((waterTarget - inputs.waterLiters) * 1000) / 250)} ly 250 ml) mỗi ngày`
          : 'Lượng nước lọc cung cấp đầy đủ cho hoạt động trao đổi chất cơ bản',
      advice:
        waterScore < 25
          ? 'Lượng nước lọc hàng ngày đạt mức khuyến nghị. Tăng nhẹ thêm 300–500 ml vào những ngày trời nóng hoặc tập thể thao.'
          : `Đặt một bình 500 ml ngay trên bàn học/làm việc và uống đều 4 lượt trong ngày để đạt mốc ${waterTarget.toFixed(1)} lít/ngày.`,
      citationOrg: 'Harvard T.H. Chan / EFSA',
      citationTitle: 'Healthy Beverage Guidelines',
      citationDetail: 'Nước lọc là nguồn bù dịch tối ưu nhất không chứa calo. Thiếu nước nhẹ có thể gây đau đầu, giảm khả năng tập trung và tăng cảm giác thèm đồ uống ngọt.',
      citationYear: '2021',
      citationUrl: 'https://nutritionsource.hsph.harvard.edu/water/',
      recommendedPatch: { waterLiters: waterTarget },
      recommendedLabel: `Tăng lên ${waterTarget.toFixed(1)} lít/ngày`,
      weight: 0.10,
    },
  ];

  const overallScore = Math.round(
    clamp(
      habits.reduce((sum, h) => sum + h.score * h.weight, 0),
      0,
      100
    )
  );
  const overallLevel = classifyRisk(overallScore);

  const safeCount = habits.filter((h) => h.level === 'safe').length;
  const warningCount = habits.filter((h) => h.level === 'mild' || h.level === 'moderate').length;
  const highRiskCount = habits.filter((h) => h.level === 'high').length;

  let overallMessage = '';
  if (overallLevel === 'safe') {
    overallMessage =
      'Thói quen hàng ngày của bạn đang rất cân bằng và thân thiện với môi trường. Hãy tiếp tục duy trì các ngưỡng tích cực này.';
  } else if (overallLevel === 'mild') {
    overallMessage =
      'Nền tảng sức khỏe khá tốt nhưng có 1–2 yếu tố tiệm cận ngưỡng cảnh báo. Chỉ cần điều chỉnh nhỏ cũng sẽ hạ đáng kể điểm rủi ro.';
  } else if (overallLevel === 'moderate') {
    overallMessage =
      'Một số thói quen đang vượt ngưỡng khuyến nghị của WHO / NSF / UNEP. Ưu tiên thay đổi nhóm yếu tố có điểm rủi ro cao nhất trước.';
  } else {
    overallMessage =
      'Nhiều thói quen đồng thời nằm trong vùng cảnh báo cao. Nên lập kế hoạch điều chỉnh ngay trong tuần này và theo dõi tiến bộ.';
  }

  return {
    overallScore,
    overallLevel,
    overallLabel: RISK_LEVEL_META[overallLevel].label,
    overallMessage,
    sugarGramsPerWeek,
    sugarTeaspoonsPerWeek,
    plasticItemsPerYear,
    plasticKgPerYear,
    co2KgPerYear,
    habits,
    safeCount,
    warningCount,
    highRiskCount,
  };
}
