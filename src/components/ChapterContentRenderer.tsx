import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Check,
  Copy,
  ChevronRight,
  ChevronLeft,
  Volume2,
  VolumeX,
  Printer,
  BookOpen,
  ScrollText,
  Clock,
  Layers,
} from 'lucide-react';
import { speakHindiText, stopHindiSpeech } from '../utils/speechHelper';
import { playPageFlipSound } from '../utils/pageFlipSound';
import {
  getMathChapterExercises,
  cleanMathAndMarkdownText,
} from '../data/mathNcertExercisesData';

interface ChapterContentRendererProps {
  activeTab: 'intro' | 'notes' | 'tips' | 'qna' | 'mcq';
  currentChapter: any;
  subjectName?: string;
  isMathSubject?: boolean;
  onStartPaidTest: () => void;
}

type ViewMode = 'flipbook' | 'continuous';
type ScopeMode = 'tab' | 'full';

interface PaginatedBlock {
  id: string;
  weight: number;
  render: () => React.ReactNode;
}

// Target character/layout weight per A4 page for crisp, high-density pagination
const A4_PAGE_WEIGHT_BUDGET = 1850;
const FOOTER_TEXT = 'Vidya Agent Coaching Centre | Motipur (Director: Raj Sir)';

/**
 * Splits a list of weighted blocks into balanced A4 pages.
 * Guarantees every page has at least 1 block and keeps headings paired with their content.
 */
function paginateBlocks(blocks: PaginatedBlock[], budget = A4_PAGE_WEIGHT_BUDGET): PaginatedBlock[][] {
  if (blocks.length === 0) return [];

  const pages: PaginatedBlock[][] = [];
  let current: PaginatedBlock[] = [];
  let used = 0;

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    const nextWeight = block.weight;

    if (current.length > 0 && used + nextWeight > budget) {
      pages.push(current);
      current = [block];
      used = nextWeight;
    } else {
      current.push(block);
      used += nextWeight;
    }
  }

  if (current.length > 0) {
    pages.push(current);
  }

  return pages;
}

/**
 * Strips decorative box-drawing rules (like ━━━ or ───) used in raw text data.
 */
function isDecorativeDivider(line: string): boolean {
  const trimmed = line.trim();
  return trimmed.length > 0 && /^[━─═\-_•*]{4,}$/.test(trimmed);
}

/**
 * Renders inline quoted terms with subtle dark bold ink-saving emphasis (no colored pills).
 */
function renderInlineEmphasis(raw: any): React.ReactNode {
  const safeStr = cleanMathAndMarkdownText(raw);
  const parts = safeStr.split(/(['"][^'"]+['"])/g);
  return parts.map((part, i) => {
    if (
      (part.startsWith("'") && part.endsWith("'")) ||
      (part.startsWith('"') && part.endsWith('"'))
    ) {
      return (
        <strong key={`em-${i}`} className="font-semibold text-gray-900">
          {part}
        </strong>
      );
    }
    return part;
  });
}

