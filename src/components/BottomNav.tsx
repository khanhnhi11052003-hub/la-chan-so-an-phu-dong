import { ShieldAlert, SearchCheck, BookOpenCheck, Megaphone } from 'lucide-react';
import type { MainTab } from '../types';

interface BottomNavProps {
  activeTab: MainTab;
  onTabChange: (tab: MainTab) => void;
}

const NAV_ITEMS: Array<{
  id: MainTab;
  label: string;
  Icon: typeof ShieldAlert;
}> = [
  { id: 'alerts', label: 'Cảnh báo', Icon: ShieldAlert },
  { id: 'check30s', label: 'Kiểm tra', Icon: SearchCheck },
  { id: 'skills', label: 'Mẹo hay', Icon: BookOpenCheck },
  { id: 'community', label: 'Báo tin', Icon: Megaphone },
];

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200/80 bg-white/95 shadow-[0_-6px_24px_rgba(15,23,42,0.08)] backdrop-blur-md md:hidden"
      aria-label="Thanh chuyển mục trên điện thoại"
    >
      <div className="mx-auto grid max-w-md grid-cols-4 gap-1 px-2 py-1.5">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              aria-current={active ? 'page' : undefined}
              className={`flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-2xl px-2 py-1.5 text-xs font-bold transition ${
                active
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon
                className={`h-5 w-5 ${active ? 'text-blue-600' : 'text-slate-400'}`}
                aria-hidden="true"
              />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
