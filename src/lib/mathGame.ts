export type Difficulty = 'easy' | 'medium' | 'hard';
export type InputMode = 'choice' | 'keypad';
export type GamePhase = 'TITLE_MENU' | 'PLAYING' | 'GAME_OVER';

export interface DifficultyConfig {
  id: Difficulty;
  label: string;
  shortDesc: string;
  operatorsLabel: string;
  example: string;
  badgeColor: string;
  accentText: string;
}

export const GAME_DURATION_SECONDS = 60;
export const WRONG_PENALTY_SECONDS = 2;

export const DIFFICULTIES: Record<Difficulty, DifficultyConfig> = {
  easy: {
    id: 'easy',
    label: 'ง่าย',
    shortDesc: 'บวกและลบตัวเลขพื้นฐาน',
    operatorsLabel: 'บวก / ลบ',
    example: '18 + 27',
    badgeColor: 'bg-[#DBEAFE] text-[#1D4ED8]',
    accentText: 'text-[#1D4ED8]',
  },
  medium: {
    id: 'medium',
    label: 'กลาง',
    shortDesc: 'คูณและหารลงตัว ฝึกความคล่อง',
    operatorsLabel: 'คูณ / หาร',
    example: '72 ÷ 8',
    badgeColor: 'bg-[#FEF08A] text-[#0F274A]',
    accentText: 'text-[#0F274A]',
  },
  hard: {
    id: 'hard',
    label: 'ยาก',
    shortDesc: 'ผสมทุกเครื่องหมายและเลขติดลบ',
    operatorsLabel: 'ผสม / เลขติดลบ',
    example: '(-6) × 7 + 15',
    badgeColor: 'bg-[#0F274A] text-[#FACC15]',
    accentText: 'text-[#0F274A]',
  },
};

export interface MathQuestion {
  id: number;
  expression: string;
  answer: number;
  choices: number[];
  difficulty: Difficulty;
}

export interface MistakeRecord {
  expression: string;
  userAnswer: string;
  correctAnswer: number;
}

export interface GameSummary {
  difficulty: Difficulty;
  inputMode: InputMode;
  score: number;
  highScoreBefore: number;
  isNewRecord: boolean;
  totalAttempts: number;
  correctCount: number;
  wrongCount: number;
  maxStreak: number;
  accuracy: number;
  avgSecondsPerCorrect: number;
  mistakes: MistakeRecord[];
}

export interface HighScoreStore {
  easy: number;
  medium: number;
  hard: number;
  bestStreak: number;
  totalGames: number;
}

const STORAGE_KEY = 'waisamong_math_highscores_v1';

export function loadHighScores(): HighScoreStore {
  const fallback: HighScoreStore = {
    easy: 0,
    medium: 0,
    hard: 0,
    bestStreak: 0,
    totalGames: 0,
  };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<HighScoreStore>;
    return {
      easy: Number.isFinite(parsed.easy) && (parsed.easy ?? 0) >= 0 ? Math.floor(parsed.easy!) : 0,
      medium:
        Number.isFinite(parsed.medium) && (parsed.medium ?? 0) >= 0 ? Math.floor(parsed.medium!) : 0,
      hard: Number.isFinite(parsed.hard) && (parsed.hard ?? 0) >= 0 ? Math.floor(parsed.hard!) : 0,
      bestStreak:
        Number.isFinite(parsed.bestStreak) && (parsed.bestStreak ?? 0) >= 0
          ? Math.floor(parsed.bestStreak!)
          : 0,
      totalGames:
        Number.isFinite(parsed.totalGames) && (parsed.totalGames ?? 0) >= 0
          ? Math.floor(parsed.totalGames!)
          : 0,
    };
  } catch {
    return fallback;
  }
}

export function saveGameScore(
  difficulty: Difficulty,
  score: number,
  maxStreak: number
): { store: HighScoreStore; isNewRecord: boolean; previousBest: number } {
  const current = loadHighScores();
  const previousBest = current[difficulty];
  const isNewRecord = score > previousBest;
  const updated: HighScoreStore = {
    ...current,
    [difficulty]: isNewRecord ? score : previousBest,
    bestStreak: Math.max(current.bestStreak, maxStreak),
    totalGames: current.totalGames + 1,
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota or private browsing errors
  }
  return { store: updated, isNewRecord, previousBest };
}

