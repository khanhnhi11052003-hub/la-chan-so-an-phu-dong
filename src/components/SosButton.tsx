import { PhoneCall } from 'lucide-react';

interface SosButtonProps {
  onClick: () => void;
}

export function SosButton({ onClick }: SosButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Mở bảng gọi gấp khi nghi bị lừa hoặc lỡ chuyển tiền"
      className="fixed bottom-20 right-4 z-40 inline-flex min-h-[54px] items-center gap-2 rounded-full bg-danger px-4 py-3 text-sm font-bold text-white shadow-lg ring-4 ring-white transition hover:bg-danger-bright active:scale-95 md:bottom-6 md:right-6"
    >
      <PhoneCall className="h-5 w-5 animate-pulse" aria-hidden="true" />
      <span>Gọi gấp</span>
    </button>
  );
}
