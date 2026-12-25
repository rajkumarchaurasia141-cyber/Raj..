import React, { useEffect, useState } from 'react';
import { Clock, RotateCcw, ArrowLeft, CheckCircle2, XCircle } from 'lucide-react';
import { Class9MCQ, CLASS9_SUBJECT_LABELS } from '../../data/class9Data';

interface Class9QuizRunnerProps {
  title: string;
  subtitle?: string;
  questions: Class9MCQ[];
  durationMinutes?: number;
  mode?: 'timed' | 'practice';
  onBack?: () => void;
  onComplete?: (score: number, total: number) => void;
}

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function Class9QuizRunner({
  title,
  subtitle,
  questions,
  durationMinutes = 15,
  mode = 'timed',
  onBack,
  onComplete,
}: Class9QuizRunnerProps) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(durationMinutes * 60);

  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    setSecondsLeft(durationMinutes * 60);
  }, [title, durationMinutes, questions]);

  const computeScore = () => {
    let score = 0;
    questions.forEach((q, idx) => {
      if (answers[idx] === q.correct_answer) score++;
    });
    return score;
  };

  const handleSubmit = () => {
    if (submitted) return;
    setSubmitted(true);
    const finalScore = computeScore();
    if (onComplete) onComplete(finalScore, questions.length);
  };

  useEffect(() => {
    if (mode !== 'timed' || submitted || questions.length === 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode, submitted, questions.length]);

  // Trigger onComplete when auto-submitted by timer expiration
  useEffect(() => {
    if (mode === 'timed' && submitted && secondsLeft === 0 && onComplete) {
      onComplete(computeScore(), questions.length);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, submitted]);

  const handleRestart = () => {
    setAnswers({});
    setSubmitted(false);
    setSecondsLeft(durationMinutes * 60);
  };

  const answeredCount = Object.keys(answers).length;
  const finalScore = submitted ? computeScore() : 0;
  const percentage = questions.length > 0 ? Math.round((finalScore / questions.length) * 100) : 0;

  return (
    <div className="w-full max-w-[210mm] mx-auto space-y-2.5">
      {/* Header Bar */}
      <div className="bg-white border border-gray-300 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="px-2 py-1 border border-gray-300 bg-white hover:bg-gray-100 text-gray-800 text-[11px] font-semibold flex items-center gap-1 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>वापस</span>
            </button>
          )}
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-gray-900 truncate">{title}</h3>
            {subtitle && <p className="text-[11px] text-gray-600 truncate">{subtitle}</p>}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[11px] font-semibold text-gray-700 border border-gray-300 px-2 py-0.5 bg-gray-50">
            {answeredCount}/{questions.length} हल
          </span>
          {mode === 'timed' && !submitted && (
            <span className="text-xs font-bold text-gray-900 border border-gray-900 px-2 py-0.5 bg-white flex items-center gap-1 font-mono">
              <Clock className="w-3.5 h-3.5" />
              <span>{formatTime(secondsLeft)}</span>
            </span>
          )}
        </div>
      </div>

      {/* Score Summary Card (after submit) */}
      {submitted && (
        <div className="bg-white border-2 border-gray-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-gray-600">
              Bihar Board Class 9th Pattern • Result
            </p>
            <h4 className="text-lg font-black text-gray-900">
              आपका स्कोर: {finalScore} / {questions.length} ({percentage}%)
            </h4>
            <p className="text-xs text-gray-700 mt-0.5">
              {percentage >= 80
                ? 'उत्कृष्ट प्रदर्शन! सभी व्याख्या नीचे देखें।'
                : percentage >= 50
                ? 'अच्छा प्रयास! गलत प्रश्नों की व्याख्या दोहराएँ।'
                : 'अभ्यास जारी रखें! नीचे दी गई व्याख्या ध्यान से पढ़ें।'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleRestart}
            className="px-3.5 py-2 border border-gray-900 bg-white hover:bg-gray-900 hover:text-white text-gray-900 text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>पुनः प्रयास करें</span>
          </button>
        </div>
      )}

      {/* Questions List */}
      <div className="bg-white border border-gray-300 divide-y divide-gray-200">
        {questions.map((q, idx) => {
          const picked = answers[idx];
          const reveal = mode === 'practice' ? picked !== undefined : submitted;
          const isRight = picked === q.correct_answer;

          return (
            <div key={q.id || `q-${idx}`} className="p-3 sm:p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <p className="text-[13px] font-bold text-gray-900 leading-snug">
                  <span className="mr-1">Q{idx + 1}.</span>
                  {q.question}
                </p>
                <span className="text-[10px] font-semibold text-gray-600 border border-gray-300 px-1.5 py-0.5 shrink-0 whitespace-nowrap">
                  {CLASS9_SUBJECT_LABELS[q.subjectId]}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {q.options.map((opt, oIdx) => {
                  const letter = String.fromCharCode(65 + oIdx);
                  const isCorrectOpt = oIdx === q.correct_answer;
                  const isSelected = picked === oIdx;

                  let cls = 'border-gray-300 bg-white text-gray-900 hover:bg-gray-50 cursor-pointer';
                  if (reveal) {
                    if (isCorrectOpt) {
                      cls = 'border-emerald-700 bg-emerald-50 text-emerald-950 font-bold';
                    } else if (isSelected) {
                      cls = 'border-rose-600 bg-rose-50 text-rose-950 font-semibold';
                    } else {
                      cls = 'border-gray-200 bg-white text-gray-500';
                    }
                  } else if (isSelected) {
                    cls = 'border-gray-900 bg-gray-900 text-white font-bold';
                  }

                  return (
                    <button
                      key={`${q.id}-opt-${oIdx}`}
                      type="button"
                      disabled={reveal}
                      onClick={() => setAnswers((prev) => ({ ...prev, [idx]: oIdx }))}
                      className={`w-full text-left px-2.5 py-1.5 border text-xs leading-snug flex items-center gap-2 transition-colors ${cls}`}
                    >
                      <span className="font-bold shrink-0">({letter})</span>
                      <span className="flex-1">{opt}</span>
                      {reveal && isCorrectOpt && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />}
                      {reveal && isSelected && !isCorrectOpt && <XCircle className="w-3.5 h-3.5 text-rose-700 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {reveal && (
                <div className="pl-2.5 border-l-2 border-gray-800 text-[11.5px] leading-relaxed text-gray-800">
                  <strong className="text-gray-900">
                    {isRight ? 'सही उत्तर!' : `सही विकल्प (${String.fromCharCode(65 + q.correct_answer)})`} — व्याख्या:
                  </strong>{' '}
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Submit Button for Timed Test */}
      {mode === 'timed' && !submitted && questions.length > 0 && (
        <div className="bg-white border border-gray-300 p-3 flex items-center justify-between gap-2">
          <span className="text-xs text-gray-600">
            सभी प्रश्न हल करके <strong>Submit</strong> दबाएँ।
          </span>
          <button
            type="button"
            onClick={handleSubmit}
            className="px-5 py-2 bg-gray-900 hover:bg-black text-white text-xs font-bold cursor-pointer"
          >
            टेस्ट सबमिट करें (Submit)
          </button>
        </div>
      )}
    </div>
  );
}
