import { useState } from 'react';
import { Bookmark, Check, Copy, ExternalLink, Trash2 } from 'lucide-react';
import {
  AssessmentSummary,
  HabitInputs,
  RISK_LEVEL_META,
  SCIENTIFIC_SOURCES,
  SavedAssessment,
} from '../data/habitsData';
import { HistoryTrendChart } from './HistoryTrendChart';

interface HistoryAndSourcesProps {
  inputs: HabitInputs;
  summary: AssessmentSummary;
  history: SavedAssessment[];
  onSaveCurrent: (note: string) => void;
  onLoadRecord: (record: SavedAssessment) => void;
  onDeleteRecord: (id: string) => void;
  onClearHistory: () => void;
  onCopyReport: () => void;
  copied: boolean;
}

export function HistoryAndSources({
  summary,
  history,
  onSaveCurrent,
  onLoadRecord,
  onDeleteRecord,
  onClearHistory,
  onCopyReport,
  copied,
}: HistoryAndSourcesProps) {
  const [noteInput, setNoteInput] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const label = noteInput.trim() || `Lần ${history.length + 1}`;
    onSaveCurrent(label);
    setNoteInput('');
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  return (
    <div className="space-y-12">
      {/* History & Comparison Section */}
      <section id="history" className="scroll-mt-24 bg-white border border-[#E2E8F0] rounded-lg p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[#0F172A]">
              Lưu kết quả &amp; theo dõi tiến bộ
            </h2>
            <p className="text-sm text-[#475569] mt-1">
              Dữ liệu được lưu ngay trên trình duyệt để bạn so sánh các lần tự đánh giá trước và sau khi thay đổi thói quen.
            </p>
          </div>
          <button
            type="button"
            onClick={onCopyReport}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#0F172A] bg-[#F8FAFC] border border-[#CBD5E1] rounded-md hover:bg-[#F1F5F9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#0F766E]" />
                Đã sao chép báo cáo
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Sao chép tóm tắt
              </>
            )}
          </button>
        </div>

        {/* Save form */}
        <form onSubmit={handleSave} className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <input
            type="text"
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            placeholder="Ghi chú lần đánh giá (vd: Tuần 1, Sau khi giảm trà sữa...)"
            maxLength={60}
            className="flex-1 px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] bg-[#F8FAFC] border border-[#CBD5E1] rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F766E]/30 focus:border-[#0F766E]"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0F766E] rounded-md hover:bg-[#115E59] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {savedNotice ? (
              <>
                <Check className="w-4 h-4" />
                Đã lưu ({summary.overallScore}/100)
              </>
            ) : (
              <>
                <Bookmark className="w-4 h-4" />
                Lưu lần đánh giá này
              </>
            )}
          </button>
        </form>

        {/* Trend chart when >= 2 records */}
        {history.length >= 2 && (
          <div className="mt-6 pt-5 border-t border-[#E2E8F0]">
            <div className="text-xs font-medium text-[#475569] mb-3">
              Xu hướng điểm rủi ro qua các lần lưu (càng thấp càng tốt)
            </div>
            <HistoryTrendChart records={history} />
          </div>
        )}

        {/* Saved table */}
        <div className="mt-6">
          {history.length === 0 ? (
            <div className="py-8 text-center text-sm text-[#64748B] border border-dashed border-[#CBD5E1] rounded-md bg-[#F8FAFC]">
              Chưa có bản ghi nào. Nhấn &ldquo;Lưu lần đánh giá này&rdquo; để bắt đầu so sánh sự thay đổi qua từng tuần.
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-[#64748B]">
                  Đã lưu {history.length} bản ghi trên thiết bị này
                </span>
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="text-xs font-medium text-[#64748B] hover:text-[#B91C1C] transition-colors cursor-pointer"
                >
                  Xóa toàn bộ
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse min-w-[600px]">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-xs text-[#64748B]">
                      <th className="py-2.5 pr-4 font-medium">Ghi chú</th>
                      <th className="py-2.5 px-4 font-medium">Thời gian</th>
                      <th className="py-2.5 px-4 font-medium text-right">Điểm rủi ro</th>
                      <th className="py-2.5 px-4 font-medium">Phân loại</th>
                      <th className="py-2.5 px-4 font-medium text-right">Đường/tuần</th>
                      <th className="py-2.5 px-4 font-medium text-right">Nhựa/năm</th>
                      <th className="py-2.5 pl-4 font-medium text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {history.map((record) => {
                      const meta = RISK_LEVEL_META[record.overallLevel];
                      return (
                        <tr key={record.id} className="hover:bg-[#F8FAFC] transition-colors">
                          <td className="py-3 pr-4 font-medium text-[#0F172A]">{record.note}</td>
                          <td className="py-3 px-4 font-mono text-xs text-[#64748B] tabular-nums whitespace-nowrap">
                            {record.timestamp}
                          </td>
                          <td className="py-3 px-4 font-mono text-sm font-semibold text-[#0F172A] tabular-nums text-right">
                            {record.overallScore}/100
                          </td>
                          <td className={`py-3 px-4 text-xs font-medium whitespace-nowrap ${meta.textClass}`}>
                            <span aria-hidden="true" className="font-mono mr-1">
                              {meta.symbol}
                            </span>
                            {record.overallLabel}
                          </td>
                          <td className="py-3 px-4 font-mono text-xs text-[#334155] tabular-nums text-right">
                            {record.sugarGramsPerWeek} g
                          </td>
                          <td className="py-3 px-4 font-mono text-xs text-[#334155] tabular-nums text-right">
                            {record.plasticKgPerYear} kg
                          </td>
                          <td className="py-3 pl-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => onLoadRecord(record)}
                              className="text-xs font-medium text-[#0F766E] hover:underline mr-3 cursor-pointer"
                            >
                              Mở lại
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteRecord(record.id)}
                              aria-label={`Xóa bản ghi ${record.note}`}
                              className="inline-flex items-center text-[#64748B] hover:text-[#B91C1C] transition-colors cursor-pointer align-middle"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Scientific Database Reference Table */}
      <section id="sources" className="scroll-mt-24">
        <div className="mb-5">
          <h2 className="text-2xl font-semibold tracking-tight text-[#0F172A]">
            Cơ sở dữ liệu &amp; ngưỡng khoa học
          </h2>
          <p className="text-sm text-[#475569] mt-1 max-w-[70ch]">
            Bảng tổng hợp các ngưỡng tham chiếu và giả định quy đổi được sử dụng trong mô hình tính điểm rủi ro của ứng dụng.
          </p>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse min-w-[720px]">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs text-[#475569]">
                  <th className="py-3 px-5 font-semibold">Yếu tố</th>
                  <th className="py-3 px-5 font-semibold">Ngưỡng khuyến nghị</th>
                  <th className="py-3 px-5 font-semibold">Cách quy đổi dữ liệu</th>
                  <th className="py-3 px-5 font-semibold">Nguồn trích dẫn</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {SCIENTIFIC_SOURCES.map((src) => (
                  <tr key={src.id} className="align-top hover:bg-[#F8FAFC]/70 transition-colors">
                    <td className="py-3.5 px-5 font-medium text-[#0F172A] whitespace-nowrap">
                      {src.topic}
                    </td>
                    <td className="py-3.5 px-5 text-[#334155] text-xs leading-relaxed">
                      {src.threshold}
                    </td>
                    <td className="py-3.5 px-5 text-[#475569] text-xs leading-relaxed">
                      {src.metricUsed}
                    </td>
                    <td className="py-3.5 px-5 text-xs leading-relaxed whitespace-nowrap">
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#0F766E] hover:underline"
                      >
                        {src.org} ({src.year})
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <p className="mt-3 text-xs text-[#64748B]">
          Lưu ý khoa học: Kết quả chỉ mang tính chất tự đánh giá và giáo dục phòng ngừa thói quen, không thay thế chẩn đoán y khoa chuyên nghiệp.
        </p>
      </section>
    </div>
  );
}
