import { useMemo, useState } from 'react';
import {
  CheckSquare,
  Square,
  RotateCcw,
  PhoneCall,
  Search,
  ShieldAlert,
  AlertTriangle,
  ShieldCheck,
  SearchCheck,
} from 'lucide-react';
import type { ChecklistSign } from '../types';
import { evaluateChecklist, scanTextOrLink } from '../services/riskEngine';
import { ScamQuizCard } from './ScamQuizCard';

interface Check30sTabProps {
  signs: ChecklistSign[];
  onOpenSos: () => void;
}

const SAMPLE_SCAM_SMS =
  'Cong an phuong thong bao dinh danh VNeID cua ban bi loi. Vui long tai ung dung VNeID moi tai http://vneid-capnhat.xyz/app.apk va cung cap ma OTP de xac minh tai khoan tam giu.';

const SAMPLE_PRIZE_LINK =
  'Chuc mung ban trung thuong xe may! Bam vao https://bit.ly/nhan-qua-ngay-2026 de dong phi ho so.';

export function Check30sTab({ signs, onOpenSos }: Check30sTabProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [scanInput, setScanInput] = useState('');
  const [hasScanned, setHasScanned] = useState(false);

  const toggleSign = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const evaluation = useMemo(
    () => evaluateChecklist(selectedIds, signs),
    [selectedIds, signs]
  );

  const scanResult = useMemo(() => scanTextOrLink(scanInput), [scanInput]);

  const resultStyles = {
    safe: 'border-emerald-300 bg-safe-soft text-emerald-950',
    caution: 'border-amber-300 bg-warn-soft text-amber-950',
    warning: 'border-orange-400 bg-orange-50 text-orange-950',
    danger: 'border-danger bg-danger-soft text-red-950',
  }[evaluation.level];

  const scanStyles = {
    safe: 'border-emerald-300 bg-safe-soft text-emerald-950',
    caution: 'border-amber-300 bg-warn-soft text-amber-950',
    warning: 'border-amber-400 bg-warn-soft text-amber-950',
    danger: 'border-danger bg-danger-soft text-red-950',
  }[scanResult.level];

  return (
    <div className="space-y-8">
      {/* Banner riêng gọn nhẹ cho tab Kiểm tra 30s */}
      <div className="card-soft flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-[#0F294A] to-[#1D4ED8] p-5 text-white">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-400 text-slate-950 shadow-sm">
            <SearchCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold sm:text-2xl">
              Kiểm tra nhanh trong 30 giây
            </h1>
            <p className="mt-0.5 text-xs text-slate-200 sm:text-sm">
              Chọn nhanh dấu hiệu đang gặp hoặc dán tin nhắn/link lạ để máy kiểm tra giùm bà con.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-xl bg-white/15 px-3 py-1.5 text-xs font-bold text-white ring-1 ring-white/20">
            Đã chọn {selectedIds.length}/{signs.length}
          </span>
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#0F294A] hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Làm lại
            </button>
          )}
        </div>
      </div>

      {/* Phần A: Kiểm tra nhanh 30 giây */}
      <section aria-labelledby="check30s-heading" className="space-y-4">
        <h2 id="check30s-heading" className="sr-only">
          Danh sách dấu hiệu kiểm tra nhanh 30 giây
        </h2>

        {/* Thanh mức độ rủi ro 3 nấc trực quan */}
        <div className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-sm">
          <div
            className={`rounded-xl px-2 py-2 text-center text-xs font-bold transition ${
              evaluation.level === 'safe'
                ? 'bg-safe text-white shadow-sm'
                : 'bg-slate-100 text-slate-500'
            }`}
          >
            An toàn
          </div>
          <div
            className={`rounded-xl px-2 py-2 text-center text-xs font-bold transition ${
              evaluation.level === 'caution' || evaluation.level === 'warning'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'bg-slate-100 text-slate-500'
            }`}
          >
            Cảnh giác
          </div>
          <div
            className={`rounded-xl px-2 py-2 text-center text-xs font-bold transition ${
              evaluation.level === 'danger'
                ? 'bg-danger text-white shadow-sm'
                : 'bg-slate-100 text-slate-500'
            }`}
          >
            Nguy hiểm cao
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {signs.map((sign) => {
            const checked = selectedIds.includes(sign.id);
            return (
              <button
                key={sign.id}
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => toggleSign(sign.id)}
                className={`flex min-h-[64px] w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition ${
                  checked
                    ? sign.isCritical
                      ? 'border-danger bg-danger-soft ring-1 ring-danger'
                      : 'border-navy bg-navy/5 ring-1 ring-navy'
                    : 'border-slate-200 bg-white hover:border-navy/40'
                }`}
              >
                <span className="mt-0.5 shrink-0 text-navy">
                  {checked ? (
                    <CheckSquare
                      className={`h-6 w-6 ${
                        sign.isCritical ? 'text-danger' : 'text-navy'
                      }`}
                      aria-hidden="true"
                    />
                  ) : (
                    <Square className="h-6 w-6 text-slate-400" aria-hidden="true" />
                  )}
                </span>
                <span className="flex-1">
                  <span className="mb-1.5 flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-block rounded-lg px-2 py-0.5 text-[11px] font-extrabold ${
                        sign.isCritical
                          ? 'bg-danger-soft text-danger ring-1 ring-danger/20'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {sign.keyword}
                    </span>
                    {sign.isCritical && (
                      <span className="text-[11px] font-bold text-danger">
                        • Báo động đỏ
                      </span>
                    )}
                  </span>
                  <span className="block text-sm font-bold leading-snug text-slate-900">
                    {sign.text}
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-slate-600">
                    {sign.helper}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Hộp kết quả trực tiếp */}
        <div
          aria-live="polite"
          className={`rounded-2xl border-2 p-4 shadow-sm ${resultStyles}`}
        >
          <div className="flex items-start gap-2.5">
            {evaluation.level === 'danger' ? (
              <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-danger" aria-hidden="true" />
            ) : evaluation.level === 'safe' ? (
              <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-safe" aria-hidden="true" />
            ) : (
              <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-warn" aria-hidden="true" />
            )}
            <div className="flex-1">
              <h3 className="text-base font-bold">{evaluation.headline}</h3>
              <p className="mt-1 text-sm">{evaluation.summary}</p>
              <ul className="mt-2.5 list-disc space-y-1 pl-5 text-sm font-medium">
                {evaluation.actions.map((act, idx) => (
                  <li key={idx}>{act}</li>
                ))}
              </ul>

              {evaluation.openSosRecommended && (
                <button
                  type="button"
                  onClick={onOpenSos}
                  className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-danger px-4 py-3 text-sm font-bold text-white shadow hover:bg-danger-bright sm:w-auto"
                >
                  <PhoneCall className="h-5 w-5" aria-hidden="true" />
                  <span>Mở bảng Gọi gấp (Khóa thẻ / Báo 113)</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Phần B: Soi nhanh tin nhắn / đường link lạ */}
      <section
        aria-labelledby="scanner-heading"
        className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
      >
        <h2 id="scanner-heading" className="text-lg font-bold text-navy">
          Soi nhanh tin nhắn hoặc đường link lạ
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Dán tin nhắn hoặc đường link vừa nhận vào đây để kiểm tra ngay trên máy (không gửi đi đâu hết).
        </p>

        {/* Nút thử nhanh để bà con hoặc người báo cáo bấm thử 1 chạm */}
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setScanInput(SAMPLE_SCAM_SMS);
              setHasScanned(true);
            }}
            className="min-h-[40px] rounded-xl bg-navy/5 px-3 py-1.5 text-xs font-bold text-navy ring-1 ring-navy/15 hover:bg-navy/10"
          >
            Thử tin nhắn giả Công an
          </button>
          <button
            type="button"
            onClick={() => {
              setScanInput(SAMPLE_PRIZE_LINK);
              setHasScanned(true);
            }}
            className="min-h-[40px] rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-950 ring-1 ring-amber-200 hover:bg-amber-100"
          >
            Thử link trúng thưởng giả
          </button>
        </div>

        <textarea
          rows={3}
          value={scanInput}
          onChange={(e) => {
            setScanInput(e.target.value);
            if (!e.target.value.trim()) setHasScanned(false);
          }}
          placeholder="Dán tin nhắn hoặc đường link vào đây..."
          aria-label="Ô nhập tin nhắn hoặc đường link cần kiểm tra"
          className="mt-3 w-full rounded-2xl border border-slate-300 bg-slate-50 p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-navy focus:bg-white focus:outline-none"
        />

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setHasScanned(true)}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-bold text-white transition hover:bg-navy-light"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>Kiểm tra ngay</span>
          </button>
          {scanInput && (
            <button
              type="button"
              onClick={() => {
                setScanInput('');
                setHasScanned(false);
              }}
              className="min-h-[48px] rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Xóa chữ
            </button>
          )}
        </div>

        {hasScanned && (
          <div
            aria-live="polite"
            className={`mt-4 rounded-2xl border-2 p-4 ${scanStyles}`}
          >
            <h3 className="text-base font-bold">{scanResult.headline}</h3>
            {scanResult.reasons.length > 0 && (
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                {scanResult.reasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            )}
            <p className="mt-2.5 text-sm font-semibold">{scanResult.advice}</p>
          </div>
        )}
      </section>

      {/* Phần C: Trắc nghiệm tình huống "Thử tài né bẫy" */}
      <ScamQuizCard />
    </div>
  );
}
