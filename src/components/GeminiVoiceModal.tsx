import { useEffect, useState } from 'react';
import {
  X,
  Volume2,
  Eye,
  EyeOff,
  Check,
  Trash2,
  ExternalLink,
  Square,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import {
  clearGeminiApiKey,
  getGeminiApiKey,
  getGeminiVoice,
  getSpeechSpeed,
  setGeminiApiKey,
  setGeminiVoice,
  setSpeechSpeed,
  speakVietnamese,
  stopSpeaking,
  type GeminiVoiceOption,
  type SpeechSpeedOption,
} from '../services/speechService';

interface GeminiVoiceModalProps {
  onClose: () => void;
  onStatusChange: () => void;
}

const TEST_PHRASE =
  'Xin chào bà con An Phú Đông! Lá Chắn Số luôn đồng hành giữ tiền an toàn cho gia đình mình.';

export function GeminiVoiceModal({
  onClose,
  onStatusChange,
}: GeminiVoiceModalProps) {
  const [apiKey, setApiKey] = useState(() => getGeminiApiKey());
  const [voice, setVoice] = useState<GeminiVoiceOption>(() => getGeminiVoice());
  const [speed, setSpeed] = useState<SpeechSpeedOption>(() => getSpeechSpeed());
  const [showKey, setShowKey] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

  const handleSave = () => {
    setGeminiApiKey(apiKey);
    setGeminiVoice(voice);
    setSpeechSpeed(speed);
    setErrorMsg(null);
    setSavedNotice(true);
    onStatusChange();
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleClear = () => {
    clearGeminiApiKey();
    setApiKey('');
    setErrorMsg(null);
    onStatusChange();
  };

  const handleTestVoice = () => {
    if (isTesting || isLoading) {
      stopSpeaking();
      setIsTesting(false);
      setIsLoading(false);
      return;
    }

    setGeminiApiKey(apiKey);
    setGeminiVoice(voice);
    setSpeechSpeed(speed);
    onStatusChange();
    setErrorMsg(null);

    const res = speakVietnamese(
      TEST_PHRASE,
      () => {
        setIsTesting(false);
        setIsLoading(false);
      },
      (msg) => {
        setIsTesting(false);
        setIsLoading(false);
        setErrorMsg(msg);
      },
      (loading) => setIsLoading(loading)
    );

    if (res.supported) {
      setIsTesting(true);
    } else if (res.reason) {
      setErrorMsg(res.reason);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-modal-title"
      onClick={() => {
        stopSpeaking();
        onClose();
      }}
    >
      <div
        className="w-full max-w-lg rounded-3xl bg-white p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
              <Volume2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3
                id="voice-modal-title"
                className="text-lg font-extrabold text-[#0F294A]"
              >
                Cài đặt Giọng đọc AI (Gemini)
              </h3>
              <p className="text-xs text-slate-500">
                Giọng tiếng Việt tự nhiên, ấm áp cho cô chú lớn tuổi dễ nghe
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              onClose();
            }}
            aria-label="Đóng cài đặt giọng đọc"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {/* Nhập Gemini API Key */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="gemini-key-input"
                className="text-xs font-bold text-[#0F294A] sm:text-sm"
              >
                Gemini API Key
              </label>
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline"
              >
                <span>Lấy khóa tại Google AI Studio</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            <div className="relative mt-1.5">
              <input
                id="gemini-key-input"
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Dán mã AIza... vào đây"
                className="min-h-[46px] w-full rounded-2xl border border-slate-300 bg-slate-50 py-2.5 pl-3.5 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                aria-label={showKey ? 'Ẩn khóa' : 'Hiện khóa'}
                className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200"
              >
                {showKey ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Chọn giọng đọc */}
          <div>
            <p className="text-xs font-bold text-[#0F294A] sm:text-sm">
              Chọn giọng đọc
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2.5">
              {[
                { id: 'Kore' as GeminiVoiceOption, label: 'Giọng nữ ấm áp', sub: 'Kore' },
                { id: 'Puck' as GeminiVoiceOption, label: 'Giọng nam rõ ràng', sub: 'Puck' },
              ].map((opt) => {
                const active = voice === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setVoice(opt.id)}
                    className={`rounded-2xl border p-3 text-left transition ${
                      active
                        ? 'border-[#0F294A] bg-blue-50/70 ring-1 ring-[#0F294A]'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-sm font-bold text-[#0F294A]">{opt.label}</p>
                    <p className="text-[11px] font-medium text-slate-500">
                      Giọng {opt.sub}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chọn tốc độ đọc */}
          <div>
            <p className="text-xs font-bold text-[#0F294A] sm:text-sm">
              Tốc độ đọc
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {[
                { value: 0.9 as SpeechSpeedOption, label: 'Chậm (0.9x)' },
                { value: 1.1 as SpeechSpeedOption, label: 'Vừa (1.1x)' },
                { value: 1.3 as SpeechSpeedOption, label: 'Nhanh (1.3x)' },
              ].map((opt) => {
                const active = speed === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setSpeed(opt.value);
                      setSpeechSpeed(opt.value);
                    }}
                    className={`min-h-[42px] rounded-2xl border px-2 py-2 text-xs font-bold transition ${
                      active
                        ? 'border-[#0F294A] bg-blue-50/70 text-[#0F294A] ring-1 ring-[#0F294A]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cam kết bảo mật khóa */}
          <div className="flex items-start gap-2 rounded-2xl bg-emerald-50 p-3 text-xs text-emerald-950">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>
              Nếu bạn đã cài <code>GEMINI_API_KEY</code> trên Vercel thì mọi điện thoại mở web đều tự nghe được giọng truyền cảm tốc độ nhanh <strong>gemini-3.8-flash-lite-tts</strong> mà không cần nhập khóa ở đây.
            </span>
          </div>

          {errorMsg && (
            <p className="rounded-2xl bg-red-50 p-3 text-xs font-bold text-red-700">
              {errorMsg}
            </p>
          )}

          {savedNotice && (
            <p className="flex items-center gap-1.5 rounded-2xl bg-emerald-50 p-3 text-xs font-bold text-emerald-800">
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Đã lưu cài đặt giọng đọc Gemini!</span>
            </p>
          )}

          {/* Nút hành động */}
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[#0F294A] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#173A6B]"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Lưu cài đặt</span>
            </button>

            <button
              type="button"
              onClick={handleTestVoice}
              className={`inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-2xl px-4 py-2.5 text-sm font-bold transition ${
                isTesting || isLoading
                  ? 'bg-red-600 text-white'
                  : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
              }`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Đang tạo giọng...</span>
                </>
              ) : isTesting ? (
                <>
                  <Square className="h-4 w-4" aria-hidden="true" />
                  <span>Dừng thử</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  <span>Nghe thử ngay</span>
                </>
              )}
            </button>

            {apiKey && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Xóa Gemini API Key"
                className="inline-flex min-h-[46px] items-center justify-center rounded-2xl border border-slate-200 px-3 text-slate-500 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