export function clearHighScores(): HighScoreStore {
  const empty: HighScoreStore = {
    easy: 0,
    medium: 0,
    hard: 0,
    bestStreak: 0,
    totalGames: 0,
  };
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return empty;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function formatNumForExpr(n: number): string {
  return n < 0 ? `(${n})` : `${n}`;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateDistractors(answer: number, difficulty: Difficulty): number[] {
  const set = new Set<number>([answer]);
  const candidates: number[] = [];

  if (difficulty === 'easy') {
    candidates.push(
      answer + 1,
      answer - 1,
      answer + 2,
      answer - 2,
      answer + 3,
      answer - 3,
      answer + 10,
      answer - 10
    );
  } else if (difficulty === 'medium') {
    candidates.push(
      answer + 1,
      answer - 1,
      answer + 2,
      answer - 2,
      answer + 4,
      answer - 4,
      answer + 6,
      answer - 6,
      answer + 8,
      answer - 8,
      answer + 10,
      answer - 10
    );
  } else {
    candidates.push(
      answer + 1,
      answer - 1,
      answer + 2,
      answer - 2,
      answer + 5,
      answer - 5,
      answer + 10,
      answer - 10,
      -answer
    );
    if (answer !== 0) {
      candidates.push(-answer + 2, -answer - 2);
    }
  }

  const validCandidates = shuffle(
    candidates.filter((c) => {
      if (c === answer) return false;
      if (difficulty === 'easy' && c < 0) return false;
      if (difficulty === 'medium' && c <= 0) return false;
      return true;
    })
  );

  for (const val of validCandidates) {
    if (set.size >= 4) break;
    set.add(val);
  }

  // Fallback loop if somehow fewer than 4 choices
  let offset = 3;
  while (set.size < 4) {
    const fallbackVal = answer + offset;
    if (difficulty === 'hard' || fallbackVal >= 0) {
      set.add(fallbackVal);
    }
    offset = offset > 0 ? -offset : -offset + 1;
  }

  return shuffle(Array.from(set));
}

export function generateQuestion(difficulty: Difficulty, id: number): MathQuestion {
  let expression = '';
  let answer = 0;

  if (difficulty === 'easy') {
    const isAdd = Math.random() < 0.52;
    if (isAdd) {
      const a = randInt(4, 49);
      const b = randInt(3, 39);
      expression = `${a} + ${b}`;
      answer = a + b;
    } else {
      const a = randInt(12, 65);
      const b = randInt(3, a);
      expression = `${a} − ${b}`;
      answer = a - b;
    }
  } else if (difficulty === 'medium') {
    const isMultiply = Math.random() < 0.55;
    if (isMultiply) {
      const a = randInt(3, 12);
      const b = randInt(3, 12);
      expression = `${a} × ${b}`;
      answer = a * b;
    } else {
      const divisor = randInt(2, 12);
      const quotient = randInt(2, 12);
      const dividend = divisor * quotient;
      expression = `${dividend} ÷ ${divisor}`;
      answer = quotient;
    }
  } else {
    const pattern = randInt(0, 3);
    if (pattern === 0) {
      // Negative addition/subtraction
      const a = randInt(-25, 25);
      const b = randInt(-25, 25);
      const op = Math.random() < 0.5 ? '+' : '−';
      if (op === '+') {
        expression = `${formatNumForExpr(a)} + ${formatNumForExpr(b)}`;
        answer = a + b;
      } else {
        expression = `${formatNumForExpr(a)} − ${formatNumForExpr(b)}`;
        answer = a - b;
      }
    } else if (pattern === 1) {
      // Negative multiplication
      let a = randInt(-12, 12);
      let b = randInt(-12, 12);
      if (a === 0) a = -4;
      if (b === 0) b = 6;
      if (a > 0 && b > 0) a = -a;
      expression = `${formatNumForExpr(a)} × ${formatNumForExpr(b)}`;
      answer = a * b;
    } else if (pattern === 2) {
      // Negative exact division
      let divisor = randInt(-9, 9);
      let quotient = randInt(-9, 9);
      if (divisor === 0) divisor = -3;
      if (divisor === 1 || divisor === -1) divisor = -4;
      if (quotient === 0) quotient = -5;
      if (divisor > 0 && quotient > 0) quotient = -quotient;
      const dividend = divisor * quotient;
      expression = `${formatNumForExpr(dividend)} ÷ ${formatNumForExpr(divisor)}`;
      answer = quotient;
    } else {
      // Mixed two-step: a × b ± c
      const a = randInt(-6, 9) || -3;
      const b = randInt(2, 7);
      const c = randInt(1, 18);
      const isAdd = Math.random() < 0.5;
      expression = isAdd
        ? `${formatNumForExpr(a)} × ${b} + ${c}`
        : `${formatNumForExpr(a)} × ${b} − ${c}`;
      answer = isAdd ? a * b + c : a * b - c;
    }
  }

  return {
    id,
    expression,
    answer,
    choices: generateDistractors(answer, difficulty),
    difficulty,
  };
}

// Lightweight Web Audio API sound effects (no external audio files required)
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(
  type: 'correct' | 'wrong' | 'click' | 'tick' | 'finish' | 'record',
  enabled: boolean,
  streak = 0
): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const makeOsc = (
    freq: number,
    endFreq: number | null,
    wave: OscillatorType,
    startOffset: number,
    duration: number,
    volume: number
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + startOffset + duration);
    }
    gain.gain.setValueAtTime(0.0001, now + startOffset);
    gain.gain.linearRampToValueAtTime(volume, now + startOffset + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration + 0.02);
  };

  if (type === 'correct') {
    const boost = Math.min(streak, 10) * 18;
    makeOsc(523.25 + boost, 659.25 + boost, 'triangle', 0, 0.11, 0.14);
    makeOsc(659.25 + boost, 783.99 + boost, 'triangle', 0.06, 0.14, 0.12);
  } else if (type === 'wrong') {
    makeOsc(210, 145, 'sawtooth', 0, 0.16, 0.09);
    makeOsc(170, 120, 'triangle', 0.07, 0.18, 0.08);
  } else if (type === 'click') {
    makeOsc(480, 360, 'sine', 0, 0.045, 0.05);
  } else if (type === 'tick') {
    makeOsc(880, 620, 'sine', 0, 0.05, 0.05);
  } else if (type === 'finish') {
    makeOsc(523.25, null, 'triangle', 0, 0.14, 0.12);
    makeOsc(659.25, null, 'triangle', 0.11, 0.14, 0.12);
    makeOsc(783.99, null, 'triangle', 0.22, 0.28, 0.14);
  } else if (type === 'record') {
    makeOsc(523.25, null, 'triangle', 0, 0.12, 0.12);
    makeOsc(659.25, null, 'triangle', 0.09, 0.12, 0.12);
    makeOsc(783.99, null, 'triangle', 0.18, 0.12, 0.13);
    makeOsc(1046.5, null, 'triangle', 0.27, 0.35, 0.15);
  }
}
