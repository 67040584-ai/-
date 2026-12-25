import { ArrowLeft, Check, Delete, Flame, Minus, Timer, Trophy, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  DIFFICULTIES,
  Difficulty,
  GAME_DURATION_SECONDS,
  InputMode,
  MathQuestion,
  WRONG_PENALTY_SECONDS,
} from '../lib/mathGame';

export interface FeedbackBanner {
  seq: number;
  type: 'correct' | 'wrong';
  text: string;
}

interface PlayingScreenProps {
  difficulty: Difficulty;
  inputMode: InputMode;
  timeLeft: number;
  score: number;
  highScore: number;
  streak: number;
  question: MathQuestion;
  keypadValue: string;
  feedback: FeedbackBanner | null;
  onChoiceSelect: (value: number) => void;
  onKeypadDigit: (digit: string) => void;
  onKeypadToggleSign: () => void;
  onKeypadBackspace: () => void;
  onKeypadSubmit: () => void;
  onExit: () => void;
}

export function PlayingScreen({
  difficulty,
  inputMode,
  timeLeft,
  score,
  highScore,
  streak,
  question,
  keypadValue,
  feedback,
  onChoiceSelect,
  onKeypadDigit,
  onKeypadToggleSign,
  onKeypadBackspace,
  onKeypadSubmit,
  onExit,
}: PlayingScreenProps) {
  const [pulseState, setPulseState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [lastSelected, setLastSelected] = useState<{ qid: number; val: number } | null>(null);

  useEffect(() => {
    if (!feedback) return;
    setPulseState(feedback.type);
    const id = window.setTimeout(() => {
      setPulseState('idle');
      setLastSelected(null);
    }, 240);
    return () => window.clearTimeout(id);
  }, [feedback]);

  const progressRatio = Math.max(0, Math.min(1, timeLeft / GAME_DURATION_SECONDS));
  const isUrgent = timeLeft <= 10;
  const displayTime = Math.max(0, Math.ceil(timeLeft));
  const diffConfig = DIFFICULTIES[difficulty];

  const handleChoiceClick = (value: number) => {
    setLastSelected({ qid: question.id, val: value });
    onChoiceSelect(value);
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 sm:gap-5 animate-pop-in">
      {/* Top HUD Bar */}
      <div className="rounded-2xl border border-[#DCE5F2] bg-white p-4 shadow-[0_8px_24px_-16px_rgba(15,39,74,0.16)] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFD] px-3 text-sm font-medium text-[#334155] transition-colors hover:border-[#93C5FD] hover:bg-white hover:text-[#0F274A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] whitespace-nowrap shrink-0"
              aria-label="กลับหน้าหลัก"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">ออก</span>
            </button>
            <div className="flex items-center gap-2 text-sm text-[#475569]">
              <span className="font-semibold text-[#0F274A]">ระดับ{diffConfig.label}</span>
              <span aria-hidden="true">·</span>
              <span>{diffConfig.operatorsLabel}</span>
            </div>
          </div>

          {/* Numeric telemetry */}
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="text-right">
              <p className="text-[11px] font-medium text-[#64748B]">เวลาเหลือ</p>
              <div
                className={`flex items-center justify-end gap-1 font-display text-2xl font-extrabold tabular-nums leading-none sm:text-3xl ${
                  isUrgent ? 'text-[#DC2626]' : 'text-[#0F274A]'
                }`}
              >
                <Timer className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" aria-hidden="true" />
                <span>{displayTime}</span>
                <span className="font-sans text-xs font-medium text-[#64748B]">วิ</span>
              </div>
            </div>

            <div className="h-8 w-px bg-[#E2E8F0]" aria-hidden="true" />

            <div className="text-right">
              <p className="text-[11px] font-medium text-[#64748B]">คะแนน</p>
              <p className="font-display text-2xl font-extrabold tabular-nums leading-none text-[#1D4ED8] sm:text-3xl">
                {score}
              </p>
            </div>

            <div className="hidden h-8 w-px bg-[#E2E8F0] sm:block" aria-hidden="true" />

            <div className="hidden text-right sm:block">
              <p className="text-[11px] font-medium text-[#64748B]">สูงสุด</p>
              <p className="flex items-center justify-end gap-1 font-display text-xl font-bold tabular-nums leading-none text-[#0F274A]">
                <Trophy className="h-4 w-4 text-[#EAB308]" aria-hidden="true" />
                <span>{Math.max(highScore, score)}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Countdown Progress Bar */}
        <div className="mt-4">
          <div
            className="h-3 w-full overflow-hidden rounded-full bg-[#E6EDF7]"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={GAME_DURATION_SECONDS}
            aria-valuenow={displayTime}
            aria-label={`เวลาคงเหลือ ${displayTime} วินาที`}
          >
            <div
              className={`h-full origin-left rounded-full transition-[background-color] duration-200 ${
                isUrgent
                  ? 'bg-[#DC2626]'
                  : timeLeft <= 25
                  ? 'bg-[#EAB308]'
                  : 'bg-[#1D4ED8]'
              }`}
              style={{
                transform: `scaleX(${progressRatio})`,
                willChange: 'transform',
              }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className={isUrgent ? 'font-semibold text-[#DC2626]' : 'text-[#64748B]'}>
              {isUrgent ? 'ใกล้หมดเวลาแล้ว เร่งมือเลย' : `ตอบผิดหัก ${WRONG_PENALTY_SECONDS} วินาที`}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold tabular-nums text-[#0F274A]">
              <Flame
                className={`h-3.5 w-3.5 ${streak >= 3 ? 'text-[#EA580C]' : 'text-[#94A3B8]'}`}
                aria-hidden="true"
              />
              <span>คอมโบ {streak}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Question Stage */}
      <section
        className={`relative flex min-h-[190px] flex-col items-center justify-center rounded-3xl bg-[#0F274A] px-6 py-8 text-center text-white shadow-[0_16px_36px_-20px_rgba(15,39,74,0.5)] transition-colors duration-150 sm:min-h-[220px] sm:py-10 ${
          pulseState === 'wrong'
            ? 'animate-shake ring-4 ring-[#EF4444]/60'
            : pulseState === 'correct'
            ? 'animate-correct ring-4 ring-[#FACC15]/70'
            : ''
        }`}
        aria-live="polite"
      >
        {/* Floating feedback text */}
        {feedback && (
          <div
            key={feedback.seq}
            className={`animate-float-feedback pointer-events-none absolute left-1/2 top-5 z-10 inline-flex items-center gap-1 rounded-full px-3.5 py-1 text-sm font-bold shadow-md ${
              feedback.type === 'correct'
                ? 'bg-[#FACC15] text-[#0F274A]'
                : 'bg-[#DC2626] text-white'
            }`}
          >
            {feedback.type === 'correct' ? (
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <X className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span className="tabular-nums">{feedback.text}</span>
          </div>
        )}

        <p className="text-xs font-medium text-[#CBD5E1] sm:text-sm">
          ข้อที่ {question.id} · คำนวณหาคำตอบที่ถูกต้อง
        </p>

        <div
          key={question.id}
          className="font-display mt-3 animate-pop-in text-[clamp(2.5rem,9vw,4.5rem)] font-extrabold leading-none tracking-tight text-white tabular-nums"
        >
          {question.expression}
          <span className="ml-3 text-[#FACC15]">= ?</span>
        </div>

        {/* Typed answer preview for keypad mode */}
        {inputMode === 'keypad' && (
          <div className="mt-6 flex min-h-[56px] w-full max-w-[260px] items-center justify-center rounded-2xl border border-white/20 bg-white/10 px-5 py-2.5">
            <span
              className={`font-display text-3xl font-bold tabular-nums ${
                keypadValue ? 'text-[#FACC15]' : 'text-white/40'
              }`}
            >
              {keypadValue || 'พิมพ์คำตอบ'}
            </span>
          </div>
        )}
      </section>

      {/* Answer Input Area (Thumb-friendly bottom zone) */}
      {inputMode === 'choice' ? (
        <section aria-label="ตัวเลือกคำตอบ" className="grid grid-cols-2 gap-3 sm:gap-4">
          {question.choices.map((choice, idx) => {
            const matchesCurrent =
              lastSelected !== null &&
              lastSelected.qid === question.id &&
              lastSelected.val === choice;
            const wasWrong = pulseState === 'wrong' && matchesCurrent;
            const wasCorrect = pulseState === 'correct' && matchesCurrent;
            return (
              <button
                key={`${question.id}-${idx}`}
                type="button"
                onClick={() => handleChoiceClick(choice)}
                className={`group relative flex min-h-[84px] items-center justify-center rounded-2xl border-2 px-4 py-5 font-display text-[clamp(1.75rem,5vw,2.5rem)] font-bold tabular-nums transition-all duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] sm:min-h-[104px] ${
                  wasCorrect
                    ? 'border-[#EAB308] bg-[#FACC15] text-[#0F274A]'
                    : wasWrong
                    ? 'border-[#DC2626] bg-[#FEE2E2] text-[#991B1B]'
                    : 'border-[#DCE5F2] bg-white text-[#0F274A] shadow-[0_4px_0_0_#DCE5F2] hover:border-[#1D4ED8] hover:bg-[#EFF6FF] hover:shadow-[0_4px_0_0_#93C5FD]'
                }`}
              >
                <span className="absolute left-3.5 top-3 hidden font-sans text-xs font-semibold text-[#94A3B8] group-hover:text-[#1D4ED8] sm:inline">
                  {idx + 1}
                </span>
                <span>{choice}</span>
              </button>
            );
          })}
        </section>
      ) : (
        <section
          aria-label="คีย์แพดตัวเลข"
          className="rounded-3xl border border-[#DCE5F2] bg-white p-3 shadow-[0_10px_28px_-18px_rgba(15,39,74,0.18)] sm:p-4"
        >
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {['7', '8', '9', '4', '5', '6', '1', '2', '3'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => onKeypadDigit(digit)}
                className="flex min-h-[56px] items-center justify-center rounded-2xl border border-[#E2E8F0] bg-[#F8FAFD] font-display text-2xl font-bold tabular-nums text-[#0F274A] shadow-[0_3px_0_0_#E2E8F0] transition-all duration-100 hover:border-[#93C5FD] hover:bg-[#EFF6FF] active:translate-y-0.5 active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] sm:min-h-[62px]"
              >
                {digit}
              </button>
            ))}

            <button
              type="button"
              onClick={onKeypadToggleSign}
              aria-label="สลับเครื่องหมายบวกหรือลบ"
              className="flex min-h-[56px] items-center justify-center gap-1 rounded-2xl border border-[#E2E8F0] bg-[#EEF3FA] font-display text-xl font-bold text-[#0F274A] shadow-[0_3px_0_0_#CBD5E1] transition-all duration-100 hover:bg-[#E2E8F0] active:translate-y-0.5 active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] sm:min-h-[62px]"
            >
              <Minus className="h-5 w-5" aria-hidden="true" />
              <span className="text-sm font-sans font-semibold">ลบ</span>
            </button>

            <button
              type="button"
              onClick={() => onKeypadDigit('0')}
              className="flex min-h-[56px] items-center justify-center rounded-2xl border border-[#E2E8F0] bg-[#F8FAFD] font-display text-2xl font-bold tabular-nums text-[#0F274A] shadow-[0_3px_0_0_#E2E8F0] transition-all duration-100 hover:border-[#93C5FD] hover:bg-[#EFF6FF] active:translate-y-0.5 active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] sm:min-h-[62px]"
            >
              0
            </button>

            <button
              type="button"
              onClick={onKeypadBackspace}
              aria-label="ลบตัวเลขล่าสุด"
              className="flex min-h-[56px] items-center justify-center gap-1.5 rounded-2xl border border-[#E2E8F0] bg-[#EEF3FA] text-sm font-semibold text-[#334155] shadow-[0_3px_0_0_#CBD5E1] transition-all duration-100 hover:bg-[#E2E8F0] active:translate-y-0.5 active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] sm:min-h-[62px]"
            >
              <Delete className="h-5 w-5" aria-hidden="true" />
              <span>ย้อนกลับ</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onKeypadSubmit}
            disabled={!keypadValue || keypadValue === '-'}
            className="mt-3 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-[#FACC15] px-6 py-3 text-base font-bold text-[#0F274A] shadow-[0_5px_0_0_#CA8A04] transition-all duration-150 hover:bg-[#FDE047] active:translate-y-0.5 active:shadow-[0_2px_0_0_#CA8A04] disabled:cursor-not-allowed disabled:bg-[#E2E8F0] disabled:text-[#94A3B8] disabled:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            <Check className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>ยืนยันคำตอบ</span>
          </button>
        </section>
      )}
    </div>
  );
}
