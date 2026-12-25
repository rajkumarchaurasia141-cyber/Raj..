import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Eye,
  EyeOff,
  Printer,
  RotateCcw,
  Target,
} from 'lucide-react';
import {
  CLASS9_SUBJECT_LABELS,
  Class9SubjectId,
  class9TestPack30,
  class9VviObjectives,
  getClass9DailyTest,
  getLocalTodayDateKey,
} from '../../data/class9Data';
import { Class9QuizRunner } from './Class9QuizRunner';

interface SavedResult {
  score: number;
  total: number;
  completedAt: string;
}

const DAILY_STORAGE_KEY = 'vidya_c9_daily_results_v1';
const PACK30_STORAGE_KEY = 'vidya_c9_pack30_results_v1';

function readResults(key: string): Record<string, SavedResult> {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as Record<string, SavedResult>) : {};
  } catch {
    return {};
  }
}

function saveResult(key: string, id: string, score: number, total: number): Record<string, SavedResult> {
  const current = readResults(key);
  const existing = current[id];
  // Save best score or latest attempt
  const next: Record<string, SavedResult> = {
    ...current,
    [id]: {
      score: existing ? Math.max(existing.score, score) : score,
      total,
      completedAt: new Date().toISOString(),
    },
  };
  try {
    localStorage.setItem(key, JSON.stringify(next));
  } catch {}
  return next;
}

