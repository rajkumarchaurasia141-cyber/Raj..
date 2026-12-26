import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  FileText,
  Grid,
  Printer,
  RotateCcw,
  Send,
  Target,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import {
  CLASS10_PYQ_SET_INDEX,
  OBJECTIVES_PER_SET,
  PYQ_SUBJECTS,
  PYQ_TAG_LABEL,
  PyqSetItem,
  PyqSetMeta,
  PyqSubjectId,
  SUBJECTIVES_TOTAL_PER_SET,
  TOTAL_PYQ_SETS,
  getPyqSet,
} from '../../data/class10PyqSets';
import {
  isQuizSoundEnabled,
  playOptionTapSound,
  playQuizCelebrationSound,
  playQuizEncouragingSound,
  setQuizSoundEnabled,
} from '../../utils/quizSound';
import { ContactPromoBanner } from '../ContactPromoBanner';
import { PyqSummaryBox } from './PyqSummaryBox';

type HubMode = 'matrix' | 'objective' | 'subjective';
type SubjectiveRating = 'needs_revision' | 'mastered';

interface AttemptRecord {
  score: number;
  total: number;
  attempts: number;
  lastAttemptAt: string;
}

const PYQ_PROGRESS_KEY = 'vidya_c10_pyq_50set_progress_v2';
const PYQ_SUBJ_RATINGS_KEY = 'vidya_c10_pyq_subj_ratings_v1';
const JUMP_CHUNK_SIZE = 25;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

interface PyqHubProps {
  onBack: () => void;
}

