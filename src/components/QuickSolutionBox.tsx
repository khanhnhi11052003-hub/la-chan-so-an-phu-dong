import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  X,
  PhoneCall,
  Volume2,
  Square,
  Zap,
  ShieldAlert,
  CheckCircle2,
  SearchCheck,
  Loader2,
} from 'lucide-react';
import type { AlertItem, SkillItem } from '../types';
import {
  findQuickSolutions,
  QUICK_CHIPS,
  type QuickSolution,
} from '../services/quickHelpService';
import {
  getSpeechSpeed,
  setSpeechSpeed,
  speakVietnamese,
  stopSpeaking,
  type SpeechSpeedOption,
} from '../services/speechService';

interface QuickSolutionBoxProps {
  alerts: AlertItem[];
  skills: SkillItem[];
  onOpenSos: () => void;
  onGoToCheck: () => void;
}

export function QuickSolutionBox({
  alerts,
  skills,
  onOpenSos,
  onGoToCheck,
}: QuickSolutionBoxProps) {
  const [query, setQuery] = useState('');
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);
  const [speed, setSpeed] = useState<SpeechSpeedOption>(() => getSpeechSpeed());

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  const cycleSpeed = () => {
    const next: SpeechSpeedOption = speed === 0.9 ? 1.1 : speed === 1.1 ? 1.3 : 0.9;
    setSpeed(next);
    setSpeechSpeed(next);
  };

  const solutions = useMemo(
    () => findQuickSolutions(query, alerts, skills),
    [query, alerts, skills]
  );

  const handleToggleSpeak = (sol: QuickSolution) => {
    if (speakingId === sol.id || loadingId === sol.id) {
      stopSpeaking();
      setSpeakingId(null);
      setLoadingId(null);
      return;
    }

    setSpeechNotice(null);
    const fullText = [
      sol.title,
      sol.oneLineAnswer,
      'Cách xử lý ngay: ' + sol.steps.join('. '),
    ].join('. ');

    const res = speakVietnamese(
      fullText,
      () => {
        setSpeakingId(null);
        setLoadingId(null);
      },
      (msg) => {
        setSpeakingId(null);
        setLoadingId(null);
        setSpeechNotice(msg);
      },
      (loading) => setLoadingId(loading ? sol.id : null)
    );

    if (res.supported) {
      setSpeakingId(sol.id);
    } else if (res.reason) {
      setSpeechNotice(res.reason);
    }
  };

  return (
    <section
      aria-labelledby="quick-help-heading"
      className="card-soft rounded-[28px] bg-white p-5 sm:p-6"
    >
      <div className="flex items-center gap-2.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
          <Zap className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h2
            id="quick-help-heading"
            className="text-lg font-extrabold text-[#0F294A] sm:text-xl"
          >
            Gặp chuyện nghi ngờ? Gõ nhanh để xem cách xử lý liền
          </h2>
          <p className="text-xs text-slate-600 sm:text-sm">
            Gõ vài chữ (có dấu hay không dấu đều được) hoặc bấm nút gợi ý bên dưới.
          </p>
        </div>
      </div>

      {/* Ô tìm kiếm lớn, dễ bấm */}
      <div className="relative mt-4">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (speakingId) {
              stopSpeaking();
              setSpeakingId(null);
            }
          }}
          placeholder="Gõ nhanh: giả công an, lỡ chuyển tiền, bill giả, phòng trọ..."
          aria-label="Tìm nhanh tình huống để nhận giải pháp ngay"
          className="min-h-[52px] w-full rounded-2xl border-2 border-slate-200 bg-slate-50 py-3 pl-12 pr-11 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              stopSpeaking();
              setSpeakingId(null);
            }}
            aria-label="Xóa chữ đang tìm"
            className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-slate-200 text-slate-700 hover:bg-slate-300"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* 6 nút tình huống hay gặp nhất */}
      <div className="mt-3 flex flex-wrap gap-2">
        {QUICK_CHIPS.map((chip) => {
          const active = query.trim().toLowerCase() === chip.toLowerCase();
          return (
            <button
              key={chip}
              type="button"
              onClick={() => setQuery(active ? '' : chip)}
              className={`min-h-[38px] whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                active
                  ? 'bg-[#0F294A] text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700'
              }`}
            >
              {chip}
            </button>
          );
        })}
      </div>

      {/* Kết quả giải pháp tức thì (chia 2 cột song song trên màn hình rộng) */}
      {query.trim().length > 0 && (
        <div
          className={`mt-5 ${
            solutions.length > 1 ? 'grid gap-4 md:grid-cols-2' : 'space-y-3'
          }`}
          aria-live="polite"
        >
          {solutions.length === 0 ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
              <p className="font-bold">
                Chưa có sẵn tình huống "{query}" trong danh sách nhanh.
              </p>
              <p className="mt-1 text-xs">
                Bà con bấm kiểm tra 30 giây hoặc mở bảng Gọi gấp để được hướng dẫn ngay nhé!
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onGoToCheck}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#0F294A] px-4 py-2 text-xs font-bold text-white"
                >
                  <SearchCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Kiểm tra 30 giây</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenSos}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white"
                >
                  <PhoneCall className="h-4 w-4" aria-hidden="true" />
                  <span>Mở bảng Gọi gấp</span>
                </button>
              </div>
            </div>
          ) : (
            solutions.map((sol) => {
              const isSos = sol.urgency === 'sos';
              const isHigh = sol.urgency === 'high';
              const isSpeaking = speakingId === sol.id;

              const boxTheme = isSos
                ? 'border-red-500 bg-red-50/70'
                : isHigh
                  ? 'border-amber-400 bg-amber-50/60'
                  : 'border-blue-300 bg-blue-50/60';

              return (
                <div
                  key={sol.id}
                  className={`flex h-full flex-col justify-between rounded-2xl border-2 p-4 sm:p-5 ${boxTheme}`}
                >
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      {isSos || isHigh ? (
                        <ShieldAlert
                          className={`mt-0.5 h-6 w-6 shrink-0 ${
                            isSos ? 'text-red-600' : 'text-amber-700'
                          }`}
                          aria-hidden="true"
                        />
                      ) : (
                        <CheckCircle2
                          className="mt-0.5 h-6 w-6 shrink-0 text-blue-700"
                          aria-hidden="true"
                        />
                      )}
                      <div>
                        <p className="text-[11px] font-extrabold uppercase tracking-wide text-slate-600">
                          {isSos
                            ? 'Giải pháp khẩn cấp'
                            : isHigh
                              ? 'Cách xử lý ngay'
                              : 'Hướng dẫn nhanh'}
                        </p>
                        <h3 className="text-base font-extrabold text-[#0F294A]">
                          {sol.title}
                        </h3>
                      </div>
                    </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={cycleSpeed}
                          title="Đổi tốc độ đọc"
                          className="min-h-[38px] rounded-xl bg-white px-2.5 py-1.5 text-xs font-extrabold text-[#0F294A] shadow-sm hover:bg-slate-100"
                        >
                          {speed}x
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleSpeak(sol)}
                          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold shadow-sm transition ${
                            isSpeaking
                              ? 'bg-red-600 text-white'
                              : 'bg-white text-[#0F294A] hover:bg-slate-100'
                          }`}
                        >
                          {loadingId === sol.id ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              <span>Đang tạo giọng...</span>
                            </>
                          ) : isSpeaking ? (
                            <>
                              <Square className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Dừng đọc</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="h-4 w-4 text-blue-700" aria-hidden="true" />
                              <span>Nghe đọc nhanh</span>
                            </>
                          )}
                        </button>
                      </div>
                  </div>

                  <p className="mt-3 rounded-xl bg-white p-3 text-sm font-extrabold text-[#0F294A] shadow-sm">
                    {sol.oneLineAnswer}
                  </p>

                  <ol className="mt-3 space-y-2">
                    {sol.steps.map((step, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm font-medium leading-relaxed text-slate-800"
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${
                            isSos ? 'bg-red-600' : 'bg-[#0F294A]'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                    </ol>
                  </div>

                  {sol.showSosButton && (
                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={onOpenSos}
                        className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-red-700"
                      >
                        <PhoneCall className="h-4 w-4" aria-hidden="true" />
                        <span>Mở bảng Gọi gấp (113 / Khóa thẻ)</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}

          {speechNotice && (
            <p className="text-xs font-medium text-amber-800">{speechNotice}</p>
          )}
        </div>
      )}
    </section>
  );
}
