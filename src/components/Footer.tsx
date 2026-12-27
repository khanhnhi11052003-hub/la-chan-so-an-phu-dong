import { Download, ShieldCheck } from 'lucide-react';

interface FooterProps {
  canInstallPwa: boolean;
  onInstallPwa: () => void;
}

export function Footer({ canInstallPwa, onInstallPwa }: FooterProps) {
  return (
    <footer className="mt-10 border-t border-slate-200 bg-white pb-24 pt-6 md:pb-8">
      <div className="mx-auto max-w-4xl space-y-4 px-4 sm:px-6">
        {canInstallPwa && (
          <div className="flex flex-col items-start justify-between gap-3 rounded-2xl bg-navy/5 p-4 ring-1 ring-navy/15 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-bold text-navy">
                Cài Lá Chắn Số về màn hình điện thoại
              </p>
              <p className="text-xs text-slate-600">
                Mở nhanh chỉ 1 chạm, xem được cả khi không có Wi-Fi hay 4G.
              </p>
            </div>
            <button
              type="button"
              onClick={onInstallPwa}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-navy px-4 py-2 text-sm font-bold text-white hover:bg-navy-light"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Cài về máy</span>
            </button>
          </div>
        )}

        <div className="flex items-start gap-2.5 rounded-2xl bg-safe-soft p-3.5 text-xs leading-relaxed text-emerald-950 ring-1 ring-emerald-200">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-safe" aria-hidden="true" />
          <div>
            <p className="font-bold">
              An tâm dùng: Web không lưu số điện thoại hay thông tin riêng tư của bà con.
            </p>
            <p className="mt-0.5">
              Mọi thao tác kiểm tra tin nhắn và dấu hiệu lừa đảo đều chạy trực tiếp trên máy của bà con, không cần đăng nhập.
            </p>
          </div>
        </div>

        <div className="text-xs leading-relaxed text-slate-500">
          <p className="font-semibold text-slate-700">
            Dự án cộng đồng “Lá Chắn Số – An Phú Đông” (Phiên bản thử nghiệm MVP)
          </p>
          <p className="mt-1">
            Nội dung được tổng hợp theo khuyến cáo của Cục An toàn thông tin (Bộ TT&TT), Cổng cảnh báo an toàn thông tin Việt Nam (canhbao.ncsc.gov.vn) và Bộ Công an; định hướng phối hợp xác thực và lan tỏa cùng UBND, Đoàn Thanh niên và Tổ dân phố Phường An Phú Đông, TP.HCM.
          </p>
        </div>
      </div>
    </footer>
  );
}
