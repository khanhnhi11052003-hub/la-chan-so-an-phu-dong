import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X, Copy, Check, Smartphone } from 'lucide-react';
import { getPublicShareUrl } from '../services/dataService';

interface QrShareModalProps {
  onClose: () => void;
}

export function QrShareModal({ onClose }: QrShareModalProps) {
  const [copied, setCopied] = useState(false);
  const currentUrl = getPublicShareUrl();

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Bỏ qua nếu trình duyệt chặn clipboard
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-white p-6 text-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 id="qr-title" className="text-lg font-bold text-navy">
            Quét mã để mở Lá Chắn Số
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng mã QR"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-2 text-sm text-slate-600">
          Dùng Zalo hoặc máy ảnh điện thoại quét mã bên dưới để mở sổ tay và gửi cho bà con xung quanh.
        </p>

        <div className="mx-auto mt-4 inline-flex rounded-2xl border border-slate-200 bg-white p-4 shadow-inner">
          <QRCodeSVG value={currentUrl} size={196} level="M" />
        </div>
        <p className="mt-2 break-all text-xs font-semibold text-blue-700">
          {currentUrl}
        </p>

        <button
          type="button"
          onClick={handleCopyLink}
          className="mt-4 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-sm font-bold text-white hover:bg-navy-light"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-emerald-300" aria-hidden="true" />
              <span>Đã chép đường link!</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" aria-hidden="true" />
              <span>Chép đường link chia sẻ</span>
            </>
          )}
        </button>

        <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-slate-50 p-3 text-left text-xs text-slate-700 ring-1 ring-slate-200">
          <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-navy" aria-hidden="true" />
          <div>
            <p className="font-bold text-navy">Lưu ra màn hình điện thoại:</p>
            <p className="mt-0.5">
              Bấm nút Chia sẻ / Menu trên trình duyệt rồi chọn{' '}
              <strong>"Thêm vào màn hình chính"</strong> để lúc mất mạng vẫn mở xem được số gọi gấp.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
