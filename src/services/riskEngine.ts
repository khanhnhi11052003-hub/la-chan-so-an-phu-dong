import type { ChecklistSign, LinkScanResult, RiskEvaluation } from '../types';

/**
 * Đánh giá mức độ rủi ro theo trọng số:
 * Chỉ cần 1 dấu hiệu đỏ (hỏi OTP, cài app ngoài cửa hàng, hù dọa chuyển tiền, cấm kể người thân)
 * là báo NGUY HIỂM CAO ngay lập tức.
 */
export function evaluateChecklist(
  selectedIds: string[],
  signs: ChecklistSign[]
): RiskEvaluation {
  const selectedSigns = signs.filter((s) => selectedIds.includes(s.id));

  if (selectedSigns.length === 0) {
    return {
      level: 'safe',
      headline: 'Chưa thấy dấu hiệu đáng ngờ nào',
      summary:
        'Bà con hãy chọn các dấu hiệu mình đang gặp ở trên để kiểm tra nhanh nhé.',
      actions: [
        'Luôn giữ thói quen chậm lại 5 phút trước khi chuyển tiền cho người lạ.',
      ],
      openSosRecommended: false,
    };
  }

  const hasCritical = selectedSigns.some((s) => s.isCritical);
  const totalWeight = selectedSigns.reduce((sum, s) => sum + s.weight, 0);

  if (hasCritical) {
    return {
      level: 'danger',
      headline: 'NGUY HIỂM CAO – DỪNG LẠI NGAY!',
      summary:
        'Đây là dấu hiệu chắc chắn của lừa đảo. Bà con tuyệt đối không làm theo lời người bên kia.',
      actions: [
        'Cúp máy hoặc tắt cuộc trò chuyện ngay lập tức.',
        'Không đọc mã số OTP, không bấm link và không chuyển bất kỳ đồng nào.',
        'Nếu lỡ đọc mã hoặc lỡ chuyển tiền rồi, bấm nút "Gọi gấp" bên dưới để khóa thẻ ngân hàng ngay.',
      ],
      openSosRecommended: true,
    };
  }

  if (totalWeight >= 2) {
    return {
      level: 'warning',
      headline: 'CẨN THẬN – RẤT ĐÁNG NGỜ',
      summary:
        'Tình huống này có nhiều điểm giống các vụ lừa đảo hay gặp quanh An Phú Đông.',
      actions: [
        'Khoan chuyển tiền hay đặt cọc lúc này.',
        'Gọi điện trực tiếp cho người thân, bạn bè hoặc số tổng đài quen để kiểm chứng lại.',
        'Nếu thấy bị thúc ép quá mức, hãy chặn số đó luôn.',
      ],
      openSosRecommended: false,
    };
  }

  return {
    level: 'caution',
    headline: 'NÊN KIỂM TRA KỸ LẠI',
    summary:
      'Có 1 điểm cần cảnh giác. Bà con đừng vội tin ngay mà hãy kiểm tra lại cho chắc ăn.',
    actions: [
      'Gọi lại bằng số điện thoại thường để hỏi rõ đầu đuôi.',
      'Kiểm tra tiền đã thật sự vào tài khoản của mình chưa trước khi giao hàng.',
    ],
    openSosRecommended: false,
  };
}

const SHORTENER_DOMAINS = [
  'bit.ly',
  'tinyurl.com',
  't.ly',
  'rebrand.ly',
  'bom.so',
  'shorturl.at',
  'cutt.ly',
];

const SUSPICIOUS_PHRASES: Array<{ phrase: string; reason: string; critical?: boolean }> = [
  {
    phrase: 'otp',
    reason: 'Nhắc tới mã OTP – kẻ xấu thường dụ lấy mã này để rút tiền.',
    critical: true,
  },
  {
    phrase: 'tài khoản tạm giữ',
    reason: 'Nhắc tới "tài khoản tạm giữ" – chiêu trò giả Công an hù dọa chuyển tiền.',
    critical: true,
  },
  {
    phrase: 'chứng minh vô tội',
    reason: 'Dùng cụm từ "chứng minh vô tội" để ép chuyển tiền.',
    critical: true,
  },
  {
    phrase: 'cập nhật định danh',
    reason: 'Kêu cập nhật định danh VNeID qua tin nhắn/link là chiêu giả mạo phổ biến.',
    critical: true,
  },
  {
    phrase: 'vneid',
    reason: 'Nhắc tới VNeID qua tin nhắn lạ – Công an không gửi link bắt cài VNeID.',
  },
  {
    phrase: 'cộng tác viên',
    reason: 'Mời làm cộng tác viên online – rất hay dụ nạp tiền làm nhiệm vụ rồi chiếm đoạt.',
  },
  {
    phrase: 'việc nhẹ lương cao',
    reason: 'Lời mời "việc nhẹ lương cao" không cần kinh nghiệm.',
  },
  {
    phrase: 'trúng thưởng',
    reason: 'Thông báo trúng thưởng bất ngờ dù mình không tham gia.',
  },
  {
    phrase: 'cắt điện',
    reason: 'Dọa cắt điện gấp – Điện lực không bao giờ bắt thanh toán qua link lạ.',
  },
  {
    phrase: 'phạt nguội',
    reason: 'Báo phạt nguội qua tin nhắn hoặc link – dễ là trang web giả.',
  },
  {
    phrase: 'khóa sim',
    reason: 'Dọa khóa SIM để dụ cung cấp thông tin cá nhân.',
  },
  {
    phrase: 'phí bảo hiểm',
    reason: 'Đòi đóng "phí bảo hiểm" hoặc phí mở khóa trước khi nhận tiền vay.',
    critical: true,
  },
];

