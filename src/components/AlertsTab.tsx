import { useMemo, useState } from 'react';
import {
  Search,
  ArrowRight,
  Store,
  GraduationCap,
  HeartHandshake,
  Layers,
} from 'lucide-react';
import type { AlertItem, AudienceGroup } from '../types';
import { AlertDetailModal } from './AlertDetailModal';
import cardCallImg from '../assets/card-call.jpg';
import cardQrImg from '../assets/card-qr.jpg';
import cardStudentImg from '../assets/card-student.jpg';

interface AlertsTabProps {
  alerts: AlertItem[];
}

const AUDIENCE_FILTERS: Array<{
  id: AudienceGroup;
  label: string;
  Icon: typeof Layers;
}> = [
  { id: 'all', label: 'Tất cả', Icon: Layers },
  { id: 'elderly', label: 'Cô chú lớn tuổi', Icon: HeartHandshake },
  { id: 'vendor', label: 'Tiểu thương', Icon: Store },
  { id: 'student_worker', label: 'Sinh viên & Công nhân', Icon: GraduationCap },
];

function getCardImage(alert: AlertItem): { src: string; alt: string; tint: string } {
  if (alert.icon === 'qr-code' || alert.icon === 'package-x' || alert.icon === 'banknote') {
    return {
      src: cardQrImg,
      alt: 'Minh họa kiểm tra tiền chuyển khoản an toàn',
      tint: 'bg-[#ECFDF5]',
    };
  }
  if (alert.icon === 'home' || alert.icon === 'briefcase') {
    return {
      src: cardStudentImg,
      alt: 'Minh họa kiểm tra phòng trọ và việc làm an toàn',
      tint: 'bg-[#F0F9FF]',
    };
  }
  return {
    src: cardCallImg,
    alt: 'Minh họa chặn cuộc gọi lừa đảo',
    tint: 'bg-[#FFF1F2]',
  };
}

export function AlertsTab({ alerts }: AlertsTabProps) {
  const [selectedAudience, setSelectedAudience] = useState<AudienceGroup>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeAlert, setActiveAlert] = useState<AlertItem | null>(null);

  const countByAudience = useMemo(() => {
    return {
      all: alerts.length,
      elderly: alerts.filter((a) => a.audience.includes('elderly')).length,
      vendor: alerts.filter((a) => a.audience.includes('vendor')).length,
      student_worker: alerts.filter((a) =>
        a.audience.includes('student_worker')
      ).length,
    };
  }, [alerts]);

  const filteredAlerts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return alerts.filter((alert) => {
      const matchAudience =
        selectedAudience === 'all' || alert.audience.includes(selectedAudience);
      if (!matchAudience) return false;
      if (!q) return true;
      return (
        alert.title.toLowerCase().includes(q) ||
        alert.shortSummary.toLowerCase().includes(q) ||
        alert.mantra.toLowerCase().includes(q) ||
        alert.audienceLabel.toLowerCase().includes(q) ||
        alert.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [alerts, selectedAudience, searchTerm]);

  return (
    <section aria-labelledby="alerts-heading" className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="alerts-heading" className="text-xl font-extrabold text-[#0F294A]">
            Cảnh báo mới quanh mình
          </h2>
          <p className="text-sm text-slate-600">
            Bấm vào từng thẻ để xem dấu hiệu, nghe đọc hoặc gửi Zalo nhắc người nhà.
          </p>
        </div>

        {/* Ô tìm kiếm gọn đẹp */}
        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm: bill giả, phòng trọ..."
            aria-label="Tìm nhanh chiêu trò lừa đảo"
            className="min-h-[44px] w-full rounded-2xl border-0 bg-white py-2 pl-10 pr-4 text-sm text-slate-900 shadow-sm ring-1 ring-slate-200 placeholder:text-slate-400 focus:ring-2 focus:ring-[#1D4ED8] focus:outline-none"
          />
        </div>
      </div>

      {/* Bộ lọc pill tròn đồng bộ màu navy */}
      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Lọc theo nhóm đối tượng"
      >
        {AUDIENCE_FILTERS.map(({ id, label, Icon }) => {
          const active = selectedAudience === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSelectedAudience(id)}
              aria-pressed={active}
              className={`inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold transition sm:text-sm ${
                active
                  ? 'bg-[#0F294A] text-white shadow-sm'
                  : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                  active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {countByAudience[id]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Lưới thẻ cảnh báo có hình minh họa 3D */}
      {filteredAlerts.length === 0 ? (
        <div className="card-soft rounded-3xl bg-white p-8 text-center">
          <p className="font-bold text-slate-800">
            Không tìm thấy bài nào khớp với "{searchTerm}".
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchTerm('');
              setSelectedAudience('all');
            }}
            className="mt-3 min-h-[44px] rounded-2xl bg-[#0F294A] px-5 py-2 text-sm font-bold text-white"
          >
            Xem tất cả cảnh báo
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAlerts.map((alert) => {
            const media = getCardImage(alert);
            const isHigh = alert.severity === 'high';

            return (
              <button
                key={alert.id}
                type="button"
                onClick={() => setActiveAlert(alert)}
                className="card-soft card-soft-hover group flex h-full flex-col overflow-hidden rounded-[24px] bg-white text-left"
              >
                {/* Ảnh minh họa 3D phía trên */}
                <div className={`relative aspect-[16/10] w-full overflow-hidden ${media.tint}`}>
                  <img
                    src={media.src}
                    alt={media.alt}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <span
                    className={`absolute left-3 top-3 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold shadow-sm backdrop-blur ${
                      isHigh
                        ? 'bg-red-600/95 text-white'
                        : 'bg-amber-500/95 text-white'
                    }`}
                  >
                    {isHigh ? 'Rất hay gặp' : 'Cảnh giác'}
                  </span>
                </div>

                {/* Nội dung gọn sạch, ít chữ */}
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wide text-blue-700">
                      {alert.audienceLabel}
                    </p>
                    <h3 className="mt-1.5 text-base font-extrabold leading-snug text-[#0F294A] group-hover:text-blue-700">
                      {alert.title}
                    </h3>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {alert.keywords.map((kw) => (
                        <span
                          key={kw}
                          className="whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-bold text-blue-700">
                    <span>Xem cách tránh</span>
                    <ArrowRight
                      className="h-4 w-4 transition group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {activeAlert && (
        <AlertDetailModal
          alert={activeAlert}
          onClose={() => setActiveAlert(null)}
        />
      )}
    </section>
  );
}
