import { useState, type FormEvent } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Megaphone,
  Send,
  CheckCircle2,
  Printer,
  ShieldCheck,
  Sparkles,
  Copy,
  Check,
  Trash2,
  Clock,
  MapPin,
} from 'lucide-react';
import type { CommunityReport } from '../types';
import { addReport, clearReports, getReports } from '../services/reportService';

const REPORT_CATEGORIES = [
  'Cuộc gọi giả danh',
  'Chuyển khoản / Bill giả',
  'Link / Tin nhắn lạ',
  'Phòng trọ / Việc làm',
  'Chiêu khác',
];

export function CommunityTab() {
  const [reports, setReports] = useState<CommunityReport[]>(() => getReports());
  const [category, setCategory] = useState<string>(REPORT_CATEGORIES[0]);
  const [suspectInfo, setSuspectInfo] = useState('');
  const [description, setDescription] = useState('');
  const [locationHint, setLocationHint] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [shopName, setShopName] = useState('');

  const shareUrl =
    typeof window !== 'undefined' ? window.location.origin : 'https://lachanso.vn';

  const handleFillDemo = () => {
    setCategory('Chuyển khoản / Bill giả');
    setSuspectInfo('090x.xxx.xxx hoặc ảnh chuyển khoản giả');
    setDescription(
      'Có người ghé mua đồ lúc quán đông, đưa ảnh chụp màn hình đã chuyển tiền nhưng mở app ngân hàng không thấy tiền vào.'
    );
    setLocationHint('Gần chợ An Phú Đông, đường Vườn Lài');
    setFormError(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      setFormError('Bà con kể ngắn gọn sự việc giúp mình để dễ cảnh báo cho mọi người nhé.');
      return;
    }

    const saved = addReport({
      category,
      suspectInfo: suspectInfo.trim(),
      description: description.trim(),
      locationHint: locationHint.trim(),
    });

    setReports((prev) => [saved, ...prev]);
    setSuspectInfo('');
    setDescription('');
    setLocationHint('');
    setFormError(null);
    setSubmitSuccess(true);
    setTimeout(() => setSubmitSuccess(false), 4000);
  };

  const handleCopyReport = async (rep: CommunityReport) => {
    const text = `LD ${rep.suspectInfo || 'Chieu lua dao moi'} [${rep.category}] ${rep.description}${rep.locationHint ? ` (Khu vực: ${rep.locationHint})` : ''}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(rep.id);
      setTimeout(() => setCopiedId(null), 2500);
    } catch {
      // Bỏ qua nếu trình duyệt chặn clipboard
    }
  };

  const handleClearAll = () => {
    clearReports();
    setReports([]);
  };

  return (
    <div className="space-y-8">
      {/* Banner đầu tab */}
      <div className="card-soft flex items-center gap-3.5 rounded-3xl bg-gradient-to-r from-[#1E3A8A] to-[#0F294A] p-5 text-white">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-400 text-slate-950 shadow-sm">
          <Megaphone className="h-6 w-6" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold sm:text-2xl">
            Bà con chung tay bảo vệ xóm mình
          </h1>
          <p className="mt-0.5 text-xs text-slate-200 sm:text-sm">
            Gửi báo chiêu lừa mới ở An Phú Đông hoặc in nhanh bảng mã QR dán tại tiệm, khu trọ.
          </p>
        </div>
      </div>

      {/* Bố cục chia 2 cột song song trên màn hình lớn */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Phần 1: Bà con báo chiêu lừa mới */}
        <section
          aria-labelledby="report-heading"
          className="card-soft rounded-3xl bg-white p-5 sm:p-6 lg:col-span-7"
        >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="report-heading" className="text-lg font-extrabold text-[#0F294A]">
              1. Báo chiêu lừa mới quanh An Phú Đông
            </h2>
            <p className="mt-1 text-xs text-slate-600 sm:text-sm">
              Không cần ghi tên thật hay căn cước. Thông tin sẽ được kiểm duyệt trước khi đăng cảnh báo chung cho bà con.
            </p>
          </div>
          <button
            type="button"
            onClick={handleFillDemo}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 ring-1 ring-amber-200 hover:bg-amber-100"
          >
            <Sparkles className="h-4 w-4 text-amber-600" aria-hidden="true" />
            <span>Điền thử mẫu nhanh</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Chọn loại chiêu trò */}
          <div>
            <label className="block text-xs font-bold text-[#0F294A] sm:text-sm">
              Chiêu trò thuộc loại nào?
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {REPORT_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`min-h-[40px] rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      active
                        ? 'bg-[#0F294A] text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="suspect-info"
                className="block text-xs font-bold text-[#0F294A] sm:text-sm"
              >
                Số điện thoại / Đường link lạ (nếu có)
              </label>
              <input
                id="suspect-info"
                type="text"
                value={suspectInfo}
                onChange={(e) => setSuspectInfo(e.target.value)}
                placeholder="Ví dụ: 090x... hoặc link lạ"
                className="mt-1.5 min-h-[46px] w-full rounded-2xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="location-hint"
                className="block text-xs font-bold text-[#0F294A] sm:text-sm"
              >
                Khu vực gặp phải (không bắt buộc)
              </label>
              <input
                id="location-hint"
                type="text"
                value={locationHint}
                onChange={(e) => setLocationHint(e.target.value)}
                placeholder="Ví dụ: Chợ An Phú Đông, đường Vườn Lài..."
                className="mt-1.5 min-h-[46px] w-full rounded-2xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="report-desc"
              className="block text-xs font-bold text-[#0F294A] sm:text-sm"
            >
              Kể ngắn gọn sự việc để bà con tránh *
            </label>
            <textarea
              id="report-desc"
              rows={3}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder="Họ nói gì, dụ bấm link hay chuyển khoản ra sao..."
              className="mt-1.5 w-full rounded-2xl border border-slate-300 bg-slate-50 p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
            />
          </div>

          {formError && (
            <p className="text-xs font-bold text-red-600">{formError}</p>
          )}

          {submitSuccess && (
            <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 p-3.5 text-sm font-bold text-emerald-900 ring-1 ring-emerald-200">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
              <span>
                Đã ghi nhận báo cáo! Tin đang chờ kiểm duyệt để cảnh báo cho bà con.
              </span>
            </div>
          )}

          <button
            type="submit"
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#0F294A] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#173A6B] sm:w-auto"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Gửi báo cáo ngay</span>
          </button>
        </form>

        {/* Danh sách báo cáo đã gửi */}
        {reports.length > 0 && (
          <div className="mt-6 border-t border-slate-100 pt-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-[#0F294A]">
                Báo cáo vừa gửi ({reports.length})
              </h3>
              <button
                type="button"
                onClick={handleClearAll}
                className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Xóa danh sách thử</span>
              </button>
            </div>

            <div className="mt-3 space-y-2.5">
              {reports.map((rep) => (
                <div
                  key={rep.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-800">
                        {rep.category}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        Chờ kiểm duyệt
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500">{rep.createdAt}</span>
                  </div>

                  {rep.suspectInfo && (
                    <p className="mt-2 text-xs font-bold text-red-700">
                      Số / Link nghi ngờ: {rep.suspectInfo}
                    </p>
                  )}
                  <p className="mt-1 text-sm text-slate-800">{rep.description}</p>

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                    {rep.locationHint ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {rep.locationHint}
                      </span>
                    ) : (
                      <span />
                    )}

                    <button
                      type="button"
                      onClick={() => handleCopyReport(rep)}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-white px-3 py-1 text-xs font-bold text-[#0F294A] ring-1 ring-slate-200 hover:bg-slate-100"
                    >
                      {copiedId === rep.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                          <span>Đã chép gửi 156 / Zalo</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Chép gửi 156 / Zalo</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Phần 2: Tạo bảng mã QR sẵn để in dán (Khổ A5) */}
      <section
        aria-labelledby="poster-heading"
        className="card-soft rounded-3xl bg-white p-5 sm:p-6 lg:col-span-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="poster-heading" className="text-lg font-extrabold text-[#0F294A]">
              2. Tạo bảng mã QR để in dán ở tiệm, khu trọ
            </h2>
            <p className="mt-1 text-xs text-slate-600 sm:text-sm">
              Điền tên quán hoặc khu trọ (nếu thích) rồi bấm In bảng QR khổ A5 để dán cho bà con quét.
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-amber-400 px-4 py-2.5 text-sm font-extrabold text-slate-950 shadow-sm transition hover:bg-amber-300"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>In bảng QR (Khổ A5)</span>
          </button>
        </div>

        <div className="mt-4">
          <label
            htmlFor="shop-name"
            className="block text-xs font-bold text-[#0F294A] sm:text-sm"
          >
            Tên điểm dán (không bắt buộc)
          </label>
          <input
            id="shop-name"
            type="text"
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
            placeholder="Ví dụ: Tiệm tạp hóa Cô Ba – Chợ An Phú Đông"
            className="mt-1.5 min-h-[46px] w-full rounded-2xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:bg-white focus:outline-none sm:max-w-md"
          />
        </div>

        {/* Khung xem trước bảng in khổ A5 */}
        <div className="mt-5 flex justify-center">
          <div
            id="printable-qr-poster"
            className="w-full max-w-md overflow-hidden rounded-3xl border-2 border-[#0F294A] bg-white text-center shadow-md"
          >
            <div className="bg-[#0F294A] px-5 py-4 text-white">
              <div className="inline-flex items-center gap-2">
                <ShieldCheck className="h-6 w-6 text-amber-300" aria-hidden="true" />
                <span className="text-lg font-extrabold tracking-wide">
                  LÁ CHẮN SỐ – AN PHÚ ĐÔNG
                </span>
              </div>
              <p className="mt-1 text-xs font-semibold text-slate-200">
                QUÉT MÃ ĐỂ PHÒNG TRÁNH LỪA ĐẢO MIỄN PHÍ
              </p>
            </div>

            <div className="space-y-4 p-6">
              <div className="mx-auto inline-flex rounded-2xl border-2 border-slate-200 bg-white p-3">
                <QRCodeSVG value={shareUrl} size={176} level="M" />
              </div>

              <div className="rounded-2xl bg-amber-50 p-3 text-xs font-extrabold leading-relaxed text-[#0F294A] ring-1 ring-amber-200">
                KHÔNG CHUYỂN VỘI • KHÔNG LINK LẠ • KHÔNG MÃ OTP
              </div>

              {shopName.trim() && (
                <p className="text-xs font-bold text-blue-800">
                  Điểm hỗ trợ bà con: {shopName.trim()}
                </p>
              )}

              <div className="border-t border-slate-200 pt-3 text-xs font-bold text-red-700">
                Gọi gấp: 113 • Báo số lừa đảo miễn phí: 156 / 5656
              </div>
            </div>
          </div>
        </div>
      </section>
      </div>
    </div>
  );
}
