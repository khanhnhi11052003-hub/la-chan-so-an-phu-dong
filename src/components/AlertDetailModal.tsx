import { useEffect, useState } from 'react';
import { X, Volume2, Square, Share2, Check, AlertCircle, Loader2 } from 'lucide-react';
import type { AlertItem } from '../types';
import {
  getSpeechSpeed,
  prefetchVietnameseSpeech,
  setSpeechSpeed,
  speakVietnamese,
  stopSpeaking,
  type SpeechSpeedOption,
} from '../services/speechService';
import { getPublicShareUrl } from '../services/dataService';

interface AlertDetailModalProps {
  alert: AlertItem;
  onClose: () => void;
}

export function AlertDetailModal({ alert, onClose }: AlertDetailModalProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoadingSpeech, setIsLoadingSpeech] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [speed, setSpeed] = useState<SpeechSpeedOption>(() => getSpeechSpeed());

  useEffect(() => {
    const firstPart = [
      alert.title,
      'Câu nhớ nhanh: ' + alert.mantra,
      'Dấu hiệu dễ thấy: ' + alert.signs.join('. '),
      'Chuyện thực tế: ' + alert.realStory,
      '3 việc cần làm ngay: ' + alert.immediateSteps.join('. '),
    ].join('. ');
    prefetchVietnameseSpeech(firstPart);
  }, [alert]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopSpeaking();
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('keydown', handleEsc);
      stopSpeaking();
    };
  }, [onClose]);

  const handleToggleSpeak = () => {
    if (isSpeaking || isLoadingSpeech) {
      stopSpeaking();
      setIsSpeaking(false);
      setIsLoadingSpeech(false);
      return;
    }

    setSpeechNotice(null);
    const fullText = [
      alert.title,
      'Câu nhớ nhanh: ' + alert.mantra,
      'Dấu hiệu dễ thấy: ' + alert.signs.join('. '),
      'Chuyện thực tế: ' + alert.realStory,
      '3 việc cần làm ngay: ' + alert.immediateSteps.join('. '),
    ].join('. ');

    const res = speakVietnamese(
      fullText,
      () => {
        setIsSpeaking(false);
        setIsLoadingSpeech(false);
      },
      (msg) => {
        setIsSpeaking(false);
        setIsLoadingSpeech(false);
        setSpeechNotice(msg);
      },
      (loading) => setIsLoadingSpeech(loading)
    );

    if (res.supported) {
      setIsSpeaking(true);
    } else if (res.reason) {
      setSpeechNotice(res.reason);
    }
  };

  const handleCopyForZalo = async () => {
    const shareText = `⚠️ CẢNH BÁO CHO GIA ĐÌNH MÌNH (Lá Chắn Số - An Phú Đông):\n\n📌 ${alert.title}\n🏷️ Từ khóa: ${alert.keywords.join(' • ')}\n💡 Nhớ kỹ: "${alert.mantra}"\n\n✅ Cách xử lý ngay:\n- ${alert.immediateSteps.join('\n- ')}\n\n👉 Xem thêm sổ tay miễn phí tại: ${getPublicShareUrl()}`;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      setSpeechNotice('Không tự sao chép được, bà con bôi đen nội dung để chép nhé.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-alert-title"
      onClick={() => {
        stopSpeaking();
        onClose();
      }}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-block rounded-lg bg-navy/10 px-2.5 py-1 text-xs font-bold text-navy">
              {alert.audienceLabel}
            </span>
            <h3
              id="modal-alert-title"
              className="mt-2 text-lg font-bold leading-snug text-navy sm:text-xl"
            >
              {alert.title}
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {alert.keywords.map((kw) => (
                <span
                  key={kw}
                  className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700"
                >
                  # {kw}
                </span>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              onClose();
            }}
            aria-label="Đóng cửa sổ"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200"
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>

        {/* Nút Nghe đọc & Chép gửi Zalo */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleToggleSpeak}
            className={`inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              isSpeaking
                ? 'bg-danger text-white'
                : 'bg-amber-100 text-amber-950 hover:bg-amber-200'
            }`}
          >
            {isLoadingSpeech ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Đang tạo giọng đọc...</span>
              </>
            ) : isSpeaking ? (
              <>
                <Square className="h-4 w-4" aria-hidden="true" />
                <span>Dừng đọc</span>
              </>
            ) : (
              <>
                <Volume2 className="h-5 w-5" aria-hidden="true" />
                <span>Nghe đọc bài này</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCopyForZalo}
            className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-100 px-4 py-2.5 text-sm font-bold text-emerald-950 transition hover:bg-emerald-200"
          >
            {copied ? (
              <>
                <Check className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                <span>Đã chép! Dán gửi Zalo ngay</span>
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4" aria-hidden="true" />
                <span>Chép tin gửi Zalo gia đình</span>
              </>
            )}
          </button>

          {/* Chỉnh tốc độ đọc ngay tại bài */}
          <div
            className="flex min-h-[46px] items-center rounded-xl bg-slate-100 p-1"
            role="group"
            aria-label="Chỉnh tốc độ đọc"
          >
            {([0.9, 1.1, 1.3] as SpeechSpeedOption[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setSpeed(s);
                  setSpeechSpeed(s);
                }}
                className={`min-h-[38px] rounded-lg px-2.5 text-xs font-extrabold transition ${
                  speed === s
                    ? 'bg-white text-[#0F294A] shadow-sm'
                    : 'text-slate-600 hover:text-[#0F294A]'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>

        {speechNotice && (
          <div className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs font-medium text-amber-900 ring-1 ring-amber-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{speechNotice}</span>
          </div>
        )}

        {/* Nội dung 3 phần rõ ràng */}
        <div className="mt-5 space-y-4">
          <div className="rounded-2xl bg-navy/5 p-4 ring-1 ring-navy/15">
            <p className="text-xs font-bold uppercase tracking-wide text-navy">
              Câu nhớ nằm lòng
            </p>
            <p className="mt-1 text-base font-bold text-navy">{alert.mantra}</p>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-warn-soft p-4">
            <h4 className="text-sm font-bold text-warn">1. Dấu hiệu dễ thấy</h4>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-800">
              {alert.signs.map((sign, i) => (
                <li key={i}>{sign}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <h4 className="text-sm font-bold text-navy">
              2. Chuyện thực tế quanh mình
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
              {alert.realStory}
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-safe-soft p-4">
            <h4 className="text-sm font-bold text-safe">3. 3 việc cần làm ngay</h4>
            <ol className="mt-2.5 space-y-2 text-sm font-medium leading-relaxed text-slate-800">
              {alert.immediateSteps.map((step, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-safe text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <p className="mt-4 text-xs text-slate-500">
          Nguồn tham khảo: {alert.source} (Cập nhật {alert.updatedAt})
        </p>
      </div>
    </div>
  );
}
