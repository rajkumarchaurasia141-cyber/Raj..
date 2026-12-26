import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  Lightbulb,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { PyqSetItem } from '../../data/class10PyqSets';

type ReviewFilter = 'all' | 'wrong' | 'skipped' | 'correct' | 'grammar' | 'book';
const REVIEW_PAGE_SIZE = 10;

interface PyqSummaryBoxProps {
  activeSet: PyqSetItem;
  answers: Record<number, number>;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onRetake: () => void;
  onJumpToQuestion: (index: number) => void;
  onOpenSubjective: () => void;
}

export function PyqSummaryBox({
  activeSet,
  answers,
  soundEnabled,
  onToggleSound,
  onRetake,
  onJumpToQuestion,
  onOpenSubjective,
}: PyqSummaryBoxProps) {
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('wrong');
  const [reviewPage, setReviewPage] = useState(0);

  const stats = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    const grammar = { total: 0, correct: 0, wrong: 0, skipped: 0 };
    const book = { total: 0, correct: 0, wrong: 0, skipped: 0 };
    const topicMap = new Map<string, { total: number; correct: number; wrong: number; skipped: number }>();

    activeSet.objectives.forEach((q, idx) => {
      const picked = answers[idx];
      const existing = topicMap.get(q.chapterLabel) || {
        total: 0,
        correct: 0,
        wrong: 0,
        skipped: 0,
      };
      existing.total += 1;

      const bucket = q.category === 'grammar' ? grammar : q.category === 'book' ? book : null;
      if (bucket) bucket.total += 1;

      if (picked === undefined) {
        skipped += 1;
        existing.skipped += 1;
        if (bucket) bucket.skipped += 1;
      } else if (picked === q.correctAnswer) {
        correct += 1;
        existing.correct += 1;
        if (bucket) bucket.correct += 1;
      } else {
        wrong += 1;
        existing.wrong += 1;
        if (bucket) bucket.wrong += 1;
      }
      topicMap.set(q.chapterLabel, existing);
    });

    const total = activeSet.objectives.length;
    const attempted = correct + wrong;
    const scorePercent = total > 0 ? Math.round((correct / total) * 100) : 0;
    const accuracyPercent = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

    const breakdown = Array.from(topicMap.entries())
      .map(([chapter, d]) => ({
        chapter,
        ...d,
        pct: d.total > 0 ? Math.round((d.correct / d.total) * 100) : 0,
      }))
      .sort((a, b) => a.pct - b.pct);

    return {
      total,
      attempted,
      correct,
      wrong,
      skipped,
      scorePercent,
      accuracyPercent,
      grammar: {
        ...grammar,
        pct: grammar.total > 0 ? Math.round((grammar.correct / grammar.total) * 100) : 0,
      },
      book: {
        ...book,
        pct: book.total > 0 ? Math.round((book.correct / book.total) * 100) : 0,
      },
      breakdown,
    };
  }, [activeSet.objectives, answers]);

  const isHighScore = stats.scorePercent >= 60;

  // Actionable improvement tips generated directly from weakest chapters & skipped count
  const tips = useMemo(() => {
    const list: string[] = [];
    const weakTopics = stats.breakdown.filter((t) => t.pct < 60).slice(0, 3);
    const strongTopics = stats.breakdown.filter((t) => t.pct >= 75);

    if (stats.scorePercent >= 80) {
      list.push(
        `शानदार प्रदर्शन (${stats.scorePercent}%)! आप Bihar Board 2027 में Topper स्कोर के करीब हैं — अब Subjective (2 & 5 Marks) लेखन अभ्यास पर ध्यान दें।`
      );
    } else if (stats.scorePercent >= 60) {
      list.push(
        `अच्छी तैयारी (${stats.scorePercent}%)! नियमित रिवीजन और गलत प्रश्नों की समीक्षा से आप आसानी से 85%+ स्कोर कर सकते हैं।`
      );
    } else {
      list.push(
        `हिम्मत न हारें (${stats.scorePercent}%) — हर अभ्यास आपको बेहतर बनाता है। पहले कमजोर अध्यायों के A4 Flipbook नोट्स दोबारा पढ़ें और फिर इस सेट को पुनः दें।`
      );
    }

    if (weakTopics.length > 0) {
      list.push(
        `तुरंत रिवीजन के लिए अध्याय: ${weakTopics
          .map((t) => `${t.chapter} (${t.correct}/${t.total})`)
          .join(', ')}।`
      );
    }

    if (stats.skipped > 10) {
      list.push(
        `आपने ${stats.skipped} प्रश्न छोड़े हैं। बिहार बोर्ड परीक्षा में नेगेटिव मार्किंग नहीं होती, इसलिए सभी प्रश्नों के उत्तर देने की आदत डालें।`
      );
    }

    if (stats.wrong > 0 && stats.attempted > 0 && stats.accuracyPercent < 70) {
      list.push(
        `सटीकता (Accuracy) ${stats.accuracyPercent}% है — प्रश्न को जल्दबाज़ी में न पढ़ें, पहले A/B/C/D विकल्पों में गलत विकल्प हटाकर सही उत्तर चुनें।`
      );
    }

    if (strongTopics.length > 0) {
      list.push(
        `मज़बूत पकड़: ${strongTopics
          .slice(0, 2)
          .map((t) => t.chapter)
          .join(', ')} में आपका प्रदर्शन बेहतरीन रहा!`
      );
    }

    return list;
  }, [stats]);

  const filteredReview = useMemo(() => {
    return activeSet.objectives
      .map((q, idx) => ({ q, idx, picked: answers[idx] }))
      .filter(({ q, picked }) => {
        if (reviewFilter === 'wrong') return picked !== undefined && picked !== q.correctAnswer;
        if (reviewFilter === 'skipped') return picked === undefined;
        if (reviewFilter === 'correct') return picked === q.correctAnswer;
        if (reviewFilter === 'grammar') return q.category === 'grammar';
        if (reviewFilter === 'book') return q.category === 'book';
        return true;
      });
  }, [activeSet.objectives, answers, reviewFilter]);

  const totalReviewPages = Math.max(1, Math.ceil(filteredReview.length / REVIEW_PAGE_SIZE));
  const safeReviewPage = Math.min(reviewPage, totalReviewPages - 1);
  const pageItems = filteredReview.slice(
    safeReviewPage * REVIEW_PAGE_SIZE,
    safeReviewPage * REVIEW_PAGE_SIZE + REVIEW_PAGE_SIZE
  );

  // Circular SVG score gauge metrics
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (stats.scorePercent / 100) * circumference;

  return (
    <div className="space-y-3">
      {/* Main Tricolor Summary Card (Plain white, ink-saving with stylish India accents) */}
      <div className="bg-white border border-gray-300 rounded-xl overflow-hidden shadow-xs">
        {/* India Tricolor Top Accent Bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#FF9933] via-white to-[#138808]" />

        <div className="p-4 sm:p-5 space-y-4">
          {/* Header Row */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-0.5">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-[#000080]">
                <Sparkles className="w-3.5 h-3.5 text-[#FF9933]" />
                <span>{activeSet.title} • परिणाम सारांश</span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-gray-900">
                {isHighScore
                  ? 'बधाई हो! बेहतरीन प्रदर्शन'
                  : 'अच्छा प्रयास! और अभ्यास करें'}
              </h2>
              <p className="text-xs text-gray-600">
                {isHighScore
                  ? 'आपका स्कोर 60% या अधिक है — इसी लगन से तैयारी जारी रखें!'
                  : 'गलत प्रश्नों की व्याख्या देखकर दोबारा प्रयास करें।'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleSound}
                className="px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                title={soundEnabled ? 'Mute sound' : 'Unmute sound'}
              >
                {soundEnabled ? (
                  <Volume2 className="w-3.5 h-3.5 text-[#138808]" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-gray-500" />
                )}
                <span>{soundEnabled ? 'Sound ON' : 'Muted'}</span>
              </button>
              <button
                type="button"
                onClick={onRetake}
                className="px-3 py-1.5 rounded-lg bg-[#000080] hover:bg-blue-950 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>पुनः टेस्ट दें</span>
              </button>
            </div>
          </div>

          {/* Score Ring + Key Stat Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-4 items-center border-y border-gray-200 py-4">
            {/* Circular Score Badge */}
            <div className="flex items-center justify-center">
              <div className="relative w-24 h-24">
                <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    fill="none"
                    stroke="#E5E7EB"
                    strokeWidth="8"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    fill="none"
                    stroke={isHighScore ? '#138808' : '#FF9933'}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeOffset}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center leading-tight">
                  <span className="text-xl font-black text-gray-900">{stats.scorePercent}%</span>
                  <span className="text-[10px] font-bold text-gray-500">
                    {stats.correct}/{stats.total}
                  </span>
                </div>
              </div>
            </div>

            {/* KPI Boxes */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="border border-emerald-200 bg-emerald-50/50 rounded-lg p-2.5 text-center">
                <div className="text-[10px] font-bold text-[#138808] uppercase">सही (Correct)</div>
                <div className="text-lg font-black text-[#138808]">{stats.correct}</div>
              </div>
              <div className="border border-orange-200 bg-orange-50/50 rounded-lg p-2.5 text-center">
                <div className="text-[10px] font-bold text-[#B45309] uppercase">गलत (Wrong)</div>
                <div className="text-lg font-black text-[#DC2626]">{stats.wrong}</div>
              </div>
              <div className="border border-gray-200 bg-gray-50 rounded-lg p-2.5 text-center">
                <div className="text-[10px] font-bold text-gray-600 uppercase">छोड़े (Skipped)</div>
                <div className="text-lg font-black text-gray-700">{stats.skipped}</div>
              </div>
              <div className="border border-blue-200 bg-blue-50/50 rounded-lg p-2.5 text-center">
                <div className="text-[10px] font-bold text-[#000080] uppercase">Accuracy</div>
                <div className="text-lg font-black text-[#000080]">{stats.accuracyPercent}%</div>
              </div>
            </div>
          </div>

          {/* Dedicated Grammar vs Book Breakdown (for Hindi, Sanskrit, English) */}
          {activeSet.hasGrammarSplit && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="border border-orange-200 bg-orange-50/35 rounded-xl p-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-black">
                  <span className="text-orange-900">Grammar (व्याकरण)</span>
                  <span className="text-orange-700 tabular-nums">
                    {stats.grammar.correct} / {stats.grammar.total} ({stats.grammar.pct}%)
                  </span>
                </div>
                <div className="h-2 w-full bg-orange-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#FF9933]"
                    style={{ width: `${stats.grammar.pct}%` }}
                  />
                </div>
                <div className="text-[10.5px] text-gray-600 font-semibold">
                  गलत: {stats.grammar.wrong} · छोड़े: {stats.grammar.skipped}
                </div>
              </div>

              <div className="border border-indigo-200 bg-indigo-50/35 rounded-xl p-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-black">
                  <span className="text-indigo-950">Book (पाठ्यपुस्तक)</span>
                  <span className="text-[#000080] tabular-nums">
                    {stats.book.correct} / {stats.book.total} ({stats.book.pct}%)
                  </span>
                </div>
                <div className="h-2 w-full bg-indigo-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#000080]"
                    style={{ width: `${stats.book.pct}%` }}
                  />
                </div>
                <div className="text-[10.5px] text-gray-600 font-semibold">
                  गलत: {stats.book.wrong} · छोड़े: {stats.book.skipped}
                </div>
              </div>
            </div>
          )}

          {/* Improvement Tips */}
          <div className="bg-white border-l-4 border-[#FF9933] border border-gray-200 rounded-r-lg p-3 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-black text-gray-900">
              <Lightbulb className="w-4 h-4 text-[#FF9933] shrink-0" />
              <span>सुधार के सुझाव (Improvement Tips — आगे क्या दोहराएँ)</span>
            </div>
            <ul className="space-y-1 text-xs text-gray-800 leading-relaxed pl-5 list-disc">
              {tips.map((tip, i) => (
                <li key={i}>{tip}</li>
              ))}
            </ul>
          </div>

          {/* Chapter / Topic Breakdown */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-black text-gray-900">
              <TrendingUp className="w-4 h-4 text-[#000080] shrink-0" />
              <span>अध्याय / टॉपिक के अनुसार विश्लेषण (Topic Breakdown)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
              {stats.breakdown.map((row) => {
                const barColor =
                  row.pct >= 75
                    ? 'bg-[#138808]'
                    : row.pct >= 50
                    ? 'bg-[#FF9933]'
                    : 'bg-rose-600';
                return (
                  <div
                    key={row.chapter}
                    className="border border-gray-200 rounded-lg p-2 bg-white space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold text-gray-900 truncate">{row.chapter}</span>
                      <span className="font-black text-gray-700 shrink-0">
                        {row.correct}/{row.total} ({row.pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${barColor}`}
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Switch to Separate Subjective Section */}
          <div className="pt-1 flex flex-wrap items-center justify-between gap-2 border-t border-gray-200">
            <span className="text-[11px] font-semibold text-gray-600">
              Objective पूरा हुआ! अब इस सेट के 2 &amp; 5 मार्क वाले Subjective प्रश्न पढ़ें।
            </span>
            <button
              type="button"
              onClick={onOpenSubjective}
              className="px-3 py-1.5 rounded-lg border border-[#138808] bg-white hover:bg-emerald-50 text-[#138808] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>VVI Subjective ({activeSet.subjectives.length} Qs) खोलें →</span>
            </button>
          </div>
        </div>
      </div>

      {/* Paginated Answer Review */}
      <div className="bg-white border border-gray-300 rounded-xl overflow-hidden">
        <div className="p-3 border-b border-gray-200 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs sm:text-sm font-black text-gray-900">
            उत्तर समीक्षा (Answer Review)
          </h3>
          <div className="flex flex-wrap gap-1">
            {(
              [
                { id: 'wrong', label: `गलत (${stats.wrong})` },
                { id: 'skipped', label: `छोड़े (${stats.skipped})` },
                { id: 'correct', label: `सही (${stats.correct})` },
                ...(activeSet.hasGrammarSplit
                  ? [
                      { id: 'grammar' as const, label: `Grammar (${stats.grammar.total})` },
                      { id: 'book' as const, label: `Book (${stats.book.total})` },
                    ]
                  : []),
                { id: 'all', label: `सभी (${stats.total})` },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setReviewFilter(f.id);
                  setReviewPage(0);
                }}
                className={`px-2 py-1 rounded-md border text-[11px] font-bold cursor-pointer ${
                  reviewFilter === f.id
                    ? 'bg-[#000080] text-white border-[#000080]'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {pageItems.length === 0 ? (
          <div className="p-6 text-center text-xs font-semibold text-gray-500">
            इस फ़िल्टर में कोई प्रश्न नहीं है।
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {pageItems.map(({ q, idx, picked }) => {
              const isCorrect = picked === q.correctAnswer;
              const isSkipped = picked === undefined;
              return (
                <div key={q.id} className="p-3 sm:p-4 space-y-1.5">
                  <div className="flex items-start gap-2.5">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-black shrink-0 border-2 ${
                        isCorrect
                          ? 'bg-emerald-50 border-[#138808] text-[#138808]'
                          : isSkipped
                          ? 'bg-gray-50 border-gray-400 text-gray-700'
                          : 'bg-rose-50 border-rose-600 text-rose-700'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-0.5 min-w-0">
                          {q.category !== 'topic' && (
                            <span
                              className={`inline-block text-[9.5px] font-black px-1.5 py-0.5 rounded border mr-1.5 ${
                                q.category === 'grammar'
                                  ? 'border-orange-300 bg-orange-50 text-orange-800'
                                  : 'border-indigo-300 bg-indigo-50 text-indigo-800'
                              }`}
                            >
                              {q.category === 'grammar' ? 'Grammar' : 'Book'}
                            </span>
                          )}
                          <p className="text-xs sm:text-[13px] font-bold text-gray-900 leading-snug inline">
                            {q.question}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onJumpToQuestion(idx)}
                          className="text-[10px] font-bold text-[#000080] hover:underline shrink-0 cursor-pointer"
                        >
                          कार्ड देखें
                        </button>
                      </div>
                      <div className="text-[11px] flex flex-wrap gap-x-3 gap-y-0.5">
                        {isSkipped ? (
                          <span className="font-semibold text-gray-500">आपका उत्तर: नहीं दिया</span>
                        ) : (
                          <span
                            className={`font-bold inline-flex items-center gap-1 ${
                              isCorrect ? 'text-[#138808]' : 'text-rose-700'
                            }`}
                          >
                            {isCorrect ? (
                              <CheckCircle2 className="w-3 h-3" />
                            ) : (
                              <XCircle className="w-3 h-3" />
                            )}
                            आपका उत्तर: ({String.fromCharCode(65 + picked)}) {q.options[picked]}
                          </span>
                        )}
                        <span className="font-bold text-[#138808]">
                          सही उत्तर: ({String.fromCharCode(65 + q.correctAnswer)}){' '}
                          {q.options[q.correctAnswer]}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-700 pl-2 border-l-2 border-[#FF9933] leading-snug">
                        {q.explanation}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {totalReviewPages > 1 && (
          <div className="p-2.5 border-t border-gray-200 flex items-center justify-between text-xs bg-gray-50/50">
            <button
              type="button"
              disabled={safeReviewPage === 0}
              onClick={() => setReviewPage((p) => Math.max(0, p - 1))}
              className="px-2.5 py-1 rounded-md border border-gray-300 bg-white disabled:opacity-40 font-bold flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Prev
            </button>
            <span className="font-bold text-gray-700">
              Page {safeReviewPage + 1} / {totalReviewPages}
            </span>
            <button
              type="button"
              disabled={safeReviewPage >= totalReviewPages - 1}
              onClick={() => setReviewPage((p) => Math.min(totalReviewPages - 1, p + 1))}
              className="px-2.5 py-1 rounded-md border border-gray-300 bg-white disabled:opacity-40 font-bold flex items-center gap-1 cursor-pointer"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