export function PyqHub({ onBack }: PyqHubProps) {
  const [mode, setMode] = useState<HubMode>('matrix');
  const [selectedSubject, setSelectedSubject] = useState<PyqSubjectId | 'all'>('all');
  const [selectedSetFilter, setSelectedSetFilter] = useState<number | 'all'>('all');

  const [activeSubject, setActiveSubject] = useState<PyqSubjectId>('hindi');
  const [activeSetNo, setActiveSetNo] = useState<number>(1);

  // Persisted progress, self-ratings, and sound preference
  const [progress, setProgress] = useState<Record<string, AttemptRecord>>(() =>
    readJson(PYQ_PROGRESS_KEY, {})
  );
  const [subjRatings, setSubjRatings] = useState<Record<string, SubjectiveRating>>(() =>
    readJson(PYQ_SUBJ_RATINGS_KEY, {})
  );
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => isQuizSoundEnabled());

  // One-by-one Objective Quiz state
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [submitted, setSubmitted] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(40 * 60);

  // Active VVI Subjective state
  const [openAnswers, setOpenAnswers] = useState<Record<string, boolean>>({});
  const [showAllAnswers, setShowAllAnswers] = useState(false);

  // Lazy-build and memoize only the active set's 100 MCQs + 8 Subjective Qs
  const activeSet: PyqSetItem = useMemo(
    () => getPyqSet(activeSubject, activeSetNo),
    [activeSubject, activeSetNo]
  );

  // Reset quiz when active set changes
  useEffect(() => {
    setAnswers({});
    setCurrentIdx(0);
    setSubmitted(false);
    setShowSummary(false);
    setSecondsLeft(activeSet.durationMinutes * 60);
    setOpenAnswers({});
    setShowAllAnswers(false);
  }, [activeSet.id, activeSet.durationMinutes]);

  const computeScore = () => {
    let score = 0;
    activeSet.objectives.forEach((q, idx) => {
      if (answers[idx] === q.correctAnswer) score++;
    });
    return score;
  };

  const recordQuizAttempt = (score: number, total: number) => {
    setProgress((prev) => {
      const existing = prev[activeSet.id];
      const next: Record<string, AttemptRecord> = {
        ...prev,
        [activeSet.id]: {
          score: existing ? Math.max(existing.score, score) : score,
          total,
          attempts: (existing?.attempts || 0) + 1,
          lastAttemptAt: new Date().toISOString(),
        },
      };
      writeJson(PYQ_PROGRESS_KEY, next);
      return next;
    });
  };

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      setQuizSoundEnabled(next);
      return next;
    });
  };

  const finalizeSubmit = (playAudio: boolean) => {
    if (submitted) return;
    const score = computeScore();
    const total = activeSet.objectives.length;
    const pct = total > 0 ? Math.round((score / total) * 100) : 0;

    setSubmitted(true);
    setShowSummary(true);
    recordQuizAttempt(score, total);

    // Respect autoplay rules: trigger sound strictly from explicit Submit click
    if (playAudio && soundEnabled) {
      if (pct >= 60) {
        playQuizCelebrationSound();
      } else {
        playQuizEncouragingSound();
      }
    }
  };

  const handleSubmitQuiz = () => finalizeSubmit(true);

  const handleRetake = () => {
    setAnswers({});
    setCurrentIdx(0);
    setSubmitted(false);
    setShowSummary(false);
    setSecondsLeft(activeSet.durationMinutes * 60);
  };

  // Countdown timer in Objective Quiz mode
  useEffect(() => {
    if (mode !== 'objective' || submitted || activeSet.objectives.length === 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode, submitted, activeSet.objectives.length]);

  // Auto-submit when clock reaches 0
  useEffect(() => {
    if (mode === 'objective' && !submitted && secondsLeft === 0) {
      finalizeSubmit(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, mode, submitted]);

  const filteredMatrixSets = useMemo(() => {
    return CLASS10_PYQ_SET_INDEX.filter((s) => {
      if (selectedSubject !== 'all' && s.subjectId !== selectedSubject) return false;
      if (selectedSetFilter !== 'all' && s.setNo !== selectedSetFilter) return false;
      return true;
    });
  }, [selectedSubject, selectedSetFilter]);

  const attemptedCount = useMemo(
    () => Object.keys(progress).filter((k) => progress[k]?.attempts > 0).length,
    [progress]
  );

  const avgPercent = useMemo(() => {
    const entries = Object.values(progress).filter((p) => p.total > 0);
    if (entries.length === 0) return 0;
    const sum = entries.reduce((acc, p) => acc + (p.score / p.total) * 100, 0);
    return Math.round(sum / entries.length);
  }, [progress]);

  const masteredCount = useMemo(
    () => Object.values(subjRatings).filter((r) => r === 'mastered').length,
    [subjRatings]
  );

  const handleOpenSet = (setMeta: PyqSetMeta, targetMode: 'objective' | 'subjective') => {
    setActiveSubject(setMeta.subjectId);
    setActiveSetNo(setMeta.setNo);
    setMode(targetMode);
  };

  const handleSetRating = (qId: string, rating: SubjectiveRating) => {
    setSubjRatings((prev) => {
      const next = { ...prev, [qId]: rating };
      writeJson(PYQ_SUBJ_RATINGS_KEY, next);
      return next;
    });
  };

  const handleResetProgress = () => {
    writeJson(PYQ_PROGRESS_KEY, {});
    writeJson(PYQ_SUBJ_RATINGS_KEY, {});
    setProgress({});
    setSubjRatings({});
  };

  const handleSelectOption = (optionIndex: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [currentIdx]: optionIndex }));
    playOptionTapSound();
  };

  // Current question & jump strip chunking (20 numbers per range tab for 100 MCQs)
  const totalQuestions = activeSet.objectives.length;
  const safeCurrentIdx = Math.min(currentIdx, Math.max(0, totalQuestions - 1));
  const currentQuestion = activeSet.objectives[safeCurrentIdx];
  const answeredCount = Object.keys(answers).length;
  const currentChunk = Math.floor(safeCurrentIdx / JUMP_CHUNK_SIZE);
  const totalChunks = Math.ceil(totalQuestions / JUMP_CHUNK_SIZE);
  const chunkStart = currentChunk * JUMP_CHUNK_SIZE;
  const chunkEnd = Math.min(totalQuestions, chunkStart + JUMP_CHUNK_SIZE);

  return (
    <div className="w-full max-w-[210mm] mx-auto px-2 sm:px-3 print:px-0 pt-2 print:pt-0 pb-16 print:pb-0 space-y-3">
      {/* Top Header Strip with India Tricolor Accent (hidden on print) */}
      <div className="print:hidden bg-white border border-gray-300 rounded-xl overflow-hidden shadow-xs">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#FF9933] via-white to-[#138808]" />
        <div className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="px-2.5 py-1 rounded-lg border border-gray-300 bg-white hover:bg-gray-100 text-gray-800 text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#000080]" />
              <span>होम</span>
            </button>
            <div className="min-w-0">
              <div className="text-[10px] font-black uppercase tracking-wider text-[#FF9933] truncate">
                {PYQ_TAG_LABEL} • <span className="text-[#138808]">100% Free</span>
              </div>
              <h1 className="text-sm sm:text-base font-black text-[#000080] leading-tight truncate">
                Class 10th (2027) PYQ Test &amp; Quiz Hub
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleToggleSound}
              className="px-2 py-1 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
              title={soundEnabled ? 'Sound Effects ON (Click to Mute)' : 'Sound Effects Muted'}
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-[#138808]" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-gray-500" />
              )}
              <span className="hidden sm:inline">{soundEnabled ? 'ध्वनि चालू' : 'म्यूट'}</span>
            </button>
            <span className="text-[10.5px] font-black border border-[#000080] text-[#000080] bg-white rounded-lg px-2 py-1">
              {OBJECTIVES_PER_SET} MCQ + {SUBJECTIVES_TOTAL_PER_SET} Subj
            </span>
          </div>
        </div>
      </div>

      {/* Compact Stats Bar (hidden on print) */}
      <div className="print:hidden grid grid-cols-3 gap-2">
        <div className="bg-white border border-gray-300 border-t-2 border-t-[#FF9933] rounded-lg px-3 py-2 text-center">
          <div className="text-[10px] font-bold uppercase text-gray-500">Attempted Sets</div>
          <div className="text-sm sm:text-base font-black text-gray-900">
            {attemptedCount} / {TOTAL_PYQ_SETS}
          </div>
        </div>
        <div className="bg-white border border-gray-300 border-t-2 border-t-[#000080] rounded-lg px-3 py-2 text-center">
          <div className="text-[10px] font-bold uppercase text-gray-500">Avg Best Score</div>
          <div className="text-sm sm:text-base font-black text-[#000080]">{avgPercent}%</div>
        </div>
        <div className="bg-white border border-gray-300 border-t-2 border-t-[#138808] rounded-lg px-3 py-2 text-center">
          <div className="text-[10px] font-bold uppercase text-gray-500">Mastered (Subj.)</div>
          <div className="text-sm sm:text-base font-black text-[#138808]">{masteredCount}</div>
        </div>
      </div>

      {/* 3 Primary Section Tabs (hidden on print) */}
      <div className="print:hidden grid grid-cols-3 gap-1.5 bg-white border border-gray-300 rounded-xl p-1">
        <button
          type="button"
          onClick={() => setMode('matrix')}
          className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            mode === 'matrix'
              ? 'bg-[#FF9933] text-white shadow-xs'
              : 'bg-white text-gray-800 hover:bg-orange-50'
          }`}
        >
          <Grid className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">50-Set Matrix</span>
        </button>

        <button
          type="button"
          onClick={() => setMode('objective')}
          className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            mode === 'objective'
              ? 'bg-[#000080] text-white shadow-xs'
              : 'bg-white text-gray-800 hover:bg-blue-50'
          }`}
        >
          <Target className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Objective ({OBJECTIVES_PER_SET})</span>
        </button>

        <button
          type="button"
          onClick={() => setMode('subjective')}
          className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            mode === 'subjective'
              ? 'bg-[#138808] text-white shadow-xs'
              : 'bg-white text-gray-800 hover:bg-emerald-50'
          }`}
        >
          <FileText className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Subjective ({SUBJECTIVES_TOTAL_PER_SET})</span>
        </button>
      </div>

      {/* ============================
          MODE 1: 50-SET MATRIX (5 Subjects × 10 Sets)
         ============================ */}
      {mode === 'matrix' && (
        <div className="space-y-3">
          {/* Filters */}
          <div className="bg-white border border-gray-300 rounded-xl p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] text-gray-700">
                <strong>5 विषय × 10 सेट = 50 सेट</strong> ({PYQ_TAG_LABEL})। हिन्दी, संस्कृत और English के हर सेट में{' '}
                <strong className="text-orange-700">25 Grammar</strong> +{' '}
                <strong className="text-[#000080]">25 Book</strong> MCQ व अलग से{' '}
                <strong className="text-[#138808]">{SUBJECTIVES_TOTAL_PER_SET} Subjective</strong> प्रश्न हैं।
              </div>
              {(attemptedCount > 0 || masteredCount > 0) && (
                <button
                  type="button"
                  onClick={handleResetProgress}
                  className="px-2.5 py-1 rounded-lg border border-gray-300 bg-white hover:bg-gray-100 text-gray-700 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-gray-700 block">
                विषय फ़िल्टर (5 Subjects · 50 Sets Total):
              </label>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedSubject('all')}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                    selectedSubject === 'all'
                      ? 'bg-[#000080] text-white border-[#000080]'
                      : 'bg-white text-gray-800 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  All ({TOTAL_PYQ_SETS})
                </button>
                {PYQ_SUBJECTS.map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setSelectedSubject(sub.id)}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                      selectedSubject === sub.id
                        ? 'bg-[#000080] text-white border-[#000080]'
                        : 'bg-white text-gray-800 border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {sub.shortLabel}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-gray-700 block">
                सेट फ़िल्टर (Set 01–Set 10):
              </label>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedSetFilter('all')}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                    selectedSetFilter === 'all'
                      ? 'bg-[#FF9933] text-white border-[#FF9933]'
                      : 'bg-white text-gray-800 border-gray-300 hover:bg-orange-50'
                  }`}
                >
                  All Sets
                </button>
                {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setSelectedSetFilter(n)}
                    className={`px-2 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                      selectedSetFilter === n
                        ? 'bg-[#FF9933] text-white border-[#FF9933]'
                        : 'bg-white text-gray-800 border-gray-300 hover:bg-orange-50'
                    }`}
                  >
                    {String(n).padStart(2, '0')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Matrix Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {filteredMatrixSets.map((setMeta) => {
              const rec = progress[setMeta.id];
              const pct = rec && rec.total > 0 ? Math.round((rec.score / rec.total) * 100) : 0;

              return (
                <div
                  key={setMeta.id}
                  className={`bg-white border rounded-xl overflow-hidden flex flex-col justify-between ${
                    rec ? 'border-[#138808]' : 'border-gray-300'
                  }`}
                >
                  <div className="h-1 w-full bg-gradient-to-r from-[#FF9933] via-white to-[#138808]" />
                  <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[9.5px] font-bold uppercase px-1.5 py-0.5 rounded border border-gray-200 bg-gray-50 text-gray-700">
                          {setMeta.sourceType}
                        </span>
                        {rec ? (
                          <span className="text-[10.5px] font-black text-[#138808] flex items-center gap-0.5">
                            <CheckCircle2 className="w-3 h-3" />
                            {rec.score}/{rec.total} ({pct}%)
                          </span>
                        ) : (
                          <span className="text-[10px] text-gray-500">Not attempted</span>
                        )}
                      </div>

                      <h3 className="text-sm font-black text-gray-900">{setMeta.title}</h3>
                      <p className="text-[10.5px] text-gray-600 font-semibold">
                        {setMeta.hasGrammarSplit
                          ? `50 MCQs (25 Grammar + 25 Book) · ${setMeta.subjectiveCount} Subj`
                          : `${setMeta.objectiveCount} MCQs · ${setMeta.subjectiveCount} Subjective`}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-gray-100">
                      <button
                        type="button"
                        onClick={() => handleOpenSet(setMeta, 'objective')}
                        className="px-2 py-1.5 rounded-lg bg-[#000080] hover:bg-blue-950 text-white text-[11px] font-bold cursor-pointer"
                      >
                        Objective ({setMeta.objectiveCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenSet(setMeta, 'subjective')}
                        className="px-2 py-1.5 rounded-lg bg-white border border-[#138808] hover:bg-emerald-50 text-[#138808] text-[11px] font-bold cursor-pointer"
                      >
                        Subjective ({setMeta.subjectiveCount})
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ============================
          MODE 2: ONE-BY-ONE OBJECTIVE QUIZ (100 MCQs)
         ============================ */}
      {mode === 'objective' && (
        <div className="space-y-3">
          {/* Subject & Set Switchers */}
          <div className="bg-white border border-gray-300 rounded-xl p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <select
                  value={activeSubject}
                  onChange={(e) => setActiveSubject(e.target.value as PyqSubjectId)}
                  className="border border-gray-400 rounded-lg px-2.5 py-1.5 text-xs font-bold bg-white text-gray-900"
                >
                  {PYQ_SUBJECTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nameHindi} ({s.name})
                    </option>
                  ))}
                </select>
                <span className="text-[10.5px] font-bold text-[#000080] border border-blue-200 bg-blue-50/50 rounded-lg px-2 py-1">
                  {answeredCount} / {totalQuestions} हल
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {!submitted ? (
                  <>
                    <span className="text-xs font-black border border-[#FF9933] text-gray-900 rounded-lg px-2 py-1 flex items-center gap-1 font-mono bg-orange-50/40">
                      <Clock className="w-3.5 h-3.5 text-[#FF9933]" />
                      <span>{formatClock(secondsLeft)}</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleSubmitQuiz}
                      className="px-3 py-1 rounded-lg bg-[#138808] hover:bg-emerald-800 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                    >
                      <Send className="w-3 h-3" />
                      <span>Submit</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowSummary((s) => !s)}
                    className="px-3 py-1 rounded-lg bg-[#000080] text-white text-xs font-bold cursor-pointer"
                  >
                    {showSummary ? 'प्रश्न देखें' : 'परिणाम सारांश'}
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => {
                const setId = `pyq-${activeSubject}-${String(n).padStart(2, '0')}`;
                const done = Boolean(progress[setId]);
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setActiveSetNo(n)}
                    className={`px-2 py-1 rounded-md border text-[11px] font-bold cursor-pointer ${
                      activeSetNo === n
                        ? 'bg-[#000080] text-white border-[#000080]'
                        : done
                        ? 'bg-emerald-50 text-[#138808] border-[#138808] hover:bg-emerald-100'
                        : 'bg-white text-gray-800 border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    Set {String(n).padStart(2, '0')}
                    {done ? ' ✓' : ''}
                  </button>
                );
              })}
            </div>
          </div>

          {/* SUBMITTED SUMMARY VIEW */}
          {submitted && showSummary ? (
            <PyqSummaryBox
              activeSet={activeSet}
              answers={answers}
              soundEnabled={soundEnabled}
              onToggleSound={handleToggleSound}
              onRetake={handleRetake}
              onJumpToQuestion={(idx) => {
                setCurrentIdx(idx);
                setShowSummary(false);
              }}
              onOpenSubjective={() => setMode('subjective')}
            />
          ) : currentQuestion ? (
            /* ONE-BY-ONE QUESTION CARD */
            <div className="space-y-2.5">
              {/* Thin Progress Bar */}
              <div className="bg-white border border-gray-300 rounded-xl px-3 py-2 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-gray-700">
                  <span>
                    प्रगति: {answeredCount} / {totalQuestions} हल किए गए
                  </span>
                  <span className="text-[#000080]">
                    {Math.round(((safeCurrentIdx + 1) / Math.max(1, totalQuestions)) * 100)}%
                  </span>
                </div>
                <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#FF9933] via-[#000080] to-[#138808] transition-all duration-300"
                    style={{
                      width: `${Math.round(((safeCurrentIdx + 1) / Math.max(1, totalQuestions)) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              {/* Single Question Card */}
              <div className="bg-white border border-gray-300 rounded-xl overflow-hidden shadow-xs">
                {/* Tricolor Accent Top Line */}
                <div className="h-1.5 w-full bg-gradient-to-r from-[#FF9933] via-white to-[#138808]" />

                <div className="p-4 sm:p-5 space-y-4">
                  {/* Question Header with Stylish Circular Badge */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {/* Stylish Circular Number Badge */}
                      <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-[#FF9933] via-[#000080] to-[#138808] p-[2.5px] shrink-0 shadow-xs">
                        <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                          <span className="text-base sm:text-lg font-black text-[#000080] leading-none">
                            {safeCurrentIdx + 1}
                          </span>
                        </div>
                      </div>
                      <div className="leading-tight">
                        <div className="text-xs sm:text-sm font-black text-[#000080]">
                          प्रश्न {safeCurrentIdx + 1}{' '}
                          <span className="text-gray-400 font-semibold">/</span>{' '}
                          <span className="text-gray-700 font-bold">
                            Question {safeCurrentIdx + 1}
                          </span>
                        </div>
                        <div className="text-[10.5px] font-semibold text-gray-500 mt-0.5">
                          {activeSet.title} • {currentQuestion.chapterLabel}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {currentQuestion.category !== 'topic' && (
                        <span
                          className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                            currentQuestion.category === 'grammar'
                              ? 'border-orange-300 bg-orange-50 text-orange-800'
                              : 'border-indigo-300 bg-indigo-50 text-indigo-800'
                          }`}
                        >
                          {currentQuestion.category === 'grammar' ? 'Grammar' : 'Book'}
                        </span>
                      )}
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-gray-300 bg-gray-50 text-gray-700">
                        1 Mark
                      </span>
                    </div>
                  </div>

                  {/* Question Stem */}
                  <h2 className="text-[15px] sm:text-base font-bold text-gray-900 leading-relaxed pt-1 border-t border-gray-100">
                    {currentQuestion.question}
                  </h2>

                  {/* A / B / C / D Options with Clear Tap Targets */}
                  <div className="grid grid-cols-1 gap-2">
                    {currentQuestion.options.map((opt, oIdx) => {
                      const letter = String.fromCharCode(65 + oIdx);
                      const picked = answers[safeCurrentIdx];
                      const isSelected = picked === oIdx;
                      const isCorrectOpt = oIdx === currentQuestion.correctAnswer;

                      let cardCls =
                        'border-gray-300 bg-white text-gray-900 hover:border-[#000080] hover:bg-blue-50/30 cursor-pointer';
                      let badgeCls = 'border-gray-400 bg-gray-50 text-gray-800';

                      if (submitted) {
                        if (isCorrectOpt) {
                          cardCls = 'border-[#138808] bg-emerald-50 text-emerald-950 font-bold';
                          badgeCls = 'border-[#138808] bg-[#138808] text-white';
                        } else if (isSelected) {
                          cardCls = 'border-rose-600 bg-rose-50 text-rose-950 font-semibold';
                          badgeCls = 'border-rose-600 bg-rose-600 text-white';
                        } else {
                          cardCls = 'border-gray-200 bg-white text-gray-500';
                          badgeCls = 'border-gray-200 bg-gray-50 text-gray-400';
                        }
                      } else if (isSelected) {
                        cardCls =
                          'border-[#000080] bg-blue-50/60 text-[#000080] font-bold shadow-2xs';
                        badgeCls = 'border-[#000080] bg-[#000080] text-white';
                      }

                      return (
                        <button
                          key={`${currentQuestion.id}-opt-${oIdx}`}
                          type="button"
                          disabled={submitted}
                          onClick={() => handleSelectOption(oIdx)}
                          className={`w-full min-h-[48px] text-left px-3 py-2.5 rounded-xl border-2 text-[13px] sm:text-sm leading-snug flex items-center gap-3 transition-all active:scale-[0.99] ${cardCls}`}
                        >
                          <span
                            className={`w-7 h-7 rounded-full border flex items-center justify-center text-xs font-black shrink-0 ${badgeCls}`}
                          >
                            {letter}
                          </span>
                          <span className="flex-1">{opt}</span>
                          {submitted && isCorrectOpt && (
                            <CheckCircle2 className="w-4 h-4 text-[#138808] shrink-0" />
                          )}
                          {submitted && isSelected && !isCorrectOpt && (
                            <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation after submit */}
                  {submitted && (
                    <div className="p-3 rounded-lg bg-orange-50/40 border-l-4 border-[#FF9933] border border-gray-200 text-xs text-gray-800 leading-relaxed">
                      <strong className="text-gray-900">
                        सही विकल्प ({String.fromCharCode(65 + currentQuestion.correctAnswer)}) — व्याख्या:
                      </strong>{' '}
                      {currentQuestion.explanation}
                    </div>
                  )}

                  {/* Previous / Next Footer */}
                  <div className="pt-3 border-t border-gray-200 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      disabled={safeCurrentIdx === 0}
                      onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                      className="px-3.5 py-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-40 text-gray-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>पिछला (Prev)</span>
                    </button>

                    <span className="text-xs font-black text-gray-600">
                      {safeCurrentIdx + 1} / {totalQuestions}
                    </span>

                    {safeCurrentIdx < totalQuestions - 1 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setCurrentIdx((i) => Math.min(totalQuestions - 1, i + 1))
                        }
                        className="px-4 py-2 rounded-lg bg-[#000080] hover:bg-blue-950 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <span>अगला (Next)</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    ) : !submitted ? (
                      <button
                        type="button"
                        onClick={handleSubmitQuiz}
                        className="px-4 py-2 rounded-lg bg-[#138808] hover:bg-emerald-800 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>सबमिट करें</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowSummary(true)}
                        className="px-4 py-2 rounded-lg bg-[#FF9933] hover:bg-orange-600 text-white text-xs font-black cursor-pointer"
                      >
                        परिणाम देखें
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Compact Paginated Question Jump Strip (1–20, 21–40, ..., 81–100) */}
              <div className="bg-white border border-gray-300 rounded-xl p-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-black text-gray-800">
                    प्रश्न जंप पट्टी (Question Jump Strip — {totalQuestions} Qs):
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {Array.from({ length: totalChunks }, (_, c) => {
                      const start = c * JUMP_CHUNK_SIZE + 1;
                      const end = Math.min(totalQuestions, (c + 1) * JUMP_CHUNK_SIZE);
                      const isActiveChunk = c === currentChunk;
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setCurrentIdx(c * JUMP_CHUNK_SIZE)}
                          className={`px-2 py-0.5 rounded-md border text-[10.5px] font-bold cursor-pointer ${
                            isActiveChunk
                              ? 'bg-[#FF9933] text-white border-[#FF9933]'
                              : 'bg-white text-gray-700 border-gray-300 hover:bg-orange-50'
                          }`}
                        >
                          {start}–{end}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-10 gap-1.5">
                  {Array.from({ length: chunkEnd - chunkStart }, (_, offset) => {
                    const idx = chunkStart + offset;
                    const picked = answers[idx];
                    const isCurrent = idx === safeCurrentIdx;
                    const isAnswered = picked !== undefined;
                    const isCorrect =
                      submitted && picked === activeSet.objectives[idx]?.correctAnswer;
                    const isWrong = submitted && isAnswered && !isCorrect;

                    let dotCls = 'bg-white border-gray-300 text-gray-700 hover:border-[#000080]';
                    if (isCurrent) {
                      dotCls =
                        'bg-[#000080] border-[#FF9933] text-white ring-2 ring-[#FF9933]/40';
                    } else if (isCorrect) {
                      dotCls = 'bg-emerald-50 border-[#138808] text-[#138808]';
                    } else if (isWrong) {
                      dotCls = 'bg-rose-50 border-rose-600 text-rose-700';
                    } else if (isAnswered) {
                      dotCls = 'bg-emerald-50 border-[#138808] text-[#138808]';
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setCurrentIdx(idx)}
                        className={`h-7 sm:h-8 w-full rounded-full border text-[10.5px] font-black flex items-center justify-center cursor-pointer transition-colors ${dotCls}`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-3 text-[10px] font-semibold text-gray-600 pt-1 border-t border-gray-100">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#000080] border border-[#FF9933]" />
                    वर्तमान
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-50 border border-[#138808]" />
                    हल किया
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-white border border-gray-300" />
                    बाकी
                  </span>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* ============================
          MODE 3: SEPARATE VVI SUBJECTIVE (5–10 Qs, A4 Printable)
         ============================ */}
      {mode === 'subjective' && (
        <div className="space-y-2.5">
          {/* Controls (hidden on print) */}
          <div className="print:hidden bg-white border border-gray-300 rounded-xl p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <select
                  value={activeSubject}
                  onChange={(e) => setActiveSubject(e.target.value as PyqSubjectId)}
                  className="border border-gray-400 rounded-lg px-2.5 py-1.5 text-xs font-bold bg-white text-gray-900"
                >
                  {PYQ_SUBJECTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nameHindi} ({s.name})
                    </option>
                  ))}
                </select>
                <span className="text-[10.5px] font-bold text-[#138808] bg-emerald-50 border border-emerald-200 rounded-lg px-2 py-1">
                  {activeSet.subjectives.length} Subjective (2 &amp; 5 Marks)
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowAllAnswers((prev) => !prev)}
                  className="px-2.5 py-1 rounded-lg border border-gray-400 bg-white hover:bg-gray-100 text-gray-900 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  {showAllAnswers ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                  <span>{showAllAnswers ? 'सभी उत्तर छिपाएँ' : 'सभी मॉडल उत्तर देखें'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-2.5 py-1 rounded-lg bg-[#138808] hover:bg-emerald-800 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print / Save A4 PDF</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setActiveSetNo(n)}
                  className={`px-2 py-1 rounded-md border text-[11px] font-bold cursor-pointer ${
                    activeSetNo === n
                      ? 'bg-[#138808] text-white border-[#138808]'
                      : 'bg-white text-gray-800 border-gray-300 hover:bg-emerald-50'
                  }`}
                >
                  Set {String(n).padStart(2, '0')}
                </button>
              ))}
            </div>
          </div>

          {/* Plain-White Ink-Saving A4 Printable Subjective Sheet */}
          <article className="a4-sheet w-full bg-white text-[#111827] border border-gray-300 px-4 py-4 sm:px-7 sm:py-5 space-y-3">
            <header className="border-b-2 border-gray-900 pb-2 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-gray-600">
                  {activeSet.tag} • {activeSet.sourceType}
                </div>
                <h2 className="text-[16px] sm:text-[18px] font-bold text-gray-900 mt-0.5">
                  VVI Subjective Set — {activeSet.title}
                </h2>
              </div>
              <span className="text-[11px] font-semibold text-gray-700">
                {activeSet.subjectives.length} Questions (2-Mark &amp; 5-Mark)
              </span>
            </header>

            <div className="divide-y divide-gray-300">
              {activeSet.subjectives.map((item, idx) => {
                const isOpen = showAllAnswers || Boolean(openAnswers[item.id]);
                const rating = subjRatings[item.id];

                return (
                  <div key={item.id} className="a4-avoid-break py-3 first:pt-1 last:pb-1 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <span className="w-7 h-7 rounded-full border-2 border-[#000080] print:border-gray-900 text-[#000080] print:text-gray-900 flex items-center justify-center text-xs font-black shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <p className="text-[13px] font-bold text-gray-900 leading-[1.42]">
                          {item.question}
                        </p>
                      </div>
                      <span className="text-[10.5px] font-bold border border-gray-800 px-1.5 py-0.5 text-gray-900 shrink-0 whitespace-nowrap">
                        {item.marks} Marks
                      </span>
                    </div>

                    <div className="text-[10.5px] text-gray-500 pl-9">{item.chapterLabel}</div>

                    {/* Interactive Controls (hidden on print) */}
                    <div className="print:hidden pl-9 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenAnswers((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                        }
                        className="px-2.5 py-1 rounded-md border border-gray-400 bg-white hover:bg-gray-100 text-gray-900 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        {isOpen ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        <span>
                          {isOpen ? 'उत्तर छिपाएँ' : 'मॉडल उत्तर / मुख्य बिंदु देखें'}
                        </span>
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleSetRating(item.id, 'needs_revision')}
                          className={`px-2 py-0.5 rounded-md border text-[10.5px] font-bold cursor-pointer ${
                            rating === 'needs_revision'
                              ? 'bg-orange-50 border-[#FF9933] text-orange-950'
                              : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          Needs Revision
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSetRating(item.id, 'mastered')}
                          className={`px-2 py-0.5 rounded-md border text-[10.5px] font-bold cursor-pointer ${
                            rating === 'mastered'
                              ? 'bg-emerald-50 border-[#138808] text-[#138808]'
                              : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          Mastered ✓
                        </button>
                      </div>
                    </div>

                    {/* Model Answer & Key Points (always visible when printing or toggled open) */}
                    <div
                      className={`${
                        isOpen ? 'block' : 'hidden print:block'
                      } ml-9 pl-3 border-l-2 border-[#138808] print:border-gray-800 space-y-1.5 text-[12.5px] leading-[1.48] text-gray-900`}
                    >
                      <div>
                        <strong className="font-bold">मॉडल उत्तर:</strong>{' '}
                        <span className="whitespace-pre-wrap">{item.modelAnswer}</span>
                      </div>
                      {item.keyPoints.length > 0 && (
                        <div>
                          <strong className="text-[11.5px] font-bold text-gray-800">
                            मुख्य बिंदु (Key Points):
                          </strong>
                          <ul className="list-disc pl-4 mt-0.5 space-y-0.5 text-[12px] text-gray-800">
                            {item.keyPoints.map((kp, kIdx) => (
                              <li key={`${item.id}-kp-${kIdx}`}>{kp}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <footer className="mt-4 pt-2 border-t border-gray-300 flex items-center justify-between text-[10.5px] text-gray-600">
              <span>Vidya Agent Coaching Centre | Motipur (Director: Raj Sir)</span>
              <span>{activeSet.title} • Subjective</span>
            </footer>
          </article>
        </div>
      )}

      {/* Keep Contact ₹99 WhatsApp Banner intact (hidden on print) */}
      <ContactPromoBanner />
    </div>
  );
}
