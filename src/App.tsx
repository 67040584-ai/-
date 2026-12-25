import { Volume2, VolumeX, Zap } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FeedbackBanner, PlayingScreen } from './components/PlayingScreen';
import { SummaryScreen } from './components/SummaryScreen';
import { TitleScreen } from './components/TitleScreen';
import {
  clearHighScores,
  Difficulty,
  GAME_DURATION_SECONDS,
  GamePhase,
  GameSummary,
  generateQuestion,
  HighScoreStore,
  InputMode,
  loadHighScores,
  MathQuestion,
  MistakeRecord,
  playTone,
  saveGameScore,
  WRONG_PENALTY_SECONDS,
} from './lib/mathGame';

const SOUND_PREF_KEY = 'waisamong_sound_enabled_v1';

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [inputMode, setInputMode] = useState<InputMode>('choice');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(SOUND_PREF_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [highScores, setHighScores] = useState<HighScoreStore>(() => loadHighScores());

  // Active game state
  const [timeLeft, setTimeLeft] = useState<number>(GAME_DURATION_SECONDS);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [maxStreak, setMaxStreak] = useState<number>(0);
  const [wrongCount, setWrongCount] = useState<number>(0);
  const [question, setQuestion] = useState<MathQuestion>(() => generateQuestion('easy', 1));
  const [keypadValue, setKeypadValue] = useState<string>('');
  const [feedback, setFeedback] = useState<FeedbackBanner | null>(null);
  const [summary, setSummary] = useState<GameSummary | null>(null);
  const [mistakes, setMistakes] = useState<MistakeRecord[]>([]);

  // Refs for accurate timer & finalization
  const endTimeRef = useRef<number>(0);
  const lastTickSecRef = useRef<number>(GAME_DURATION_SECONDS);
  const feedbackSeqRef = useRef<number>(0);
  const gameFinishedRef = useRef<boolean>(false);

  const statsRef = useRef({
    difficulty: 'easy' as Difficulty,
    inputMode: 'choice' as InputMode,
    score: 0,
    wrongCount: 0,
    maxStreak: 0,
    mistakes: [] as MistakeRecord[],
  });

  useEffect(() => {
    statsRef.current = { difficulty, inputMode, score, wrongCount, maxStreak, mistakes };
  }, [difficulty, inputMode, score, wrongCount, maxStreak, mistakes]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SOUND_PREF_KEY, String(next));
      } catch {
        // Ignore
      }
      if (next) {
        playTone('click', true);
      }
      return next;
    });
  }, []);

  const finishGame = useCallback(() => {
    if (gameFinishedRef.current) return;
    gameFinishedRef.current = true;

    const current = statsRef.current;
    const totalAttempts = current.score + current.wrongCount;
    const accuracy = totalAttempts > 0 ? Math.round((current.score / totalAttempts) * 100) : 0;
    const avgSecondsPerCorrect =
      current.score > 0 ? GAME_DURATION_SECONDS / current.score : 0;

    const { store, isNewRecord, previousBest } = saveGameScore(
      current.difficulty,
      current.score,
      current.maxStreak
    );

    setHighScores(store);
    setTimeLeft(0);
    setSummary({
      difficulty: current.difficulty,
      inputMode: current.inputMode,
      score: current.score,
      highScoreBefore: previousBest,
      isNewRecord,
      totalAttempts,
      correctCount: current.score,
      wrongCount: current.wrongCount,
      maxStreak: current.maxStreak,
      accuracy,
      avgSecondsPerCorrect,
      mistakes: current.mistakes,
    });
    setPhase('GAME_OVER');
    playTone(isNewRecord && current.score > 0 ? 'record' : 'finish', soundEnabled);
  }, [soundEnabled]);

  const startGame = useCallback(
    (targetDifficulty?: Difficulty, targetMode?: InputMode) => {
      const chosenDiff = targetDifficulty ?? difficulty;
      const chosenMode = targetMode ?? inputMode;
      gameFinishedRef.current = false;
      setDifficulty(chosenDiff);
      setInputMode(chosenMode);
      setScore(0);
      setStreak(0);
      setMaxStreak(0);
      setWrongCount(0);
      setMistakes([]);
      setKeypadValue('');
      setFeedback(null);
      setSummary(null);
      setQuestion(generateQuestion(chosenDiff, 1));
      setTimeLeft(GAME_DURATION_SECONDS);
      endTimeRef.current = performance.now() + GAME_DURATION_SECONDS * 1000;
      lastTickSecRef.current = GAME_DURATION_SECONDS;
      statsRef.current = {
        difficulty: chosenDiff,
        inputMode: chosenMode,
        score: 0,
        wrongCount: 0,
        maxStreak: 0,
        mistakes: [],
      };
      setPhase('PLAYING');
      playTone('click', soundEnabled);
    },
    [difficulty, inputMode, soundEnabled]
  );

  // High-precision countdown loop
  useEffect(() => {
    if (phase !== 'PLAYING') return;

    let rafId = 0;
    const tick = (now: number) => {
      const remaining = (endTimeRef.current - now) / 1000;
      if (remaining <= 0) {
        finishGame();
        return;
      }
      setTimeLeft(remaining);

      const ceilSec = Math.ceil(remaining);
      if (ceilSec <= 5 && ceilSec < lastTickSecRef.current) {
        lastTickSecRef.current = ceilSec;
        playTone('tick', soundEnabled);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase, finishGame, soundEnabled]);

  const submitAnswer = useCallback(
    (rawValue: number, displayText: string) => {
      if (phase !== 'PLAYING' || gameFinishedRef.current) return;

      const isCorrect = rawValue === question.answer;
      feedbackSeqRef.current += 1;

      if (isCorrect) {
        const nextStreak = streak + 1;
        const nextScore = statsRef.current.score + 1;
        const nextMaxStreak = Math.max(statsRef.current.maxStreak, nextStreak);
        statsRef.current.score = nextScore;
        statsRef.current.maxStreak = nextMaxStreak;
        setScore(nextScore);
        setStreak(nextStreak);
        setMaxStreak(nextMaxStreak);
        setFeedback({ seq: feedbackSeqRef.current, type: 'correct', text: '+1 คะแนน' });
        playTone('correct', soundEnabled, nextStreak);
        setQuestion((prev) => generateQuestion(difficulty, prev.id + 1));
      } else {
        endTimeRef.current -= WRONG_PENALTY_SECONDS * 1000;
        const remainingNow = (endTimeRef.current - performance.now()) / 1000;

        const nextWrongCount = statsRef.current.wrongCount + 1;
        statsRef.current.wrongCount = nextWrongCount;
        setWrongCount(nextWrongCount);
        setStreak(0);
        const nextMistakes = [
          ...statsRef.current.mistakes,
          {
            expression: question.expression,
            userAnswer: displayText,
            correctAnswer: question.answer,
          },
        ];
        statsRef.current.mistakes = nextMistakes;
        setMistakes(nextMistakes);

        setFeedback({
          seq: feedbackSeqRef.current,
          type: 'wrong',
          text: `−${WRONG_PENALTY_SECONDS} วิ`,
        });
        playTone('wrong', soundEnabled);

        if (remainingNow <= 0) {
          finishGame();
          return;
        }
        setTimeLeft(remainingNow);
        setQuestion((prev) => generateQuestion(difficulty, prev.id + 1));
      }

      setKeypadValue('');
    },
    [phase, question, streak, difficulty, soundEnabled, finishGame]
  );

  const handleKeypadDigit = useCallback(
    (digit: string) => {
      setKeypadValue((prev) => {
        if (prev.replace('-', '').length >= 5) return prev;
        if (prev === '0') return digit;
        if (prev === '-0') return `-${digit}`;
        return prev + digit;
      });
      playTone('click', soundEnabled);
    },
    [soundEnabled]
  );

  const handleKeypadToggleSign = useCallback(() => {
    setKeypadValue((prev) => {
      if (prev.startsWith('-')) return prev.slice(1);
      return `-${prev}`;
    });
    playTone('click', soundEnabled);
  }, [soundEnabled]);

  const handleKeypadBackspace = useCallback(() => {
    setKeypadValue((prev) => prev.slice(0, -1));
    playTone('click', soundEnabled);
  }, [soundEnabled]);

  const handleKeypadSubmit = useCallback(() => {
    if (!keypadValue || keypadValue === '-') return;
    const parsed = Number.parseInt(keypadValue, 10);
    if (!Number.isFinite(parsed)) return;
    submitAnswer(parsed, keypadValue);
  }, [keypadValue, submitAnswer]);

  const handleExitToTitle = useCallback(() => {
    gameFinishedRef.current = true;
    setPhase('TITLE_MENU');
    setFeedback(null);
    setKeypadValue('');
    playTone('click', soundEnabled);
  }, [soundEnabled]);

  const handleResetScores = useCallback(() => {
    const empty = clearHighScores();
    setHighScores(empty);
    playTone('click', soundEnabled);
  }, [soundEnabled]);

  // Keyboard shortcuts during gameplay
  useEffect(() => {
    if (phase !== 'PLAYING') return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleExitToTitle();
        return;
      }

      if (inputMode === 'choice') {
        const idx = Number.parseInt(e.key, 10) - 1;
        if (idx >= 0 && idx < 4 && question.choices[idx] !== undefined) {
          e.preventDefault();
          submitAnswer(question.choices[idx], String(question.choices[idx]));
        }
        return;
      }

      // Keypad keyboard bindings
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleKeypadDigit(e.key);
      } else if (e.key === '-') {
        e.preventDefault();
        handleKeypadToggleSign();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleKeypadBackspace();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleKeypadSubmit();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    phase,
    inputMode,
    question.choices,
    submitAnswer,
    handleKeypadDigit,
    handleKeypadToggleSign,
    handleKeypadBackspace,
    handleKeypadSubmit,
    handleExitToTitle,
  ]);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#F2F6FC] text-[#0F274A]">
      {/* Compact single-row header (3-zone contract) */}
      <header className="sticky top-0 z-20 border-b border-[#DCE5F2] bg-[#F2F6FC]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <button
            type="button"
            onClick={handleExitToTitle}
            className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight text-[#0F274A] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8] whitespace-nowrap shrink-0"
          >
            <Zap className="h-5 w-5 fill-[#FACC15] text-[#0F274A]" aria-hidden="true" />
            <span>ไวสมอง</span>
          </button>

          <nav className="hidden items-center gap-6 text-sm font-medium text-[#475569] sm:flex">
            <span className="whitespace-nowrap shrink-0">แข่งคิดเลขเร็ว 60 วินาที</span>
          </nav>

          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? 'ปิดเสียงเอฟเฟกต์' : 'เปิดเสียงเอฟเฟกต์'}
            aria-pressed={soundEnabled}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DCE5F2] bg-white px-3.5 text-sm font-medium text-[#0F274A] transition-colors hover:border-[#93C5FD] hover:bg-[#EFF6FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] whitespace-nowrap shrink-0"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
                <span className="hidden sm:inline">เสียงเปิด</span>
              </>
            ) : (
              <>
                <VolumeX className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
                <span className="hidden sm:inline">เสียงปิด</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex flex-1 flex-col justify-center px-4 py-6 sm:px-6 sm:py-10">
        {phase === 'TITLE_MENU' && (
          <TitleScreen
            difficulty={difficulty}
            inputMode={inputMode}
            highScores={highScores}
            onSelectDifficulty={(d) => {
              setDifficulty(d);
              playTone('click', soundEnabled);
            }}
            onSelectInputMode={(m) => {
              setInputMode(m);
              playTone('click', soundEnabled);
            }}
            onStart={() => startGame()}
            onResetScores={handleResetScores}
          />
        )}

        {phase === 'PLAYING' && (
          <PlayingScreen
            difficulty={difficulty}
            inputMode={inputMode}
            timeLeft={timeLeft}
            score={score}
            highScore={highScores[difficulty]}
            streak={streak}
            question={question}
            keypadValue={keypadValue}
            feedback={feedback}
            onChoiceSelect={(val) => submitAnswer(val, String(val))}
            onKeypadDigit={handleKeypadDigit}
            onKeypadToggleSign={handleKeypadToggleSign}
            onKeypadBackspace={handleKeypadBackspace}
            onKeypadSubmit={handleKeypadSubmit}
            onExit={handleExitToTitle}
          />
        )}

        {phase === 'GAME_OVER' && summary && (
          <SummaryScreen
            summary={summary}
            highScoreAfter={highScores[summary.difficulty]}
            onPlayAgain={() => startGame(summary.difficulty, summary.inputMode)}
            onChangeMode={handleExitToTitle}
          />
        )}
      </main>
    </div>
  );
}
