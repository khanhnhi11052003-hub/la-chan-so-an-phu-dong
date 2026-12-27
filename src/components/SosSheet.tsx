import { useEffect, useState } from 'react';
import { X, Phone, ShieldAlert, Lock, MessageSquareWarning } from 'lucide-react';
import type { HotlineItem } from '../types';

interface SosSheetProps {
  hotlines: HotlineItem[];
  onClose: () => void;
}

type SosMode = 'threat' | 'transferred';

export function SosSheet({ hotlines, onClose }: SosSheetProps) {
  const [mode, setMode] = useState<SosMode>('threat');

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const policeAndReport = hotlines.filter(
    (h) => h.category === 'police' || h.category === 'report'
  );
  const banks = hotlines.filter((h) => h.category === 'bank');

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/65 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sos-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 rounded-lg bg-danger-soft px-2.5 py-1 text-xs font-bold text-danger">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              Hỗ trợ khẩn cấp 24/7
            </span>
            <h3 id="sos-title" className="mt-2 text-lg font-bold text-navy sm:text-xl">
              Bảng Gọi Gấp – Bình tĩnh xử lý ngay
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng gọi gấp"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200"
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>

        {/* 2 tình huống khẩn cấp */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMode('threat')}
            className={`min-h-[52px] rounded-xl px-3 py-2.5 text-xs font-bold transition sm:text-sm ${
              mode === 'threat'
                ? 'bg-danger text-white shadow'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Đang bị gọi hù dọa
          </button>
          <button
            type="button"
            onClick={() => setMode('transferred')}
            className={`min-h-[52px] rounded-xl px-3 py-2.5 text-xs font-bold transition sm:text-sm ${
              mode === 'transferred'
                ? 'bg-navy text-white shadow'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Lỡ chuyển tiền / lộ mã OTP
          </button>
        </div>

        {mode === 'threat' ? (
          <div className="mt-4 space-y-3">
            <div className="rounded-2xl border border-amber-200 bg-warn-soft p-3.5 text-sm text-amber-950">
              <p className="font-bold">Bà con nhớ kỹ:</p>
              <p className="mt-1">
                Cúp máy ngay, không sợ lời hù dọa. Cần xác minh hay trình báo thì gọi thẳng các số chính thức dưới đây:
              </p>
            </div>

            {policeAndReport.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 sm:flex-row sm:items-center"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    {item.category === 'report' && (
                      <MessageSquareWarning
                        className="h-4 w-4 shrink-0 text-navy"
                        aria-hidden="true"
                      />
                    )}
                    <h4 className="text-sm font-bold text-navy">{item.name}</h4>
                  </div>
                  <p className="mt-0.5 text-sm font-bold text-danger">
                    {item.displayNumber}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">{item.note}</p>
                </div>
                <a
                  href={`tel:${item.number}`}
                  className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-xl bg-danger px-4 py-2.5 text-sm font-bold text-white shadow hover:bg-danger-bright"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>Gọi {item.number}</span>
                </a>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl border-2 border-danger bg-danger-soft p-4 text-sm text-red-950">
              <p className="flex items-center gap-1.5 font-bold text-danger">
                <Lock className="h-4 w-4" aria-hidden="true" />
                3 việc làm ngay trong 60 giây đầu:
              </p>
              <ol className="mt-2 list-decimal space-y-1 pl-5 font-medium">
                <li>Bấm gọi ngay tổng đài ngân hàng bên dưới để KHÓA THẺ / KHÓA TÀI KHOẢN.</li>
                <li>Tắt Wi-Fi / 4G ngay nếu vừa lỡ cài ứng dụng lạ vào máy.</li>
                <li>Chụp màn hình tin nhắn, số tài khoản đã chuyển rồi ra Công an Phường An Phú Đông trình báo.</li>
              </ol>
            </div>

            <div className="space-y-2.5">
              <h4 className="text-sm font-bold text-navy">
                Số tổng đài khóa thẻ ngân hàng & ví điện tử (24/7):
              </h4>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {banks.map((bank) => (
                  <a
                    key={bank.id}
                    href={`tel:${bank.number}`}
                    className="flex min-h-[60px] items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 transition hover:border-navy hover:bg-slate-50"
                  >
                    <div>
                      <p className="text-xs font-bold text-navy">{bank.name}</p>
                      <p className="text-sm font-bold text-danger">
                        {bank.displayNumber}
                      </p>
                    </div>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-white">
                      <Phone className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
