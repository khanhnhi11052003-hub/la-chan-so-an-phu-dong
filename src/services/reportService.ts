import type { CommunityReport } from '../types';

const REPORTS_STORAGE_KEY = 'lachanso_community_reports';

/**
 * Lưu tạm báo cáo của bà con trên trình duyệt (chế độ MVP chưa cần máy chủ).
 * Giai đoạn 2 có thể đổi hàm này sang gửi thẳng lên Supabase hoặc Google Sheets.
 */
export function getReports(): CommunityReport[] {
  try {
    const raw = localStorage.getItem(REPORTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CommunityReport[]) : [];
  } catch {
    return [];
  }
}

export function addReport(
  input: Omit<CommunityReport, 'id' | 'createdAt' | 'status'>
): CommunityReport {
  const newReport: CommunityReport = {
    ...input,
    id: `rep-${Date.now()}`,
    createdAt: new Date().toLocaleString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }),
    status: 'pending_review',
  };

  const existing = getReports();
  const updated = [newReport, ...existing].slice(0, 20);
  try {
    localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage
  }
  return newReport;
}

export function clearReports(): void {
  try {
    localStorage.removeItem(REPORTS_STORAGE_KEY);
  } catch {
    // Bỏ qua
  }
}