export function Class9DailyTestSection() {
  const [selectedDate, setSelectedDate] = useState<string>(() => getLocalTodayDateKey());
  const [dailyResults, setDailyResults] = useState<Record<string, SavedResult>>(() =>
    readResults(DAILY_STORAGE_KEY)
  );
  const [started, setStarted] = useState(false);

  const dailySet = useMemo(() => getClass9DailyTest(selectedDate), [selectedDate]);
  const savedForDate = dailyResults[selectedDate];

  if (started) {
    return (
      <Class9QuizRunner
        title={dailySet.title}
        subtitle={dailySet.subtitle}
        questions={dailySet.questions}
        durationMinutes={dailySet.durationMinutes}
        mode="timed"
        onBack={() => setStarted(false)}
        onComplete={(score, total) => {
          const updated = saveResult(DAILY_STORAGE_KEY, selectedDate, score, total);
          setDailyResults(updated);
        }}
      />
    );
  }

  return (
    <div className="w-full max-w-[210mm] mx-auto space-y-3">
      <div className="bg-white border border-gray-300 p-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-gray-600 border border-gray-300 px-2 py-0.5 bg-gray-50">
              Free • Bihar Board Class 9th Pattern Practice
            </span>
            <h3 className="text-base sm:text-lg font-bold text-gray-900">
              Daily Rotating Practice Test
            </h3>
            <p className="text-xs text-gray-600">
              हर तारीख़ के लिए सभी 6 विषयों से मिला-जुला नया 15 प्रश्नों का टाइमर अभ्यास सेट।
            </p>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-700 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>तारीख़ चुनें:</span>
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value || getLocalTodayDateKey())}
              className="border border-gray-300 px-2.5 py-1.5 text-xs font-semibold text-gray-900 bg-white"
            />
          </div>
        </div>

        <div className="border-t border-gray-200 pt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-gray-700 space-y-0.5">
            <div>
              सेट: <strong>{dailySet.title}</strong>
            </div>
            <div>
              कुल प्रश्न: <strong>{dailySet.questions.length}</strong> • समय:{' '}
              <strong>{dailySet.durationMinutes} मिनट</strong>
            </div>
            {savedForDate && (
              <div className="text-emerald-800 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  सर्वश्रेष्ठ स्कोर: {savedForDate.score} / {savedForDate.total} (
                  {Math.round((savedForDate.score / savedForDate.total) * 100)}%)
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setStarted(true)}
            className="px-5 py-2 bg-gray-900 hover:bg-black text-white text-xs font-bold cursor-pointer"
          >
            {savedForDate ? 'दोबारा टेस्ट दें' : 'डेली टेस्ट शुरू करें'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function Class9TestPack30Section() {
  const [results, setResults] = useState<Record<string, SavedResult>>(() =>
    readResults(PACK30_STORAGE_KEY)
  );
  const [activeTestId, setActiveTestId] = useState<string | null>(null);

  const activeTest = useMemo(
    () => class9TestPack30.find((t) => t.id === activeTestId) || null,
    [activeTestId]
  );

  const completedCount = class9TestPack30.filter((t) => Boolean(results[t.id])).length;

  const handleResetAll = () => {
    try {
      localStorage.removeItem(PACK30_STORAGE_KEY);
    } catch {}
    setResults({});
  };

  if (activeTest) {
    return (
      <Class9QuizRunner
        title={`Class 9th ${activeTest.title} — All-Chapter Pack`}
        subtitle={`Bihar Board Class 9th Pattern • ${activeTest.subtitle}`}
        questions={activeTest.questions}
        durationMinutes={activeTest.durationMinutes}
        mode="timed"
        onBack={() => setActiveTestId(null)}
        onComplete={(score, total) => {
          const updated = saveResult(PACK30_STORAGE_KEY, activeTest.id, score, total);
          setResults(updated);
        }}
      />
    );
  }

  return (
    <div className="w-full max-w-[210mm] mx-auto space-y-3">
      <div className="bg-white border border-gray-300 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-gray-600 border border-gray-300 px-2 py-0.5 bg-gray-50 mb-1">
            100% Free • All-Chapter Mixed Pack
          </span>
          <h3 className="text-base font-bold text-gray-900">
            30-Test All-Chapter Pack (Test 01 – Test 30)
          </h3>
          <p className="text-xs text-gray-600">
            सभी 6 विषयों (हिन्दी, संस्कृत, गणित, विज्ञान, सामाजिक विज्ञान, English) के मिश्रित अभ्यास टेस्ट।
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-gray-900 border border-gray-900 px-2.5 py-1 bg-white">
            {completedCount} / 30 पूर्ण
          </span>
          {completedCount > 0 && (
            <button
              type="button"
              onClick={handleResetAll}
              className="px-2.5 py-1 border border-gray-300 bg-white hover:bg-gray-100 text-gray-700 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
              title="Reset saved progress"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white border border-gray-300 p-2">
        <div className="w-full h-2 bg-gray-100 border border-gray-200 overflow-hidden">
          <div
            className="h-full bg-gray-900 transition-all"
            style={{ width: `${Math.round((completedCount / 30) * 100)}%` }}
          />
        </div>
      </div>

      {/* 30 Test Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
        {class9TestPack30.map((item) => {
          const saved = results[item.id];
          const pct = saved ? Math.round((saved.score / saved.total) * 100) : 0;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTestId(item.id)}
              className={`text-left p-2.5 border transition-colors cursor-pointer bg-white ${
                saved
                  ? 'border-gray-900 hover:bg-gray-50'
                  : 'border-gray-300 hover:border-gray-900 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-bold text-gray-900">{item.title}</span>
                {saved && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />}
              </div>
              <div className="text-[10.5px] text-gray-600 mt-0.5">
                {item.questions.length} प्रश्न • {item.durationMinutes}m
              </div>
              {saved ? (
                <div className="text-[10.5px] font-bold text-emerald-800 mt-1">
                  {saved.score}/{saved.total} ({pct}%)
                </div>
              ) : (
                <div className="text-[10px] font-semibold text-gray-500 mt-1">शुरू करें →</div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Class9Vvi30Section() {
  const [subjectFilter, setSubjectFilter] = useState<'all' | Class9SubjectId>('all');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [showAll, setShowAll] = useState(false);

  const filtered = useMemo(() => {
    if (subjectFilter === 'all') return class9VviObjectives;
    return class9VviObjectives.filter((q) => q.subjectId === subjectFilter);
  }, [subjectFilter]);

  const toggleOne = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filterKeys: Array<{ id: 'all' | Class9SubjectId; label: string }> = [
    { id: 'all', label: `All (${class9VviObjectives.length})` },
    { id: 'hindi', label: CLASS9_SUBJECT_LABELS.hindi },
    { id: 'sanskrit', label: CLASS9_SUBJECT_LABELS.sanskrit },
    { id: 'math', label: CLASS9_SUBJECT_LABELS.math },
    { id: 'science', label: CLASS9_SUBJECT_LABELS.science },
    { id: 'social_science', label: CLASS9_SUBJECT_LABELS.social_science },
    { id: 'english', label: CLASS9_SUBJECT_LABELS.english },
  ];

  return (
    <div className="w-full max-w-[210mm] mx-auto space-y-2.5">
      {/* Header & Controls (hidden on print except title) */}
      <div className="bg-white border border-gray-300 p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-gray-600 flex items-center gap-1">
              <Target className="w-3.5 h-3.5" />
              <span>Bihar Board Class 9th Pattern • High-Yield Practice</span>
            </div>
            <h3 className="text-base font-bold text-gray-900 mt-0.5">
              30 VVI Objectives (सभी 6 विषयों के महत्वपूर्ण प्रश्न)
            </h3>
          </div>

          <div className="print:hidden flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="px-2.5 py-1 border border-gray-400 bg-white hover:bg-gray-100 text-gray-900 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
            >
              {showAll ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showAll ? 'उत्तर छिपाएँ' : 'सभी उत्तर देखें'}</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="px-2.5 py-1 border border-gray-900 bg-gray-900 hover:bg-black text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print A4</span>
            </button>
          </div>
        </div>

        {/* Subject Filters */}
        <div className="print:hidden flex flex-wrap gap-1.5">
          {filterKeys.map((fk) => (
            <button
              key={fk.id}
              type="button"
              onClick={() => setSubjectFilter(fk.id)}
              className={`px-2.5 py-1 border text-[11px] font-semibold cursor-pointer transition-colors ${
                subjectFilter === fk.id
                  ? 'bg-gray-900 text-white border-gray-900'
                  : 'bg-white text-gray-800 border-gray-300 hover:bg-gray-100'
              }`}
            >
              {fk.label}
            </button>
          ))}
        </div>
      </div>

      {/* Crisp White A4 Printable List */}
      <div className="a4-sheet bg-white border border-gray-300 p-4 sm:p-5 divide-y divide-gray-200">
        {filtered.map((item, idx) => {
          const isOpen = showAll || Boolean(revealedIds[item.id]);
          const correctLetter = String.fromCharCode(65 + item.correct_answer);

          return (
            <div key={item.id} className="a4-avoid-break py-2.5 first:pt-0 last:pb-0 space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <p className="text-[12.5px] font-bold text-gray-900 leading-[1.42]">
                  <span className="mr-1">Q{idx + 1}.</span>
                  {item.question}
                </p>
                <span className="text-[10px] font-semibold text-gray-600 border border-gray-300 px-1.5 py-0.5 shrink-0 whitespace-nowrap">
                  {CLASS9_SUBJECT_LABELS[item.subjectId]}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-x-4 gap-y-0.5 pl-2 text-[12px] text-gray-900">
                {item.options.map((opt, oIdx) => {
                  const letter = String.fromCharCode(65 + oIdx);
                  const highlight = isOpen && oIdx === item.correct_answer;
                  return (
                    <div
                      key={`${item.id}-o-${oIdx}`}
                      className={highlight ? 'font-bold text-gray-950 underline underline-offset-2' : ''}
                    >
                      ({letter}) {opt}
                    </div>
                  );
                })}
              </div>

              <div className="pl-2 flex flex-wrap items-start justify-between gap-2">
                {isOpen ? (
                  <p className="text-[11.5px] leading-relaxed text-gray-800 border-l-2 border-gray-800 pl-2">
                    <strong className="text-gray-900">उत्तर ({correctLetter}):</strong>{' '}
                    {item.explanation}
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={() => toggleOne(item.id)}
                    className="print:hidden text-[11px] font-semibold text-gray-800 underline underline-offset-2 hover:text-black cursor-pointer"
                  >
                    उत्तर व व्याख्या देखें
                  </button>
                )}
              </div>
            </div>
          );
        })}

        <footer className="mt-4 pt-2 border-t border-gray-300 flex items-center justify-between text-[10.5px] text-gray-600">
          <span>Vidya Agent Coaching Centre | Motipur (Director: Raj Sir) • Class 9th</span>
          <span>30 VVI Objectives ({filtered.length} shown)</span>
        </footer>
      </div>
    </div>
  );
}