export const ChapterContentRenderer: React.FC<ChapterContentRendererProps> = ({
  activeTab,
  currentChapter,
  subjectName = 'Bihar Board Class 10th',
  isMathSubject = false,
  onStartPaidTest,
}) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [selectedExerciseIndex, setSelectedExerciseIndex] = useState<number>(0);

  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    try {
      const saved = localStorage.getItem('vidya_notes_view_mode');
      return saved === 'continuous' ? 'continuous' : 'flipbook';
    } catch {
      return 'flipbook';
    }
  });

  const [scopeMode, setScopeMode] = useState<ScopeMode>('tab');
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [flipDirection, setFlipDirection] = useState<'next' | 'prev' | null>(null);
  const [flipAnimKey, setFlipAnimKey] = useState<number>(0);
  const [flipSoundEnabled, setFlipSoundEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem('vidya_page_flip_sound') !== 'off';
    } catch {
      return true;
    }
  });

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const handleSetViewMode = (mode: ViewMode) => {
    setViewMode(mode);
    try {
      localStorage.setItem('vidya_notes_view_mode', mode);
    } catch {}
  };

  const handleToggleFlipSound = () => {
    setFlipSoundEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('vidya_page_flip_sound', next ? 'on' : 'off');
      } catch {}
      if (next) {
        playPageFlipSound('next');
      }
      return next;
    });
  };

  // Reset exercise & MCQ selections when switching chapters
  useEffect(() => {
    setSelectedExerciseIndex(0);
    setSelectedAnswers({});
    setCurrentPage(0);
    setFlipDirection(null);
  }, [currentChapter?.chapter_no]);

  // Reset page index when switching tab, scope, or math exercise
  useEffect(() => {
    setCurrentPage(0);
    setFlipDirection(null);
  }, [activeTab, scopeMode, selectedExerciseIndex]);

  // Stop speech when switching chapters/tabs/exercises
  useEffect(() => {
    stopHindiSpeech();
    setIsPlayingAudio(false);
    return () => {
      stopHindiSpeech();
    };
  }, [activeTab, currentChapter, selectedExerciseIndex]);

  const mathChapterExercises = isMathSubject
    ? getMathChapterExercises(Number(currentChapter?.chapter_no) || 1)
    : undefined;

  const exercisesList = mathChapterExercises?.exercises || [];
  const activeExercise = exercisesList[selectedExerciseIndex] || exercisesList[0] || null;

  const handleCopyText = useCallback((text: string, key: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  }, []);

  const handleReadAloud = () => {
    if (isPlayingAudio) {
      stopHindiSpeech();
      setIsPlayingAudio(false);
      return;
    }

    let textToRead = '';
    if (isMathSubject && activeTab === 'qna' && activeExercise) {
      textToRead = `${activeExercise.exerciseTitle}. ${activeExercise.questions
        .map((q) => `${q.qNo}: ${q.question}. हल: ${q.solution.join(' ')} ${q.answer}`)
        .join('. ')}`;
    } else if (activeTab === 'intro') {
      textToRead = cleanMathAndMarkdownText(
        currentChapter?.intro_hindi || currentChapter?.chapter_name_hindi || ''
      );
    } else if (activeTab === 'notes') {
      textToRead = cleanMathAndMarkdownText(currentChapter?.notes_hindi || '');
    } else if (activeTab === 'tips') {
      textToRead = cleanMathAndMarkdownText(
        Array.isArray(currentChapter?.tips)
          ? currentChapter.tips.join('. ')
          : currentChapter?.topper_tips || currentChapter?.tips || ''
      );
    } else if (activeTab === 'qna') {
      const qaList = currentChapter?.subjective_qa || currentChapter?.important_qna || [];
      textToRead = Array.isArray(qaList)
        ? qaList
            .map(
              (q: any) =>
                `प्रश्न: ${cleanMathAndMarkdownText(q.question)}. उत्तर: ${cleanMathAndMarkdownText(q.answer)}`
            )
            .join('. ')
        : '';
    } else if (activeTab === 'mcq') {
      const mcqs = currentChapter?.mcq || [];
      textToRead = mcqs
        .slice(0, 15)
        .map((m: any, i: number) => `प्रश्न ${i + 1}: ${cleanMathAndMarkdownText(m.question)}`)
        .join('. ');
    }

    if (!textToRead.trim()) {
      textToRead = 'इस खंड में अभी कोई पाठ्य सामग्री उपलब्ध नहीं है।';
    }

    setIsPlayingAudio(true);
    speakHindiText(
      textToRead,
      () => setIsPlayingAudio(true),
      () => setIsPlayingAudio(false)
    );
  };

  // --- Block Builders (High-Density Plain White Ink-Saving Layout) ---

  const buildIntroBlocks = useCallback((rawText: string): PaginatedBlock[] => {
    const blocks: PaginatedBlock[] = [];
    if (!rawText) {
      blocks.push({
        id: 'intro-empty',
        weight: 200,
        render: () => (
          <p className="text-xs text-gray-500 py-4 text-center">
            इस अध्याय का पाठ परिचय जल्द ही उपलब्ध होगा।
          </p>
        ),
      });
      return blocks;
    }

    const lines = String(cleanMathAndMarkdownText(rawText))
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0 && !isDecorativeDivider(l));

    let bioRows: { label: string; value: string }[] = [];
    let sectionIdx = 0;

    const flushBioTable = () => {
      if (bioRows.length === 0) return;
      const snapshot = [...bioRows];
      const key = `intro-bio-${sectionIdx++}`;
      const approxChars = snapshot.reduce((acc, r) => acc + r.label.length + r.value.length, 0);
      bioRows = [];

      blocks.push({
        id: key,
        weight: Math.max(180, approxChars * 0.78 + snapshot.length * 38),
        render: () => (
          <div className="a4-avoid-break border border-gray-300 bg-white mb-2.5">
            <div className="divide-y divide-gray-200">
              {snapshot.map((row, rIdx) => (
                <div
                  key={`${key}-r-${rIdx}`}
                  className="grid grid-cols-[110px_1fr] sm:grid-cols-[145px_1fr] text-[12.5px] leading-[1.45]"
                >
                  <div className="px-2.5 py-1.5 font-bold text-gray-900 bg-gray-50 border-r border-gray-200">
                    {row.label}
                  </div>
                  <div className="px-2.5 py-1.5 text-gray-900">
                    {renderInlineEmphasis(row.value)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ),
      });
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // Section Banner: 【 ... 】
      if (line.startsWith('【') && line.endsWith('】')) {
        flushBioTable();
        const title = line.replace(/[【】]/g, '').trim();
        blocks.push({
          id: `intro-sec-${i}`,
          weight: 90,
          render: () => (
            <h3 className="a4-avoid-break text-[13px] font-bold text-gray-900 uppercase tracking-wide border-b border-gray-800 pb-1 mt-1 mb-2">
              {title}
            </h3>
          ),
        });
        continue;
      }

      // Bullet line (may be compact key-value bio OR titled section heading like "● पाठ का ऐतिहासिक संदर्भ:")
      if (line.startsWith('●') || line.startsWith('•') || line.startsWith('-')) {
        const cleanLine = line.replace(/^[●•\-*]+\s*/, '');
        const colonIdx = cleanLine.indexOf(':');
        if (colonIdx > 0 && colonIdx <= 34) {
          const label = cleanLine.slice(0, colonIdx).trim();
          const value = cleanLine.slice(colonIdx + 1).trim();

          if (!value) {
            // It's a subheading introducing the next paragraph(s)
            flushBioTable();
            blocks.push({
              id: `intro-sub-${i}`,
              weight: 70,
              render: () => (
                <h4 className="a4-avoid-break text-[13px] font-bold text-gray-900 border-b border-gray-300 pb-0.5 mt-2.5 mb-1">
                  {label}
                </h4>
              ),
            });
            continue;
          }

          bioRows.push({ label, value });
          continue;
        }

        flushBioTable();
        blocks.push({
          id: `intro-blt-${i}`,
          weight: Math.max(60, cleanLine.length * 0.9),
          render: () => (
            <div className="a4-avoid-break flex items-start gap-2 text-[12.5px] leading-[1.45] text-gray-900 mb-1 pl-1">
              <span className="font-bold text-gray-700 mt-0.5 shrink-0">•</span>
              <span>{renderInlineEmphasis(cleanLine)}</span>
            </div>
          ),
        });
        continue;
      }

      // Standalone short heading ending with colon
      if (line.endsWith(':') && line.length < 48) {
        flushBioTable();
        const headingText = line.replace(/:$/, '').trim();
        blocks.push({
          id: `intro-hd-${i}`,
          weight: 70,
          render: () => (
            <h4 className="a4-avoid-break text-[13px] font-bold text-gray-900 border-b border-gray-300 pb-0.5 mt-2.5 mb-1">
              {headingText}
            </h4>
          ),
        });
        continue;
      }

      // Regular paragraph
      flushBioTable();
      blocks.push({
        id: `intro-p-${i}`,
        weight: Math.max(90, line.length * 0.92 + 25),
        render: () => (
          <p className="text-[12.5px] leading-[1.5] text-gray-900 text-justify mb-1.5">
            {renderInlineEmphasis(line)}
          </p>
        ),
      });
    }

    flushBioTable();
    return blocks;
  }, []);

  const buildNotesBlocks = useCallback((rawText: string): PaginatedBlock[] => {
    const blocks: PaginatedBlock[] = [];
    if (!rawText) {
      blocks.push({
        id: 'notes-empty',
        weight: 200,
        render: () => (
          <p className="text-xs text-gray-500 py-4 text-center">
            इस अध्याय के विस्तृत नोट्स अभी उपलब्ध नहीं हैं।
          </p>
        ),
      });
      return blocks;
    }

    const lines = String(cleanMathAndMarkdownText(rawText))
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0 && !isDecorativeDivider(l));

    // Group subheading with its immediate body lines so headings never orphan at page bottom
    let currentGroup: { heading?: string; items: string[] } = { items: [] };
    let groupIdx = 0;

    const flushGroup = () => {
      if (!currentGroup.heading && currentGroup.items.length === 0) return;
      const g = currentGroup;
      const key = `note-grp-${groupIdx++}`;
      const textWeight =
        (g.heading?.length || 0) * 1.1 +
        g.items.reduce((sum, l) => sum + l.length * 0.9 + 22, 0);

      currentGroup = { items: [] };

      blocks.push({
        id: key,
        weight: Math.max(100, textWeight),
        render: () => (
          <div className="a4-avoid-break mb-2.5">
            {g.heading && (
              <h4 className="text-[13px] font-bold text-gray-900 border-b border-gray-400 pb-0.5 mb-1">
                {g.heading}
              </h4>
            )}
            <div className="space-y-0.5">
              {g.items.map((item, idx) => {
                if (
                  item.startsWith('▶') ||
                  item.startsWith('•') ||
                  item.startsWith('●') ||
                  item.startsWith('-')
                ) {
                  const cleanLine = item.replace(/^[▶•●\-*]+\s*/, '');
                  const colonIdx = cleanLine.indexOf(':');
                  const hasLabel = colonIdx > 0 && colonIdx <= 34;
                  return (
                    <div
                      key={`${key}-i-${idx}`}
                      className="flex items-start gap-1.5 text-[12.5px] leading-[1.45] text-gray-900"
                    >
                      <span className="font-bold text-gray-700 shrink-0">•</span>
                      <div className="flex-1">
                        {hasLabel ? (
                          <>
                            <strong className="font-bold text-gray-900">
                              {cleanLine.slice(0, colonIdx + 1)}{' '}
                            </strong>
                            <span>{renderInlineEmphasis(cleanLine.slice(colonIdx + 1).trim())}</span>
                          </>
                        ) : (
                          renderInlineEmphasis(cleanLine)
                        )}
                      </div>
                    </div>
                  );
                }

                // Indented sub-points like (क), (ख), १., २.
                const isSubItem = /^\([कखगघङa-z0-9]+\)|^[१२३४५६७८९०0-9]+[.)]\s/.test(item);
                return (
                  <p
                    key={`${key}-i-${idx}`}
                    className={`text-[12.5px] leading-[1.45] text-gray-900 ${
                      isSubItem ? 'pl-4' : ''
                    }`}
                  >
                    {renderInlineEmphasis(item)}
                  </p>
                );
              })}
            </div>
          </div>
        ),
      });
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      if (line.startsWith('【') && line.endsWith('】')) {
        flushGroup();
        const title = line.replace(/[【】]/g, '').trim();
        blocks.push({
          id: `note-banner-${i}`,
          weight: 85,
          render: () => (
            <h3 className="a4-avoid-break text-[13px] font-bold text-gray-900 uppercase tracking-wide border-b border-gray-800 pb-1 mt-1 mb-2">
              {title}
            </h3>
          ),
        });
        continue;
      }

      const isMajorSubheading =
        /^[१२३४५६७८९०0-9]+[.)]\s+/.test(line) && (line.includes(':') || line.includes('?'));
      if (isMajorSubheading) {
        flushGroup();
        currentGroup = { heading: line, items: [] };
        continue;
      }

      currentGroup.items.push(line);
      // Break overly long groups so they still paginate naturally on A4
      const approxLen = currentGroup.items.reduce((s, x) => s + x.length, 0);
      if (approxLen > 750) {
        flushGroup();
      }
    }

    flushGroup();
    return blocks;
  }, []);

  const buildTipsBlocks = useCallback((rawText: string): PaginatedBlock[] => {
    const blocks: PaginatedBlock[] = [];
    if (!rawText) {
      blocks.push({
        id: 'tips-empty',
        weight: 180,
        render: () => (
          <p className="text-xs text-gray-500 py-4 text-center">
            इस अध्याय के टॉपर टिप्स जल्द ही उपलब्ध होंगे।
          </p>
        ),
      });
      return blocks;
    }

    const lines = String(cleanMathAndMarkdownText(rawText))
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0 && !isDecorativeDivider(l));

    let currentGroup: { heading?: string; items: string[] } = { items: [] };
    let groupIdx = 0;

    const flush = () => {
      if (!currentGroup.heading && currentGroup.items.length === 0) return;
      const g = currentGroup;
      const key = `tip-grp-${groupIdx++}`;
      const weight =
        (g.heading?.length || 0) * 1.1 +
        g.items.reduce((s, x) => s + x.length * 0.9 + 20, 0);
      currentGroup = { items: [] };

      blocks.push({
        id: key,
        weight: Math.max(90, weight),
        render: () => (
          <div className="a4-avoid-break mb-2.5 border-b border-gray-200 pb-2 last:border-b-0">
            {g.heading && (
              <h4 className="text-[13px] font-bold text-gray-900 mb-1">
                {g.heading}
              </h4>
            )}
            <div className="space-y-0.5">
              {g.items.map((item, idx) => {
                const isBullet = item.startsWith('•') || item.startsWith('●') || item.startsWith('-');
                const clean = item.replace(/^[•●\-*]+\s*/, '');
                const hasAnswer = clean.includes('उत्तर:') || clean.includes('उत्तर :');
                const colonIdx = clean.indexOf(':');
                const hasLabel = !hasAnswer && isBullet && colonIdx > 0 && colonIdx <= 30;

                return (
                  <div
                    key={`${key}-t-${idx}`}
                    className={`flex items-start gap-1.5 text-[12.5px] leading-[1.45] text-gray-900 ${
                      isBullet ? 'pl-1' : ''
                    }`}
                  >
                    {isBullet && <span className="font-bold text-gray-700 shrink-0">•</span>}
                    <div className="flex-1">
                      {hasAnswer ? (
                        (() => {
                          const [qPart, aPart = ''] = clean.split(/उत्तर\s*:\s*/);
                          return (
                            <>
                              <strong className="font-semibold text-gray-900">{qPart}</strong>{' '}
                              <span className="font-bold text-gray-900">उत्तर:</span>{' '}
                              <span>{renderInlineEmphasis(aPart)}</span>
                            </>
                          );
                        })()
                      ) : hasLabel ? (
                        <>
                          <strong className="font-bold text-gray-900">
                            {clean.slice(0, colonIdx + 1)}{' '}
                          </strong>
                          <span>{renderInlineEmphasis(clean.slice(colonIdx + 1).trim())}</span>
                        </>
                      ) : (
                        renderInlineEmphasis(clean)
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ),
      });
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line.startsWith('【') && line.endsWith('】')) {
        flush();
        const title = line.replace(/[【】]/g, '').trim();
        blocks.push({
          id: `tip-hdr-${i}`,
          weight: 85,
          render: () => (
            <h3 className="a4-avoid-break text-[13px] font-bold text-gray-900 uppercase tracking-wide border-b border-gray-800 pb-1 mt-1 mb-2">
              {title}
            </h3>
          ),
        });
        continue;
      }
      if (line.startsWith('★') || /^[0-9१२३४५६७८९०]+\.\s.*:$/.test(line)) {
        flush();
        currentGroup = { heading: line.replace(/^★\s*/, ''), items: [] };
        continue;
      }
      currentGroup.items.push(line);
    }

    flush();
    return blocks;
  }, []);

  const buildNonMathQnaBlocks = useCallback((): PaginatedBlock[] => {
    const qaList = currentChapter?.subjective_qa || currentChapter?.important_qna || [];
    if (!Array.isArray(qaList) || qaList.length === 0) {
      return [
        {
          id: 'qna-empty',
          weight: 180,
          render: () => (
            <p className="text-xs text-gray-500 py-4 text-center">
              इस अध्याय के प्रश्न-उत्तर अभी उपलब्ध नहीं हैं।
            </p>
          ),
        },
      ];
    }

    const blocks: PaginatedBlock[] = [
      {
        id: 'qna-section-title',
        weight: 85,
        render: () => (
          <div className="a4-avoid-break flex items-center justify-between border-b border-gray-800 pb-1 mb-2">
            <h3 className="text-[13px] font-bold text-gray-900 uppercase tracking-wide">
              NCERT एवं महत्वपूर्ण प्रश्न-उत्तर
            </h3>
            <span className="text-[11px] font-semibold text-gray-600">
              कुल {qaList.length} प्रश्न
            </span>
          </div>
        ),
      },
    ];

    qaList.forEach((qa: any, idx: number) => {
      const cleanQ = cleanMathAndMarkdownText(qa.question);
      const cleanA = cleanMathAndMarkdownText(qa.answer);
      const isLong = qa.type?.includes('दीर्घ') || cleanQ.length > 75;
      const copyId = `qa-${idx}`;
      const marksLabel = isLong ? '5 अंक' : '2 अंक';

      blocks.push({
        id: `qna-item-${idx}`,
        weight: Math.max(150, (cleanQ.length + cleanA.length) * 0.85 + 75),
        render: () => (
          <div className="a4-avoid-break border-b border-gray-300 pb-2 mb-2 last:border-b-0">
            <div className="flex items-start justify-between gap-2">
              <p className="text-[12.5px] leading-[1.42] font-bold text-gray-900">
                <span className="mr-1">प्र. {qa.qNumber || idx + 1}:</span>
                {cleanQ}
                <span className="ml-1.5 text-[10.5px] font-normal text-gray-600">
                  [{cleanMathAndMarkdownText(qa.type || marksLabel)}]
                </span>
              </p>
              <button
                type="button"
                data-interactive="true"
                onClick={() => handleCopyText(`प्र. ${cleanQ}\nउ. ${cleanA}`, copyId)}
                title="प्रश्न-उत्तर कॉपी करें"
                className="print:hidden p-1 text-gray-500 hover:text-gray-900 shrink-0 cursor-pointer"
              >
                {copiedKey === copyId ? (
                  <Check className="w-3.5 h-3.5 text-gray-900" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
            <div className="mt-1 pl-3 border-l-2 border-gray-300 text-[12.5px] leading-[1.48] text-gray-900 whitespace-pre-wrap">
              <strong className="font-bold text-gray-900 mr-1">उत्तर:</strong>
              {renderInlineEmphasis(cleanA)}
            </div>
          </div>
        ),
      });
    });

    return blocks;
  }, [currentChapter, copiedKey, handleCopyText]);

  const buildMathQnaBlocks = useCallback((): PaginatedBlock[] => {
    if (!activeExercise) {
      return [
        {
          id: 'math-empty',
          weight: 180,
          render: () => (
            <p className="text-xs text-gray-500 py-4 text-center">
              इस अध्याय की प्रश्नावली हल अभी उपलब्ध नहीं है।
            </p>
          ),
        },
      ];
    }

    const blocks: PaginatedBlock[] = [
      {
        id: `math-hdr-${activeExercise.exerciseId}`,
        weight: 95,
        render: () => (
          <div className="a4-avoid-break border-b border-gray-800 pb-1.5 mb-2 flex items-end justify-between gap-2">
            <div>
              <h3 className="text-[13.5px] font-bold text-gray-900">
                {activeExercise.exerciseTitle} — NCERT संपूर्ण हल
              </h3>
              <p className="text-[11px] text-gray-600">{activeExercise.exerciseSubtitle}</p>
            </div>
            <span className="text-[11px] font-semibold text-gray-700 shrink-0">
              {activeExercise.questions.length} प्रश्न
            </span>
          </div>
        ),
      },
    ];

    activeExercise.questions.forEach((item, qIdx) => {
      const copyId = `math-${activeExercise.exerciseId}-${qIdx}`;
      const solLen = item.solution.join(' ').length;
      blocks.push({
        id: `math-q-${activeExercise.exerciseId}-${qIdx}`,
        weight: Math.max(160, (item.question.length + solLen + item.answer.length) * 0.92 + 95),
        render: () => (
          <div className="a4-avoid-break border-b border-gray-300 pb-2 mb-2 last:border-b-0">
            <div className="flex items-start justify-between gap-2">
              <p className="text-[12.5px] leading-[1.42] font-bold text-gray-900">
                <span className="mr-1">{cleanMathAndMarkdownText(item.qNo)}:</span>
                {cleanMathAndMarkdownText(item.question)}
              </p>
              <button
                type="button"
                data-interactive="true"
                onClick={() =>
                  handleCopyText(
                    `${item.qNo}: ${item.question}\nहल:\n${item.solution.join('\n')}\nउत्तर: ${item.answer}`,
                    copyId
                  )
                }
                title="हल कॉपी करें"
                className="print:hidden p-1 text-gray-500 hover:text-gray-900 shrink-0 cursor-pointer"
              >
                {copiedKey === copyId ? (
                  <Check className="w-3.5 h-3.5 text-gray-900" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
            <div className="mt-1 pl-3 border-l-2 border-gray-300 space-y-0.5">
              <div className="text-[11.5px] font-bold text-gray-700 underline underline-offset-2">
                हल:
              </div>
              {item.solution.map((step, sIdx) => (
                <p
                  key={`step-${qIdx}-${sIdx}`}
                  className="text-[12.5px] leading-[1.48] text-gray-900"
                >
                  {cleanMathAndMarkdownText(step)}
                </p>
              ))}
              <p className="pt-1 text-[12.5px] font-bold text-gray-900">
                <span className="border border-gray-700 px-1.5 py-0.5 inline-block">
                  उत्तर: {cleanMathAndMarkdownText(item.answer)}
                </span>
              </p>
            </div>
          </div>
        ),
      });
    });

    return blocks;
  }, [activeExercise, copiedKey, handleCopyText]);

  const buildMcqBlocks = useCallback((): PaginatedBlock[] => {
    const mcqs = currentChapter?.mcq || [];
    if (mcqs.length === 0) {
      return [
        {
          id: 'mcq-empty',
          weight: 180,
          render: () => (
            <p className="text-xs text-gray-500 py-4 text-center">
              इस अध्याय के MCQs अभी उपलब्ध नहीं हैं।
            </p>
          ),
        },
      ];
    }

    const blocks: PaginatedBlock[] = [
      {
        id: 'mcq-section-header',
        weight: 100,
        render: () => (
          <div className="a4-avoid-break flex flex-wrap items-center justify-between gap-2 border-b border-gray-800 pb-1.5 mb-2">
            <div>
              <h3 className="text-[13px] font-bold text-gray-900 uppercase tracking-wide">
                वस्तुनिष्ठ प्रश्न (MCQs) — कुल {mcqs.length} प्रश्न
              </h3>
              <p className="print:hidden text-[11px] text-gray-600">
                उत्तर एवं व्याख्या देखने के लिए किसी विकल्प पर क्लिक करें।
              </p>
            </div>
            <button
              type="button"
              data-interactive="true"
              onClick={onStartPaidTest}
              className="print:hidden inline-flex items-center gap-1 px-2.5 py-1 border border-gray-900 bg-white hover:bg-gray-900 hover:text-white text-gray-900 text-[11px] font-bold transition-colors cursor-pointer"
            >
              <Clock className="w-3 h-3" />
              <span>टाइमर टेस्ट शुरू करें</span>
            </button>
          </div>
        ),
      },
    ];

    mcqs.forEach((m: any, idx: number) => {
      const isAnswered = selectedAnswers[idx] !== undefined;
      const selectedOption = selectedAnswers[idx];
      const correctIdx =
        typeof m.correct_answer === 'number' ? m.correct_answer : m.correctIndex;
      const optionLen = (m.options || []).reduce((s: number, o: string) => s + String(o).length, 0);

      blocks.push({
        id: `mcq-item-${idx}`,
        weight: Math.max(155, (String(m.question || '').length + optionLen) * 0.72 + 110),
        render: () => (
          <div className="a4-avoid-break border-b border-gray-200 pb-1.5 mb-1.5 last:border-b-0">
            <p className="text-[12.5px] leading-[1.38] font-semibold text-gray-900 mb-1">
              <span className="font-bold mr-1">Q{idx + 1}.</span>
              {cleanMathAndMarkdownText(m.question)}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-x-3 gap-y-1 pl-2">
              {m.options?.map((opt: string, oIdx: number) => {
                const letter = String.fromCharCode(65 + oIdx);
                const isCorrect = correctIdx === oIdx;
                let cls =
                  'border-gray-300 bg-white text-gray-900 hover:bg-gray-100 cursor-pointer';
                if (isAnswered) {
                  if (isCorrect) {
                    cls = 'border-gray-900 bg-gray-100 text-gray-950 font-bold';
                  } else if (selectedOption === oIdx) {
                    cls = 'border-gray-500 bg-white text-gray-600 line-through';
                  } else {
                    cls = 'border-gray-200 bg-white text-gray-500';
                  }
                }

                return (
                  <button
                    key={`mcq-${idx}-o-${oIdx}`}
                    type="button"
                    data-interactive="true"
                    onClick={() => {
                      if (!isAnswered) {
                        setSelectedAnswers((prev) => ({ ...prev, [idx]: oIdx }));
                      }
                    }}
                    className={`w-full text-left px-2 py-1 border text-[12px] leading-[1.35] flex items-start gap-1.5 transition-colors ${cls}`}
                  >
                    <span className="font-bold shrink-0">({letter})</span>
                    <span className="flex-1">{cleanMathAndMarkdownText(opt)}</span>
                    {isAnswered && isCorrect && (
                      <span className="text-[11px] font-bold shrink-0">✓</span>
                    )}
                  </button>
                );
              })}
            </div>

            {isAnswered && (
              <div className="mt-1 ml-2 pl-2 border-l-2 border-gray-800 text-[11.5px] leading-[1.4] text-gray-800">
                <strong className="font-bold text-gray-900">
                  उत्तर ({String.fromCharCode(65 + (correctIdx ?? 0))}):
                </strong>{' '}
                {cleanMathAndMarkdownText(
                  m.explanation || `सही विकल्प (${String.fromCharCode(65 + (correctIdx ?? 0))}) है।`
                )}
              </div>
            )}
          </div>
        ),
      });
    });

    return blocks;
  }, [currentChapter, selectedAnswers, onStartPaidTest]);

  // --- Assemble active blocks & paginate ---
  const allBlocks = useMemo<PaginatedBlock[]>(() => {
    if (scopeMode === 'full' && !isMathSubject) {
      return [
        ...buildIntroBlocks(currentChapter?.intro_hindi || ''),
        ...buildNotesBlocks(currentChapter?.notes_hindi || ''),
        ...buildTipsBlocks(currentChapter?.topper_tips || ''),
        ...buildNonMathQnaBlocks(),
        ...buildMcqBlocks(),
      ];
    }

    if (scopeMode === 'full' && isMathSubject) {
      return [...buildMathQnaBlocks(), ...buildMcqBlocks()];
    }

    if (activeTab === 'intro' && !isMathSubject) {
      return buildIntroBlocks(currentChapter?.intro_hindi || '');
    }
    if (activeTab === 'notes' && !isMathSubject) {
      return buildNotesBlocks(currentChapter?.notes_hindi || '');
    }
    if (activeTab === 'tips' && !isMathSubject) {
      return buildTipsBlocks(currentChapter?.topper_tips || '');
    }
    if (activeTab === 'qna') {
      return isMathSubject ? buildMathQnaBlocks() : buildNonMathQnaBlocks();
    }
    return buildMcqBlocks();
  }, [
    scopeMode,
    activeTab,
    isMathSubject,
    currentChapter,
    buildIntroBlocks,
    buildNotesBlocks,
    buildTipsBlocks,
    buildNonMathQnaBlocks,
    buildMathQnaBlocks,
    buildMcqBlocks,
  ]);

  const pages = useMemo(() => paginateBlocks(allBlocks), [allBlocks]);
  const totalPages = Math.max(1, pages.length);
  const safePageIndex = Math.min(currentPage, totalPages - 1);

  const goToPage = useCallback(
    (nextIdx: number, dir?: 'next' | 'prev') => {
      const clamped = Math.max(0, Math.min(totalPages - 1, nextIdx));
      if (clamped === safePageIndex) return;
      const resolvedDir: 'next' | 'prev' = dir || (clamped > safePageIndex ? 'next' : 'prev');
      if (flipSoundEnabled) {
        playPageFlipSound(resolvedDir);
      }
      setFlipDirection(resolvedDir);
      setFlipAnimKey((k) => k + 1);
      setCurrentPage(clamped);
    },
    [safePageIndex, totalPages, flipSoundEnabled]
  );

  // Keyboard arrow navigation in Flipbook mode
  useEffect(() => {
    if (viewMode !== 'flipbook') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        goToPage(safePageIndex + 1, 'next');
      } else if (e.key === 'ArrowLeft') {
        goToPage(safePageIndex - 1, 'prev');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, safePageIndex, goToPage]);

  // Tap/Click zone handler — skips flipping when text is selected or an interactive control is clicked
  const handleSheetClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (viewMode !== 'flipbook' || totalPages <= 1) return;
    const selection = window.getSelection?.()?.toString().trim();
    if (selection && selection.length > 0) return;

    const target = e.target as HTMLElement | null;
    if (
      target?.closest(
        'button, a, input, textarea, select, label, [role="button"], [data-interactive="true"]'
      )
    ) {
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const xRatio = (e.clientX - rect.left) / rect.width;
    if (xRatio <= 0.16 && safePageIndex > 0) {
      goToPage(safePageIndex - 1, 'prev');
    } else if (xRatio >= 0.84 && safePageIndex < totalPages - 1) {
      goToPage(safePageIndex + 1, 'next');
    }
  };

  // Horizontal touch swipe handler for mobile flipbook navigation
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (viewMode !== 'flipbook' || totalPages <= 1) return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (viewMode !== 'flipbook' || totalPages <= 1 || !touchStartRef.current) return;
    const selection = window.getSelection?.()?.toString().trim();
    if (selection && selection.length > 0) {
      touchStartRef.current = null;
      return;
    }

    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      if (dx < 0 && safePageIndex < totalPages - 1) {
        goToPage(safePageIndex + 1, 'next');
      } else if (dx > 0 && safePageIndex > 0) {
        goToPage(safePageIndex - 1, 'prev');
      }
    }
  };

  const renderA4Sheet = (
    pageBlocks: PaginatedBlock[],
    pageIndex: number,
    options?: { isInteractiveFlip?: boolean; extraClass?: string }
  ) => {
    const isInteractiveFlip = options?.isInteractiveFlip ?? false;
    const animClass =
      isInteractiveFlip && flipDirection === 'next'
        ? 'flip-anim-next'
        : isInteractiveFlip && flipDirection === 'prev'
        ? 'flip-anim-prev'
        : '';

    return (
      <article
        key={isInteractiveFlip ? `active-flip-${flipAnimKey}-${pageIndex}` : `sheet-${pageIndex}`}
        onClick={isInteractiveFlip ? handleSheetClick : undefined}
        onTouchStart={isInteractiveFlip ? handleTouchStart : undefined}
        onTouchEnd={isInteractiveFlip ? handleTouchEnd : undefined}
        className={`a4-sheet w-full bg-white text-[#111827] border border-gray-300 shadow-xs px-4 py-3.5 sm:px-7 sm:py-5 flex flex-col justify-between min-h-[420px] sm:min-h-[540px] ${
          isInteractiveFlip ? `flipbook-sheet ${animClass}` : 'a4-page-break'
        } ${options?.extraClass || ''}`}
      >
        <div>
          {/* Compact Ink-Saving Chapter Masthead */}
          <header className="border-b-2 border-gray-900 pb-1.5 mb-2.5 flex items-baseline justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] font-semibold text-gray-600 uppercase tracking-wider truncate">
                {subjectName} • अध्याय {currentChapter?.chapter_no}
                {scopeMode === 'full' ? ' • संपूर्ण अध्याय नोट्स' : ''}
              </div>
              <h1 className="text-[16px] sm:text-[18px] font-bold text-[#111827] leading-tight mt-0.5">
                {cleanMathAndMarkdownText(currentChapter?.chapter_name_hindi || 'अध्याय नोट्स')}
              </h1>
            </div>
            <span className="text-[10.5px] font-semibold text-gray-600 shrink-0 whitespace-nowrap">
              Page {pageIndex + 1} / {totalPages}
            </span>
          </header>

          {/* Subtle Side Tap Zone Hints on Desktop Flipbook (Screen Only) */}
          <div className="text-[12.5px] leading-[1.45] text-[#111827]">
            {pageBlocks.map((block) => (
              <React.Fragment key={block.id}>{block.render()}</React.Fragment>
            ))}
          </div>
        </div>

        {/* Subtle A4 Sheet Footer */}
        <footer className="mt-4 pt-1.5 border-t border-gray-300 flex items-center justify-between gap-2 text-[10.5px] text-gray-600">
          <span className="truncate">{FOOTER_TEXT}</span>
          <span className="font-semibold text-gray-800 whitespace-nowrap shrink-0">
            Page {pageIndex + 1} / {totalPages}
          </span>
        </footer>
      </article>
    );
  };

  return (
    <div className="w-full max-w-[210mm] mx-auto space-y-2.5">
      {/* Compact Ink-Saving Reader Toolbar (hidden when printing) */}
      <div className="print:hidden bg-white border border-gray-300 px-2.5 py-2 flex flex-wrap items-center justify-between gap-2">
        {/* Left: View Mode Toggle + Scope Toggle */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex border border-gray-300 divide-x divide-gray-300">
            <button
              type="button"
              onClick={() => handleSetViewMode('flipbook')}
              className={`px-2.5 py-1 text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                viewMode === 'flipbook'
                  ? 'bg-gray-900 text-white'
                  : 'bg-white text-gray-800 hover:bg-gray-100'
              }`}
              title="Book Page-Flip View"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Flipbook</span>
            </button>
            <button
              type="button"
              onClick={() => handleSetViewMode('continuous')}
              className={`px-2.5 py-1 text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                viewMode === 'continuous'
                  ? 'bg-gray-900 text-white'
                  : 'bg-white text-gray-800 hover:bg-gray-100'
              }`}
              title="Continuous A4 Pages View"
            >
              <ScrollText className="w-3.5 h-3.5" />
              <span>Continuous A4</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setScopeMode((prev) => (prev === 'tab' ? 'full' : 'tab'))}
            className={`px-2.5 py-1 text-[11px] font-semibold border flex items-center gap-1 cursor-pointer transition-colors ${
              scopeMode === 'full'
                ? 'bg-gray-900 text-white border-gray-900'
                : 'bg-white text-gray-800 border-gray-300 hover:bg-gray-100'
            }`}
            title="Show current section or entire chapter as A4 pages"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{scopeMode === 'full' ? 'पूरा अध्याय ✓' : 'पूरा अध्याय'}</span>
          </button>
        </div>

        {/* Right: Flip Sound + Audio Read-Aloud + Print / Save A4 PDF */}
        <div className="flex flex-wrap items-center gap-1.5">
          {viewMode === 'flipbook' && (
            <button
              type="button"
              onClick={handleToggleFlipSound}
              className={`px-2.5 py-1 text-[11px] font-semibold border flex items-center gap-1 cursor-pointer transition-colors ${
                flipSoundEnabled
                  ? 'bg-white text-gray-900 border-gray-800 hover:bg-gray-100'
                  : 'bg-white text-gray-500 border-gray-300 hover:bg-gray-100'
              }`}
              title={flipSoundEnabled ? 'Mute Page-Flip Sound' : 'Enable Page-Flip Sound'}
            >
              {flipSoundEnabled ? (
                <>
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>पेज साउंड</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5" />
                  <span>म्यूट</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={handleReadAloud}
            className={`px-2.5 py-1 text-[11px] font-semibold border flex items-center gap-1 cursor-pointer transition-colors ${
              isPlayingAudio
                ? 'bg-gray-900 text-white border-gray-900'
                : 'bg-white text-gray-800 border-gray-300 hover:bg-gray-100'
            }`}
            title={isPlayingAudio ? 'Stop Audio' : 'Read Notes Aloud'}
          >
            {isPlayingAudio ? (
              <>
                <VolumeX className="w-3.5 h-3.5" />
                <span>Stop</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5" />
                <span>सुनें</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-2.5 py-1 text-[11px] font-bold border border-gray-900 bg-white text-gray-900 hover:bg-gray-900 hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
            title="Print or Save as A4 PDF"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save A4 PDF</span>
          </button>
        </div>
      </div>

      {/* Math Exercise Selector (clean white ink-saving, hidden on print) */}
      {isMathSubject && activeTab === 'qna' && exercisesList.length > 0 && (
        <div className="print:hidden bg-white border border-gray-300 p-2">
          <div className="flex items-center justify-between mb-1.5 text-[11px] font-semibold text-gray-700">
            <span>NCERT प्रश्नावली चुनें:</span>
            <span>कुल {exercisesList.length} प्रश्नावली</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {exercisesList.map((ex, idx) => {
              const isSelected = idx === selectedExerciseIndex;
              return (
                <button
                  key={ex.exerciseId}
                  type="button"
                  onClick={() => setSelectedExerciseIndex(idx)}
                  className={`px-2.5 py-1 text-[11px] font-semibold border cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-gray-900 text-white border-gray-900'
                      : 'bg-white text-gray-800 border-gray-300 hover:bg-gray-100'
                  }`}
                >
                  {ex.exerciseTitle}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* === FLIPBOOK MODE === */}
      {viewMode === 'flipbook' && (
        <>
          {/* Interactive single active A4 sheet (hidden on print so all pages print cleanly below) */}
          <div className="print:hidden flipbook-stage">
            {pages[safePageIndex]
              ? renderA4Sheet(pages[safePageIndex], safePageIndex, { isInteractiveFlip: true })
              : null}
          </div>

          {/* Flipbook Pagination Controls (hidden on print) */}
          <div className="print:hidden bg-white border border-gray-300 px-3 py-2 flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={safePageIndex === 0}
              onClick={() => goToPage(safePageIndex - 1, 'prev')}
              className={`px-3 py-1.5 border text-xs font-semibold flex items-center gap-1 transition-colors ${
                safePageIndex === 0
                  ? 'border-gray-200 text-gray-400 bg-gray-50 cursor-not-allowed'
                  : 'border-gray-900 text-gray-900 bg-white hover:bg-gray-900 hover:text-white cursor-pointer'
              }`}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>

            <div className="text-center">
              <div className="text-xs font-bold text-gray-900">
                Page {safePageIndex + 1} / {totalPages}
              </div>
              {totalPages > 1 && (
                <div className="text-[10px] text-gray-500">
                  किनारों पर टैप करें या स्वाइप करें
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={safePageIndex >= totalPages - 1}
              onClick={() => goToPage(safePageIndex + 1, 'next')}
              className={`px-3 py-1.5 border text-xs font-semibold flex items-center gap-1 transition-colors ${
                safePageIndex >= totalPages - 1
                  ? 'border-gray-200 text-gray-400 bg-gray-50 cursor-not-allowed'
                  : 'border-gray-900 text-gray-900 bg-white hover:bg-gray-900 hover:text-white cursor-pointer'
              }`}
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Print-only full A4 sheet sequence so Print/Save PDF always exports ALL pages */}
          <div className="hidden print:block">
            {pages.map((pageBlocks, pIdx) => renderA4Sheet(pageBlocks, pIdx))}
          </div>
        </>
      )}

      {/* === CONTINUOUS A4 MODE === */}
      {viewMode === 'continuous' && (
        <div className="space-y-4 print:space-y-0">
          {pages.map((pageBlocks, pIdx) => renderA4Sheet(pageBlocks, pIdx))}
        </div>
      )}
    </div>
  );
};
