import { ArrowRight, Grid2X2, Keyboard, RotateCcw, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  DIFFICULTIES,
  Difficulty,
  GAME_DURATION_SECONDS,
  HighScoreStore,
  InputMode,
  WRONG_PENALTY_SECONDS,
} from '../lib/mathGame';

interface TitleScreenProps {
  difficulty: Difficulty;
  inputMode: InputMode;
  highScores: HighScoreStore;
  onSelectDifficulty: (d: Difficulty) => void;
  onSelectInputMode: (m: InputMode) => void;
  onStart: () => void;
  onResetScores: () => void;
}

const DIFFICULTY_ORDER: Difficulty[] = ['easy', 'medium', 'hard'];

export function TitleScreen({
  difficulty,
  inputMode,
  highScores,
  onSelectDifficulty,
  onSelectInputMode,
  onStart,
  onResetScores,
}: TitleScreenProps) {
  const selectedConfig = DIFFICULTIES[difficulty];
  const [confirmReset, setConfirmReset] = useState(false);
  const hasAnyScore =
    highScores.easy > 0 || highScores.medium > 0 || highScores.hard > 0 || highScores.totalGames > 0;

  useEffect(() => {
    if (!confirmReset) return;
    const id = window.setTimeout(() => setConfirmReset(false), 3000);
    return () => window.clearTimeout(id);
  }, [confirmReset]);

  return (
    <div className="mx-auto w-full max-w-5xl animate-pop-in">
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left column: Primary setup & Start CTA */}
        <section className="flex flex-col justify-between rounded-3xl border border-[#DCE5F2] bg-white p-6 shadow-[0_10px_30px_-18px_rgba(15,39,74,0.18)] sm:p-8 lg:col-span-7">
          <div>
            <p className="text-sm font-medium text-[#1D4ED8]">
              ฝึกสมาธิและความแม่นยำ · โหมดจับเวลา {GAME_DURATION_SECONDS} วินาที
            </p>
            <h1 className="font-display mt-2 text-[clamp(2rem,4.5vw,3.1rem)] font-bold leading-[1.12] tracking-tight text-[#0F274A] [text-wrap:balance]">
              ตอบให้ไว แม่นยำทุกข้อในหนึ่งนาที
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#475569] sm:text-base">
              เลือกระดับความยากและรูปแบบการตอบแล้วเริ่มแข่งขันได้ทันที เหมาะสำหรับฝึกฝนรายบุคคลหรือเปิดเล่นแข่งกันหน้าห้องเรียน
            </p>

            {/* Difficulty selector */}
            <div className="mt-7">
              <div className="mb-2.5 flex items-baseline justify-between">
                <h2 className="text-sm font-semibold text-[#0F274A]">1. เลือกระดับความยาก</h2>
                <span className="text-xs text-[#64748B]">สถิติสูงสุดแยกตามระดับ</span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3" role="radiogroup" aria-label="เลือกระดับความยาก">
                {DIFFICULTY_ORDER.map((id) => {
                  const item = DIFFICULTIES[id];
                  const active = difficulty === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => onSelectDifficulty(id)}
                      className={`group flex min-h-[104px] flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] active:scale-[0.98] ${
                        active
                          ? 'border-[#1D4ED8] bg-[#EFF6FF] shadow-[0_0_0_1px_#1D4ED8]'
                          : 'border-[#E2E8F0] bg-[#F8FAFD] hover:border-[#93C5FD] hover:bg-white'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="font-display text-lg font-bold text-[#0F274A]">
                          {item.label}
                        </span>
                        <span
                          className={`text-xs font-semibold tabular-nums ${
                            active ? 'text-[#1D4ED8]' : 'text-[#64748B]'
                          }`}
                        >
                          สูงสุด {highScores[id]}
                        </span>
                      </div>
                      <div className="mt-2">
                        <p className="text-xs font-medium text-[#334155]">{item.operatorsLabel}</p>
                        <p className="font-display mt-0.5 text-sm font-semibold tabular-nums text-[#64748B]">
                          เช่น {item.example}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Input mode selector */}
            <div className="mt-6">
              <h2 className="mb-2.5 text-sm font-semibold text-[#0F274A]">2. เลือกรูปแบบการตอบ</h2>
              <div
                className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[#EEF3FA] p-1.5"
                role="radiogroup"
                aria-label="เลือกรูปแบบการตอบ"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={inputMode === 'choice'}
                  onClick={() => onSelectInputMode('choice')}
                  className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] whitespace-nowrap shrink-0 ${
                    inputMode === 'choice'
                      ? 'bg-white text-[#0F274A] shadow-sm'
                      : 'text-[#475569] hover:text-[#0F274A]'
                  }`}
                >
                  <Grid2X2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>ตัวเลือก 4 ข้อ</span>
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={inputMode === 'keypad'}
                  onClick={() => onSelectInputMode('keypad')}
                  className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] whitespace-nowrap shrink-0 ${
                    inputMode === 'keypad'
                      ? 'bg-white text-[#0F274A] shadow-sm'
                      : 'text-[#475569] hover:text-[#0F274A]'
                  }`}
                >
                  <Keyboard className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>คีย์แพดตัวเลข</span>
                </button>
              </div>
            </div>
          </div>

          {/* Primary Start Action */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={onStart}
              className="flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[#FACC15] px-8 py-3.5 text-base font-bold text-[#0F274A] shadow-[0_6px_0_0_#CA8A04] transition-all duration-150 hover:bg-[#FDE047] active:translate-y-1 active:shadow-[0_2px_0_0_#CA8A04] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8] sm:w-auto sm:min-w-[260px] whitespace-nowrap shrink-0"
            >
              <span>เริ่มแข่ง {GAME_DURATION_SECONDS} วินาที</span>
              <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
            </button>
            <p className="text-center text-xs text-[#64748B] sm:text-right">
              ระดับ{selectedConfig.label} · {inputMode === 'choice' ? 'กดเลือกหรือปุ่ม 1–4' : 'พิมพ์คำตอบและกด Enter'}
            </p>
          </div>
        </section>

        {/* Right column: Classroom Scoreboard & Rules */}
        <aside className="flex flex-col justify-between rounded-3xl bg-[#0F274A] p-6 text-white shadow-[0_14px_34px_-18px_rgba(15,39,74,0.45)] sm:p-8 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Trophy className="h-5 w-5 text-[#FACC15]" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold tracking-tight">สถิติสูงสุดในเครื่อง</h2>
              </div>
              {hasAnyScore && (
                <button
                  type="button"
                  onClick={() => {
                    if (confirmReset) {
                      onResetScores();
                      setConfirmReset(false);
                    } else {
                      setConfirmReset(true);
                    }
                  }}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15] whitespace-nowrap shrink-0 ${
                    confirmReset
                      ? 'bg-[#DC2626] text-white hover:bg-[#B91C1C]'
                      : 'text-[#CBD5E1] hover:bg-white/10 hover:text-white'
                  }`}
                  title="ล้างสถิติทั้งหมด"
                >
                  <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{confirmReset ? 'ยืนยันล้าง?' : 'ล้างสถิติ'}</span>
                </button>
              )}
            </div>

            <div className="mt-5 divide-y divide-white/10 border-y border-white/10">
              {DIFFICULTY_ORDER.map((id) => {
                const item = DIFFICULTIES[id];
                const isSelected = difficulty === id;
                return (
                  <div
                    key={id}
                    className={`flex items-center justify-between py-4 transition-opacity ${
                      isSelected ? 'opacity-100' : 'opacity-80'
                    }`}
                  >
                    <div>
                      <p className="font-display text-lg font-bold text-white">
                        ระดับ{item.label}
                      </p>
                      <p className="text-xs text-[#CBD5E1]">{item.operatorsLabel}</p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`font-display text-3xl font-extrabold tabular-nums ${
                          isSelected ? 'text-[#FACC15]' : 'text-white'
                        }`}
                      >
                        {highScores[id]}
                      </span>
                      <span className="ml-1.5 text-xs text-[#CBD5E1]">ข้อ</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between text-xs text-[#CBD5E1]">
              <span>
                คอมโบสูงสุดตลอดกาล <strong className="ml-1 text-white tabular-nums">{highScores.bestStreak}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                เล่นแล้ว <strong className="ml-1 text-white tabular-nums">{highScores.totalGames}</strong> รอบ
              </span>
            </div>
          </div>

          <div className="mt-8 border-t border-white/10 pt-5">
            <h3 className="text-sm font-semibold text-[#FACC15]">กติกาการนับคะแนน</h3>
            <dl className="mt-3 space-y-2 text-sm text-[#E2E8F0]">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#CBD5E1]">เวลาแข่งขัน</dt>
                <dd className="font-semibold tabular-nums">{GAME_DURATION_SECONDS} วินาที</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#CBD5E1]">ตอบถูก</dt>
                <dd className="font-semibold text-[#4ADE80] tabular-nums">+1 คะแนน</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#CBD5E1]">ตอบผิด</dt>
                <dd className="font-semibold text-[#FCA5A5] tabular-nums">
                  −{WRONG_PENALTY_SECONDS} วินาที
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
