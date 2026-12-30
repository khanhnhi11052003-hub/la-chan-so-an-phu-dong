import { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Volume2,
  Square,
  Lightbulb,
  AlertCircle,
  Wallet,
  Lock,
  Link2,
  PhoneForwarded,
  HeartHandshake,
  Home,
  ShieldCheck,
  BookOpenCheck,
  Loader2,
} from 'lucide-react';
import type { SkillItem } from '../types';
import {
  getSpeechSpeed,
  setSpeechSpeed,
  speakVietnamese,
  stopSpeaking,
  type SpeechSpeedOption,
} from '../services/speechService';

interface SkillsTabProps {
  skills: SkillItem[];
}

function getSkillVisual(iconName: string) {
  switch (iconName) {
    case 'wallet':
      return { Icon: Wallet, color: 'bg-emerald-50 text-emerald-700' };
    case 'lock':
      return { Icon: Lock, color: 'bg-blue-50 text-blue-700' };
    case 'link':
      return { Icon: Link2, color: 'bg-amber-50 text-amber-700' };
    case 'phone-forwarded':
      return { Icon: PhoneForwarded, color: 'bg-rose-50 text-rose-600' };
    case 'heart-handshake':
      return { Icon: HeartHandshake, color: 'bg-indigo-50 text-indigo-700' };
    case 'home':
      return { Icon: Home, color: 'bg-sky-50 text-sky-700' };
    default:
      return { Icon: ShieldCheck, color: 'bg-slate-100 text-slate-700' };
  }
}

export function SkillsTab({ skills }: SkillsTabProps) {
  const [openId, setOpenId] = useState<string | null>(skills[0]?.id ?? null);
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

  const toggleItem = (id: string) => {
    if (speakingId && speakingId !== id) {
      stopSpeaking();
      setSpeakingId(null);
    }
    setOpenId((prev) => (prev === id ? null : id));
  };

  const handleSpeak = (skill: SkillItem) => {
    if (speakingId === skill.id || loadingId === skill.id) {
      stopSpeaking();
      setSpeakingId(null);
      setLoadingId(null);
      return;
    }

    setSpeechNotice(null);
    const fullText = [
      skill.title,
      skill.summary,
      'Câu nhớ nhanh: ' + skill.mantra,
      'Các bước làm: ' + skill.steps.join('. '),
      'Mẹo nhỏ: ' + skill.tip,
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
      (loading) => setLoadingId(loading ? skill.id : null)
    );

    if (res.supported) {
      setSpeakingId(skill.id);
    } else if (res.reason) {
      setSpeechNotice(res.reason);
    }
  };

  return (
    <section aria-labelledby="skills-heading" className="space-y-4">
      {/* Banner riêng màu xanh ngọc cho tab Mẹo an toàn */}
      <div className="card-soft flex items-center gap-3.5 rounded-3xl bg-gradient-to-r from-[#065F46] to-[#059669] p-5 text-white">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-white ring-1 ring-white/25">
          <BookOpenCheck className="h-6 w-6" aria-hidden="true" />
        </div>
        <div>
          <h1 id="skills-heading" className="text-xl font-extrabold sm:text-2xl">
            Mẹo giữ an toàn bỏ túi
          </h1>
          <p className="mt-0.5 text-xs text-emerald-100 sm:text-sm">
            6 hướng dẫn ngắn gọn từng bước, ai cũng tự bật bảo vệ cho điện thoại và tài khoản được.
          </p>
        </div>
      </div>

      {speechNotice && (
        <div className="flex items-start gap-2 rounded-2xl bg-amber-50 p-3.5 text-xs font-medium text-amber-900 ring-1 ring-amber-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{speechNotice}</span>
        </div>
      )}

      <div className="space-y-3">
        {skills.map((skill, idx) => {
          const isOpen = openId === skill.id;
          const isSpeaking = speakingId === skill.id;
          const { Icon, color } = getSkillVisual(skill.icon);

          return (
            <div
              key={skill.id}
              className="card-soft overflow-hidden rounded-[24px] bg-white"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleItem(skill.id)}
                className="flex min-h-[76px] w-full items-center justify-between gap-3 p-4 text-left transition hover:bg-slate-50/80"
              >
                <div className="flex flex-1 items-center gap-3.5">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${color}`}
                  >
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-blue-700">
                      Mẹo {idx + 1} • {skill.audienceLabel}
                    </p>
                    <h3 className="mt-0.5 text-base font-extrabold text-[#0F294A]">
                      {skill.title}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {skill.keywords.map((kw) => (
                        <span
                          key={kw}
                          className="whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                {isOpen ? (
                  <ChevronUp className="h-6 w-6 shrink-0 text-[#0F294A]" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-6 w-6 shrink-0 text-slate-400" aria-hidden="true" />
                )}
              </button>

              {isOpen && (
                <div className="space-y-4 border-t border-slate-100 bg-slate-50/60 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-blue-50 p-3.5">
                    <p className="text-sm font-bold text-[#0F294A]">
                      "{skill.mantra}"
                    </p>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={cycleSpeed}
                        title="Đổi tốc độ đọc"
                        className="min-h-[40px] rounded-xl bg-white px-2.5 py-1.5 text-xs font-extrabold text-[#0F294A] shadow-sm hover:bg-amber-50"
                      >
                        {speed}x
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSpeak(skill)}
                        className={`inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                          isSpeaking
                            ? 'bg-red-600 text-white'
                            : 'bg-white text-[#0F294A] shadow-sm hover:bg-amber-50'
                        }`}
                      >
                        {loadingId === skill.id ? (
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
                            <span>Nghe đọc</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <ol className="space-y-2.5">
                    {skill.steps.map((step, stepIndex) => (
                      <li
                        key={stepIndex}
                        className="flex items-start gap-3 rounded-2xl bg-white p-3.5 text-sm leading-relaxed text-slate-800 shadow-sm"
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0F294A] text-xs font-bold text-white">
                          {stepIndex + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>

                  <div className="flex items-start gap-2.5 rounded-2xl bg-emerald-50 p-3.5 text-sm text-emerald-950">
                    <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
                    <div>
                      <span className="font-bold">Mẹo nhỏ: </span>
                      <span>{skill.tip}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
