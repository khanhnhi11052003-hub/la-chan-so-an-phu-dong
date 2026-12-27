import {
  ShieldAlert,
  SearchCheck,
  Link2,
  PhoneCall,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import heroShieldImg from '../assets/hero-shield.jpg';

interface HeroBannerProps {
  onGoToAlerts: () => void;
  onGoToCheck: () => void;
  onGoToScanner: () => void;
  onOpenSos: () => void;
}

export function HeroBanner({
  onGoToAlerts,
  onGoToCheck,
  onGoToScanner,
  onOpenSos,
}: HeroBannerProps) {
  const quickActions = [
    {
      label: 'Cảnh báo mới',
      sub: '8 chiêu hay gặp',
      Icon: ShieldAlert,
      bg: 'bg-blue-50 text-blue-700',
      onClick: onGoToAlerts,
    },
    {
      label: 'Kiểm tra 30s',
      sub: 'Chấm điểm nhanh',
      Icon: SearchCheck,
      bg: 'bg-amber-50 text-amber-700',
      onClick: onGoToCheck,
    },
    {
      label: 'Soi link lạ',
      sub: 'Dán tin kiểm tra',
      Icon: Link2,
      bg: 'bg-indigo-50 text-indigo-700',
      onClick: onGoToScanner,
    },
    {
      label: 'Gọi gấp 113',
      sub: 'Khóa thẻ 24/7',
      Icon: PhoneCall,
      bg: 'bg-rose-50 text-rose-600',
      onClick: onOpenSos,
    },
  ];

  return (
    <div className="space-y-4">
      {/* Banner chính: Nền xanh navy chuyển sắc đậm tương phản cao */}
      <section className="card-soft overflow-hidden rounded-[28px] bg-gradient-to-br from-[#0F294A] via-[#173A6B] to-[#1D4ED8] p-5 text-white sm:p-7">
        <div className="grid items-center gap-6 md:grid-cols-12">
          <div className="space-y-4 md:col-span-7">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-emerald-200 ring-1 ring-white/20">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
              Sổ tay miễn phí • Xem được cả khi mất mạng
            </span>

            <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl">
              Giữ tiền an toàn cho{' '}
              <span className="text-amber-300">bà con An Phú Đông</span>
            </h1>

            {/* 3 từ khóa vàng ngắn gọn trên 1 hàng */}
            <div className="flex flex-wrap gap-2">
              {['Không chuyển vội', 'Không link lạ', 'Không mã OTP'].map((rule) => (
                <span
                  key={rule}
                  className="whitespace-nowrap rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold text-white ring-1 ring-white/20"
                >
                  {rule}
                </span>
              ))}
            </div>

            {/* 2 nút hành động đặt cạnh nhau cân đối */}
            <div className="flex flex-wrap items-center gap-3 pt-1 sm:flex-nowrap">
              <button
                type="button"
                onClick={onGoToCheck}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-amber-400 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-md transition hover:bg-amber-300 active:scale-[0.98] sm:flex-initial"
              >
                <span>Kiểm tra ngay</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onOpenSos}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-white/15 px-5 py-3 text-sm font-bold text-white ring-1 ring-white/30 transition hover:bg-white/25 sm:flex-initial"
              >
                <PhoneCall className="h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
                <span>Gọi gấp 113 / Khóa thẻ</span>
              </button>
            </div>
          </div>

          {/* Hình minh họa 3D có viền sáng nổi bật */}
          <div className="flex justify-center md:col-span-5">
            <div className="relative w-44 overflow-hidden rounded-[28px] bg-[#EFF6FF] shadow-xl ring-4 ring-white/25 sm:w-52 md:w-60">
              <img
                src={heroShieldImg}
                alt="Hình minh họa lá chắn bảo vệ điện thoại và tiền của bà con"
                className="h-auto w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4 ô chọn nhanh cân đối */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {quickActions.map(({ label, sub, Icon, bg, onClick }) => (
          <button
            key={label}
            type="button"
            onClick={onClick}
            className="card-soft card-soft-hover flex items-center gap-3 rounded-2xl bg-white p-3.5 text-left"
          >
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${bg}`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[#0F294A]">{label}</p>
              <p className="truncate text-[11px] font-medium text-slate-500">{sub}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
