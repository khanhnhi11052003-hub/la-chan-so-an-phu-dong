import alertsData from '../data/alerts.json';
import checklistData from '../data/checklist.json';
import skillsData from '../data/skills.json';
import hotlinesData from '../data/hotlines.json';
import type { AlertItem, ChecklistSign, HotlineItem, SkillItem } from '../types';

/**
 * Lớp đọc dữ liệu tập trung.
 * Giai đoạn sau có thể đổi sang lấy từ Supabase hoặc Google Sheets
 * mà không cần sửa giao diện.
 */
export function getAlerts(): AlertItem[] {
  return alertsData as AlertItem[];
}

export function getChecklistSigns(): ChecklistSign[] {
  return checklistData as ChecklistSign[];
}

export function getSkills(): SkillItem[] {
  return skillsData as SkillItem[];
}

export const PRODUCTION_URL = 'https://la-chan-so-an-phu-dong.vercel.app';

/**
 * Khi đang mở thử trên máy tính (localhost), mã QR và link chia sẻ Zalo
 * tự động dùng đường link công khai trên Vercel để điện thoại quét mở được ngay.
 */
export function getPublicShareUrl(): string {
  if (typeof window === 'undefined') return PRODUCTION_URL;
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1') {
    return PRODUCTION_URL;
  }
  return window.location.origin;
}

export function getHotlines(): HotlineItem[] {
  return hotlinesData as HotlineItem[];
}
