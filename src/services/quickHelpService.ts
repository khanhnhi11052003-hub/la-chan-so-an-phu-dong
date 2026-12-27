import type { AlertItem, SkillItem } from '../types';

export interface QuickSolution {
  id: string;
  title: string;
  urgency: 'sos' | 'high' | 'medium';
  oneLineAnswer: string;
  steps: string[];
  showSosButton: boolean;
}

export const QUICK_CHIPS = [
  'Giả Công an',
  'Lỡ chuyển tiền',
  'Khách đưa bill giả',
  'Mượn tiền Zalo',
  'Cọc phòng trọ',
  'Dọa cắt điện',
];

/**
 * Chuẩn hóa tiếng Việt không dấu để bà con gõ "gia cong an" hay "giả công an" đều ra kết quả ngay.
 */
export function normalizeVi(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/\s+/g, ' ')
    .trim();
}

const EMERGENCY_SCENARIOS: Array<{
  keywords: string[];
  solution: QuickSolution;
}> = [
  {
    keywords: [
      'lo chuyen tien',
      'chuyen nham',
      'mat tien',
      'bi lua',
      'lo otp',
      'doc otp',
      'bi tru tien',
      'khoa the',
      'cai app la',
      'cai apk',
      'lay lai tien',
    ],
    solution: {
      id: 'sos-lost-money',
      title: 'Lỡ chuyển tiền, lộ mã OTP hoặc cài nhầm ứng dụng lạ',
      urgency: 'sos',
      oneLineAnswer:
        'Bình tĩnh làm ngay 3 việc trong 60 giây đầu để giữ lại số tiền còn lại!',
      steps: [
        'Bấm nút "Gọi gấp" màu đỏ bên dưới để gọi thẳng tổng đài ngân hàng KHÓA THẺ / KHÓA TÀI KHOẢN ngay lập tức.',
        'Nếu vừa lỡ cài ứng dụng lạ vào máy, hãy tắt Wi-Fi / 4G hoặc bật chế độ máy bay ngay.',
        'Chụp màn hình tin nhắn, biên lai chuyển tiền và mang tới Công an Phường An Phú Đông trình báo. Tuyệt đối KHÔNG tin ai quảng cáo nhận "lấy lại tiền bị lừa" trên mạng.',
      ],
      showSosButton: true,
    },
  },
  {
    keywords: [
      'hu doa',
      'de doa',
      'chui',
      'bat coc',
      'doi no',
      'cat co',
      'len an',
    ],
    solution: {
      id: 'sos-threat',
      title: 'Đang bị người lạ gọi điện hù dọa, ép chuyển tiền',
      urgency: 'sos',
      oneLineAnswer:
        'Cúp máy ngay! Không ai có quyền bắt bà con chuyển tiền qua điện thoại.',
      steps: [
        'Tắt máy ngay lập tức, không nghe tiếp và không làm theo bất kỳ lời đe dọa nào.',
        'Gọi ngay cho người thân trong nhà hoặc hàng xóm để giữ bình tĩnh.',
        'Chặn số lạ đó và gọi 113 hoặc báo miễn phí về 156 nếu bị làm phiền liên tục.',
      ],
      showSosButton: true,
    },
  },
];

function scoreMatch(queryTokens: string[], haystack: string): number {
  const norm = normalizeVi(haystack);
  let score = 0;
  for (const token of queryTokens) {
    if (token.length < 2) continue;
    if (norm.includes(token)) {
      score += 2;
    }
  }
  return score;
}

export function findQuickSolutions(
  rawQuery: string,
  alerts: AlertItem[],
  skills: SkillItem[]
): QuickSolution[] {
  const normQuery = normalizeVi(rawQuery);
  if (!normQuery) return [];

  const tokens = normQuery.split(' ').filter((t) => t.length >= 2);
  const scored: Array<{ score: number; item: QuickSolution }> = [];

  // 1. Kiểm tra các tình huống cấp cứu (Lỡ chuyển tiền, lộ OTP, bị hù dọa)
  for (const em of EMERGENCY_SCENARIOS) {
    let score = 0;
    for (const kw of em.keywords) {
      if (normQuery.includes(kw) || kw.includes(normQuery)) {
        score += 10;
      }
    }
    score += scoreMatch(tokens, `${em.solution.title} ${em.keywords.join(' ')}`);
    if (score >= 4) {
      scored.push({ score, item: em.solution });
    }
  }

  // 2. Tìm trong danh sách cảnh báo nóng
  for (const alert of alerts) {
    const haystack = `${alert.title} ${alert.keywords.join(' ')} ${alert.shortSummary} ${alert.audienceLabel}`;
    const normTitleAndKw = normalizeVi(`${alert.title} ${alert.keywords.join(' ')}`);
    let score = scoreMatch(tokens, haystack);
    if (normTitleAndKw.includes(normQuery)) score += 8;

    if (score >= 3) {
      scored.push({
        score,
        item: {
          id: alert.id,
          title: alert.title,
          urgency: alert.severity === 'high' ? 'high' : 'medium',
          oneLineAnswer: alert.mantra,
          steps: alert.immediateSteps.slice(0, 3),
          showSosButton: alert.severity === 'high',
        },
      });
    }
  }

  // 3. Tìm trong mẹo an toàn bỏ túi
  for (const skill of skills) {
    const haystack = `${skill.title} ${skill.keywords.join(' ')} ${skill.summary}`;
    const normTitleAndKw = normalizeVi(`${skill.title} ${skill.keywords.join(' ')}`);
    let score = scoreMatch(tokens, haystack);
    if (normTitleAndKw.includes(normQuery)) score += 8;

    if (score >= 3) {
      scored.push({
        score,
        item: {
          id: skill.id,
          title: skill.title,
          urgency: 'medium',
          oneLineAnswer: skill.mantra,
          steps: skill.steps.slice(0, 3),
          showSosButton: false,
        },
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  const unique: QuickSolution[] = [];
  const seen = new Set<string>();
  for (const entry of scored) {
    if (!seen.has(entry.item.id)) {
      seen.add(entry.item.id);
      unique.push(entry.item);
    }
    if (unique.length >= 2) break;
  }

  return unique;
}
