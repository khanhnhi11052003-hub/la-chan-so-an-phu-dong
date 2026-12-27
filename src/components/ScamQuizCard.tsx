import { useState } from 'react';
import {
  Gamepad2,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  MessageCircleWarning,
  Trophy,
} from 'lucide-react';

interface QuizQuestion {
  id: string;
  context: string;
  message: string;
  isScam: boolean;
  redFlag: string;
  explanation: string;
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    context: 'Tin nhắn Zalo từ tài khoản giống tên con trai:',
    message:
      '“Mẹ ơi chuyển gấp 5 triệu vô số 0981xxx tên TRAN VAN HUNG giùm con, điện thoại con sắp hết pin rồi!”',
    isScam: true,
    redFlag: 'Hối chuyển gấp + Tên tài khoản ngân hàng là người lạ (TRAN VAN HUNG).',
    explanation:
      'Đây là chiêu chiếm nick Zalo hoặc giả giọng/mặt con cháu. Bà con nhớ gọi lại bằng số điện thoại thường của con để nghe tiếng thật trước khi chuyển.',
  },
  {
    id: 'q2',
    context: 'Khách ghé tiệm tạp hóa lúc quán đang đông:',
    message:
      '“Chị ơi em quét QR chuyển 450 ngàn rồi nè (giơ ảnh màn hình điện thoại), em đang vội chở con, chị đưa đồ giùm em!”',
    isScam: true,
    redFlag: 'Chỉ đưa ảnh chụp trên máy khách, máy của mình chưa báo tiền vào.',
    explanation:
      'Ảnh chuyển khoản trên điện thoại làm giả rất dễ. Tiểu thương luôn mở app ngân hàng trên máy CỦA MÌNH thấy số dư tăng mới giao hàng.',
  },
  {
    id: 'q3',
    context: 'Thông báo hiện ngay trong ứng dụng ngân hàng của chính bạn:',
    message:
      '“Biến động số dư: +450.000đ. Số dư hiện tại đã tăng thêm 450.000đ từ tài khoản NGUYEN THI LAN.”',
    isScam: false,
    redFlag: 'Tiền đã vào thật trên app ngân hàng của chính mình.',
    explanation:
      'Chính xác! Kiểm tra trực tiếp trong ứng dụng ngân hàng trên điện thoại của mình (không bấm qua link lạ) là cách xác nhận an toàn nhất.',
  },
];

export function ScamQuizCard() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = QUIZ_QUESTIONS[currentIndex];
  const hasAnswered = selectedAnswer !== null;
  const isCorrect = hasAnswered && selectedAnswer === current.isScam;

  const handleChoose = (answerIsScam: boolean) => {
    if (hasAnswered) return;
    setSelectedAnswer(answerIsScam);
    if (answerIsScam === current.isScam) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 >= QUIZ_QUESTIONS.length) {
      setFinished(true);
    } else {
      setCurrentIndex((i) => i + 1);
      setSelectedAnswer(null);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <section
      aria-labelledby="quiz-heading"
      className="card-soft rounded-3xl bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700">
            <Gamepad2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 id="quiz-heading" className="text-lg font-extrabold text-[#0F294A]">
              Thử tài né bẫy (3 tình huống thực tế)
            </h2>
            <p className="text-xs text-slate-600 sm:text-sm">
              Tập phản xạ nhận diện lừa đảo chỉ trong 1 phút.
            </p>
          </div>
        </div>

        {!finished && (
          <span className="rounded-full bg-[#0F294A]/10 px-3 py-1 text-xs font-bold text-[#0F294A]">
            Câu {currentIndex + 1}/{QUIZ_QUESTIONS.length}
          </span>
        )}
      </div>

      {finished ? (
        <div className="mt-5 rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-5 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white">
            <Trophy className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-lg font-extrabold text-[#0F294A]">
            Bạn trả lời đúng {score}/{QUIZ_QUESTIONS.length} tình huống!
          </h3>
          <p className="mt-1 text-sm text-slate-700">
            {score === QUIZ_QUESTIONS.length
              ? 'Tuyệt vời! Bà con rất tỉnh táo trước các chiêu lừa đảo phổ biến.'
              : 'Rất tốt! Nhớ kỹ quy tắc: chậm lại 5 phút và kiểm tra máy của mình trước khi giao hàng hay chuyển tiền nhé.'}
          </p>
          <button
            type="button"
            onClick={handleRestart}
            className="mt-4 inline-flex min-h-[46px] items-center gap-2 rounded-2xl bg-[#0F294A] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#173A6B]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Chơi lại từ đầu</span>
          </button>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {/* Khung tin nhắn mô phỏng */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold text-blue-700">
              <MessageCircleWarning className="h-4 w-4" aria-hidden="true" />
              <span>{current.context}</span>
            </p>
            <p className="mt-2 rounded-2xl bg-white p-3.5 text-sm font-semibold leading-relaxed text-slate-900 shadow-sm ring-1 ring-slate-200/80">
              {current.message}
            </p>
          </div>

          {/* 2 nút chọn câu trả lời */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={hasAnswered}
              onClick={() => handleChoose(false)}
              className={`min-h-[50px] rounded-2xl border-2 px-4 py-3 text-sm font-extrabold transition ${
                hasAnswered && selectedAnswer === false
                  ? !current.isScam
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                    : 'border-red-600 bg-red-50 text-red-900'
                  : 'border-slate-200 bg-white text-[#0F294A] hover:border-emerald-500 hover:bg-emerald-50/50 disabled:opacity-60'
              }`}
            >
              Tin thật, an toàn
            </button>

            <button
              type="button"
              disabled={hasAnswered}
              onClick={() => handleChoose(true)}
              className={`min-h-[50px] rounded-2xl border-2 px-4 py-3 text-sm font-extrabold transition ${
                hasAnswered && selectedAnswer === true
                  ? current.isScam
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                    : 'border-red-600 bg-red-50 text-red-900'
                  : 'border-slate-200 bg-white text-red-700 hover:border-red-500 hover:bg-red-50/50 disabled:opacity-60'
              }`}
            >
              Coi chừng! Lừa đảo
            </button>
          </div>

          {/* Giải thích ngay sau khi chọn */}
          {hasAnswered && (
            <div
              aria-live="polite"
              className={`rounded-2xl border-2 p-4 ${
                isCorrect
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                  : 'border-amber-300 bg-amber-50 text-amber-950'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {isCorrect ? (
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                    aria-hidden="true"
                  />
                ) : (
                  <XCircle
                    className="mt-0.5 h-5 w-5 shrink-0 text-red-600"
                    aria-hidden="true"
                  />
                )}
                <div className="flex-1 text-sm">
                  <p className="font-extrabold">
                    {isCorrect
                      ? 'Chính xác! Bà con nhận diện rất chuẩn.'
                      : 'Suýt sập bẫy rồi! Bà con để ý điểm này nhé:'}
                  </p>
                  <p className="mt-1 font-bold text-[#0F294A]">
                    Điểm mấu chốt: {current.redFlag}
                  </p>
                  <p className="mt-1 text-slate-700">{current.explanation}</p>
                </div>
              </div>

              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#0F294A] px-4 py-2 text-xs font-bold text-white hover:bg-[#173A6B]"
                >
                  <span>
                    {currentIndex + 1 >= QUIZ_QUESTIONS.length
                      ? 'Xem kết quả'
                      : 'Câu tiếp theo'}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