/**
 * Bộ soi nhanh tin nhắn hoặc đường link chạy hoàn toàn trên máy người dùng (không cần mạng).
 */
export function scanTextOrLink(rawInput: string): LinkScanResult {
  const input = rawInput.trim();
  const lower = input.toLowerCase();

  if (!input) {
    return {
      level: 'safe',
      headline: 'Chưa có nội dung để kiểm tra',
      reasons: [],
      advice: 'Bà con hãy dán tin nhắn hoặc đường link nghi ngờ vào ô trên rồi bấm Kiểm tra.',
    };
  }

  const reasons: string[] = [];
  let hasCritical = false;

  if (lower.includes('.apk')) {
    hasCritical = true;
    reasons.push(
      'Có đuôi ".apk": Đây là tập tin cài ứng dụng ngoài cửa hàng chính thức, rất dễ chứa mã độc chiếm quyền điện thoại.'
    );
  }

  const urlMatches = lower.match(/(?:https?:\/\/)?[a-z0-9.-]+\.[a-z]{2,}(?:\/\S*)?/g) || [];
  for (const url of urlMatches) {
    if (SHORTENER_DOMAINS.some((d) => url.includes(d))) {
      reasons.push(
        `Có đường link rút gọn (${url.split('/')[0]}): Che giấu địa chỉ thật, hay dùng để dẫn tới trang giả.`
      );
    }

    const looksLikeGovOrBank =
      url.includes('vneid') ||
      url.includes('dichvucong') ||
      url.includes('congan') ||
      url.includes('nganhang') ||
      url.includes('vietcombank') ||
      url.includes('bidv') ||
      url.includes('agribank') ||
      url.includes('mbbank') ||
      url.includes('techcombank');

    if (looksLikeGovOrBank && !url.includes('.gov.vn')) {
      const host = url.replace(/^https?:\/\//, '').split('/')[0];
      const officialBanks = [
        'vietcombank.com.vn',
        'bidv.com.vn',
        'agribank.com.vn',
        'mbbank.com.vn',
        'techcombank.com',
        'techcombank.com.vn',
      ];
      if (!officialBanks.some((b) => host === b || host.endsWith('.' + b))) {
        hasCritical = true;
        reasons.push(
          `Tên trang web "${host}" giả giống cơ quan nhà nước hoặc ngân hàng nhưng không phải địa chỉ chính thức.`
        );
      }
    }

    if (/\.(xyz|top|vip|click|tk|cc)\b/.test(url)) {
      reasons.push(
        'Đường link dùng đuôi lạ (.xyz, .top, .vip...) – kẻ lừa đảo rất hay tạo các trang này.'
      );
    }
  }

  for (const item of SUSPICIOUS_PHRASES) {
    if (lower.includes(item.phrase)) {
      if (item.critical) hasCritical = true;
      reasons.push(item.reason);
    }
  }

  const uniqueReasons = Array.from(new Set(reasons));

  if (hasCritical || uniqueReasons.length >= 2) {
    return {
      level: 'danger',
      headline: 'CẢNH BÁO ĐỎ: Rất giống tin nhắn/link lừa đảo!',
      reasons: uniqueReasons,
      advice:
        'Bà con tuyệt đối KHÔNG bấm vào đường link này, không cài ứng dụng và không làm theo hướng dẫn trong tin nhắn.',
    };
  }

  if (uniqueReasons.length === 1) {
    return {
      level: 'warning',
      headline: 'ĐÁNG NGỜ: Cần kiểm tra kỹ trước khi tin',
      reasons: uniqueReasons,
      advice:
        'Đừng vội bấm link hay trả lời ngay. Hãy gọi trực tiếp tổng đài chính thức hoặc hỏi người thân trước.',
    };
  }

  return {
    level: 'safe',
    headline: 'Chưa thấy dấu hiệu lừa đảo quen thuộc trong đoạn chữ này',
    reasons: [
      'Tuy máy chưa thấy từ khóa hay đường link xấu, nhưng kẻ gian luôn đổi cách viết mỗi ngày.',
    ],
    advice:
      'Nếu tin nhắn này vẫn đòi chuyển tiền, hỏi mã OTP hoặc hù dọa, bà con cứ xóa ngay cho an toàn.',
  };
}
