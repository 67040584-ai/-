import { ArrowLeft, CheckCircle2, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { DIFFICULTIES, GAME_DURATION_SECONDS, GameSummary } from '../lib/mathGame';

interface SummaryScreenProps {
  summary: GameSummary;
  highScoreAfter: number;
  onPlayAgain: () => void;
  onChangeMode: () => void;
}

export function SummaryScreen({
  summary,
  highScoreAfter,
  onPlayAgain,
  onChangeMode,
}: SummaryScreenProps) {
  const diffConfig = DIFFICULTIES[summary.difficulty];

  const getEncouragement = () => {
    if (summary.isNewRecord && summary.score > 0) return 'สุดยอด! คุณทำลายสถิติเดิมได้สำเร็จ';
    if (summary.accuracy >= 90 && summary.score >= 15) return 'แม่นยำและรวดเร็วมาก รักษาฟอร์มนี้ไว้เลย';
    if (summary.score >= 10) return 'ทำได้ดีมาก ลองอีกรอบเพื่อเพิ่มความเร็ว';
    return 'เริ่มต้นได้ดี ฝึกซ้ำอีกนิดจะคิดไวขึ้นชัดเจน';
  };

  return (
    <div className="mx-auto w-full max-w-4xl animate-pop-in">
      <div className="overflow-hidden rounded-3xl border border-[#DCE5F2] bg-white shadow-[0_14px_38px_-20px_rgba(15,39,74,0.22)]">
        {/* Hero Score Header */}
        <div className="bg-[#0F274A] px-6 py-8 text-center text-white sm:px-10 sm:py-10">
          <p className="text-sm font-medium text-[#CBD5E1]">
            หมดเวลา {GAME_DURATION_SECONDS} วินาที · ระดับ{diffConfig.label} ·{' '}
            {summary.inputMode === 'choice' ? 'ตัวเลือก 4 ข้อ' : 'คีย์แพดตัวเลข'}
          </p>

          <div className="mt-4 flex flex-col items-center">
            {summary.isNewRecord && summary.score > 0 && (
              <div className="mb-3 inline-flex items-center gap-1.5 text-sm font-bold text-[#FACC15]">
                <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>สถิติใหม่ระดับ{diffConfig.label}</span>
              </div>
            )}
            <p className="text-sm text-[#CBD5E1]">คะแนนรอบนี้</p>
            <p className="font-display mt-1 text-[clamp(4rem,12vw,6rem)] font-extrabold leading-none tracking-tight text-[#FACC15] tabular-nums">
              {summary.score}
            </p>
            <p className="mt-3 text-sm text-[#E2E8F0] sm:text-base">{getEncouragement()}</p>
          </div>
        </div>

        {/* Stat Breakdown */}
        <div className="p-6 sm:p-8">
          <div className="grid grid-cols-2 divide-y divide-[#EEF2F7] border-b border-[#EEF2F7] pb-6 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <div className="px-3 py-3 text-center sm:py-1">
              <p className="text-xs font-medium text-[#64748B]">สถิติสูงสุด</p>
              <p className="font-display mt-1 text-3xl font-bold tabular-nums text-[#0F274A]">
                {highScoreAfter}
              </p>
            </div>
            <div className="px-3 py-3 text-center sm:py-1">
              <p className="text-xs font-medium text-[#64748B]">ความแม่นยำ</p>
              <p className="font-display mt-1 text-3xl font-bold tabular-nums text-[#1D4ED8]">
                {summary.accuracy}%
              </p>
            </div>
            <div className="px-3 py-3 text-center sm:py-1">
              <p className="text-xs font-medium text-[#64748B]">คอมโบสูงสุด</p>
              <p className="font-display mt-1 text-3xl font-bold tabular-nums text-[#0F274A]">
                {summary.maxStreak}
              </p>
            </div>
            <div className="px-3 py-3 text-center sm:py-1">
              <p className="text-xs font-medium text-[#64748B]">เฉลี่ยต่อข้อถูก</p>
              <p className="font-display mt-1 text-3xl font-bold tabular-nums text-[#0F274A]">
                {summary.correctCount > 0 ? `${summary.avgSecondsPerCorrect.toFixed(1)} วิ` : '—'}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-[#475569]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
              <span>ตอบถูก</span>
              <strong className="font-display text-base font-bold text-[#0F274A] tabular-nums">
                {summary.correctCount}
              </strong>
              <span>ข้อ</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <XCircle className="h-4 w-4 text-[#DC2626]" aria-hidden="true" />
              <span>ตอบผิด</span>
              <strong className="font-display text-base font-bold text-[#0F274A] tabular-nums">
                {summary.wrongCount}
              </strong>
              <span>ข้อ</span>
            </span>
            <span>
              รวมทั้งหมด{' '}
              <strong className="font-display text-base font-bold text-[#0F274A] tabular-nums">
                {summary.totalAttempts}
              </strong>{' '}
              ครั้ง
            </span>
          </div>

          {/* Mistake Review List */}
          {summary.mistakes.length > 0 && (
            <div className="mt-7">
              <h2 className="text-sm font-semibold text-[#0F274A]">
                ทบทวนข้อที่ตอบผิด ({summary.mistakes.length} ข้อ)
              </h2>
              <div className="mt-3 max-h-56 divide-y divide-[#EEF2F7] overflow-y-auto rounded-2xl border border-[#E2E8F0] bg-[#F8FAFD]">
                {summary.mistakes.map((m, idx) => (
                  <div
                    key={`${m.expression}-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
                  >
                    <span className="font-display text-base font-bold tabular-nums text-[#0F274A]">
                      {m.expression} = ?
                    </span>
                    <div className="flex items-center gap-4 tabular-nums">
                      <span className="text-[#DC2626]">
                        คุณตอบ <strong>{m.userAnswer}</strong>
                      </span>
                      <span className="text-[#15803D]">
                        เฉลย <strong>{m.correctAnswer}</strong>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={onChangeMode}
              className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border border-[#CBD5E1] bg-white px-7 py-3 text-sm font-semibold text-[#0F274A] transition-colors hover:border-[#94A3B8] hover:bg-[#F8FAFD] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>กลับไปเลือกโหมด</span>
            </button>
            <button
              type="button"
              onClick={onPlayAgain}
              className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-[#FACC15] px-8 py-3 text-base font-bold text-[#0F274A] shadow-[0_5px_0_0_#CA8A04] transition-all duration-150 hover:bg-[#FDE047] active:translate-y-0.5 active:shadow-[0_2px_0_0_#CA8A04] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>เล่นอีกครั้ง</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
