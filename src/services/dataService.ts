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

export function getHotlines(): HotlineItem[] {
  return hotlinesData as HotlineItem[];
}
