import { ShieldCheck, QrCode, WifiOff, Volume2 } from 'lucide-react';
import type { FontScale, MainTab } from '../types';

interface HeaderProps {
  activeTab: MainTab;
  onTabChange: (tab: MainTab) => void;
  fontScale: FontScale;
  onFontScaleChange: (scale: FontScale) => void;
  onOpenQr: () => void;
  onOpenVoice: () => void;
  hasAiVoice: boolean;
  isOffline: boolean;
}

const FONT_OPTIONS: Array<{ value: FontScale; shortLabel: string; label: string }> = [
  { value: 'normal', shortLabel: 'A', label: 'Cỡ chữ vừa' },
  { value: 'large', shortLabel: 'A+', label: 'Cỡ chữ to' },
  { value: 'xlarge', shortLabel: 'A++', label: 'Cỡ chữ rất to' },
];

export function Header({
  activeTab,
  onTabChange,
  fontScale,
  onFontScaleChange,
  onOpenQr,
  onOpenVoice,
  hasAiVoice,
  isOffline,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
        {/* Logo & Tên app (không xuống dòng) */}
        <button
          type="button"
          onClick={() => onTabChange('alerts')}
          className="flex shrink-0 items-center gap-2.5 text-left"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F294A] to-[#1D4ED8] shadow-sm">
            <ShieldCheck className="h-6 w-6 text-amber-300" aria-hidden="true" />
          </div>
          <div className="whitespace-nowrap">
            <div className="flex items-center gap-1.5">
              <span className="text-base font-extrabold tracking-tight text-[#0F294A]">
                Lá Chắn Số
              </span>
              {isOffline && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                  <WifiOff className="h-3 w-3" aria-hidden="true" />
                  Offline
                </span>
              )}
            </div>
            <p className="text-[11px] font-semibold text-slate-500">
              An Phú Đông
            </p>
          </div>
        </button>

        {/* Tab giữa màn hình cho Desktop (1 dòng gọn) */}
        <nav
          className="hidden shrink-0 items-center gap-1 rounded-2xl bg-slate-100 p-1 md:flex"
          aria-label="Menu chính"
        >
          {[
            { id: 'alerts' as MainTab, label: 'Cảnh báo' },
            { id: 'check30s' as MainTab, label: 'Kiểm tra 30s' },
            { id: 'skills' as MainTab, label: 'Mẹo an toàn' },
            { id: 'community' as MainTab, label: 'Báo tin & QR' },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-bold transition ${
                  active
                    ? 'bg-white text-[#0F294A] shadow-sm'
                    : 'text-slate-600 hover:text-[#0F294A]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Nút chỉnh cỡ chữ & Mã QR (1 dòng gọn) */}
        <div className="flex shrink-0 items-center gap-2">
          <div
            className="flex items-center rounded-xl bg-slate-100 p-1"
            role="group"
            aria-label="Chỉnh cỡ chữ"
          >
            {FONT_OPTIONS.map((opt) => {
              const active = fontScale === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onFontScaleChange(opt.value)}
                  aria-label={opt.label}
                  aria-pressed={active}
                  className={`min-h-[34px] min-w-[34px] whitespace-nowrap rounded-lg px-2 text-xs font-extrabold transition ${
                    active
                      ? 'bg-white text-[#0F294A] shadow-sm'
                      : 'text-slate-600 hover:text-[#0F294A]'
                  }`}
                >
                  {opt.shortLabel}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenVoice}
            className="relative inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-blue-50 px-3 py-2 text-xs font-bold text-[#0F294A] ring-1 ring-blue-200 transition hover:bg-blue-100 sm:text-sm"
            aria-label="Cài đặt giọng đọc AI Gemini"
          >
            <Volume2 className="h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
            <span className="hidden lg:inline">Giọng AI</span>
            {hasAiVoice && (
              <span
                className="h-2 w-2 rounded-full bg-emerald-500"
                title="Đã bật giọng Gemini AI"
              />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenQr}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#0F294A] px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#173A6B] sm:text-sm"
            aria-label="Mở mã QR chia sẻ trang web"
          >
            <QrCode className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Mã QR</span>
          </button>
        </div>
      </div>
    </header>
  );
}
