import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ScrollText,
  ChevronLeft,
  ChevronRight,
  Printer,
  Volume2,
  VolumeX,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import { Class9Chapter, Class9Subject } from '../../data/class9Data';
import { playPageFlipSound } from '../../utils/pageFlipSound';

interface Class9NotesReaderProps {
  subject: Class9Subject;
  chapter: Class9Chapter;
  onBackToChapters: () => void;
  onOpenChapterQuiz: () => void;
}

type ViewMode = 'flipbook' | 'continuous';

interface PageBlock {
  id: string;
  weight: number;
  render: () => React.ReactNode;
}

const A4_BUDGET = 1750;
const FOOTER_LABEL = 'Vidya Agent Coaching Centre | Motipur (Director: Raj Sir) • Class 9th';

function paginate(blocks: PageBlock[]): PageBlock[][] {
  const pages: PageBlock[][] = [];
  let current: PageBlock[] = [];
  let used = 0;

  for (const b of blocks) {
    if (current.length > 0 && used + b.weight > A4_BUDGET) {
      pages.push(current);
      current = [b];
      used = b.weight;
    } else {
      current.push(b);
      used += b.weight;
    }
  }
  if (current.length > 0) pages.push(current);
  return pages;
}

export function Class9NotesReader({
  subject,
  chapter,
  onBackToChapters,
  onOpenChapterQuiz,
}: Class9NotesReaderProps) {
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    try {
      return localStorage.getItem('vidya_c9_notes_view') === 'continuous' ? 'continuous' : 'flipbook';
    } catch {
      return 'flipbook';
    }
  });
  const [soundOn, setSoundOn] = useState<boolean>(() => {
    try {
      return localStorage.getItem('vidya_page_flip_sound') !== 'off';
    } catch {
      return true;
    }
  });
  const [currentPage, setCurrentPage] = useState(0);
  const [flipDir, setFlipDir] = useState<'next' | 'prev' | null>(null);
  const [flipKey, setFlipKey] = useState(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    setCurrentPage(0);
    setFlipDir(null);
  }, [chapter.id]);

  const setMode = (mode: ViewMode) => {
    setViewMode(mode);
    try {
      localStorage.setItem('vidya_c9_notes_view', mode);
    } catch {}
  };

  const toggleSound = () => {
    setSoundOn((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('vidya_page_flip_sound', next ? 'on' : 'off');
      } catch {}
      if (next) playPageFlipSound('next');
      return next;
    });
  };

  const blocks = useMemo<PageBlock[]>(() => {
    const list: PageBlock[] = [];

    if (chapter.author_or_unit) {
      list.push({
        id: 'meta',
        weight: 65,
        render: () => (
          <div className="text-[11.5px] font-semibold text-gray-700 pb-1.5 mb-2 border-b border-gray-300 flex flex-wrap items-center justify-between gap-2">
            <span>{chapter.author_or_unit}</span>
            {chapter.section && <span>{chapter.section}</span>}
          </div>
        ),
      });
    }

    if (chapter.definitions.length > 0) {
      const weight =
        90 + chapter.definitions.reduce((s, d) => s + d.term.length + d.meaning.length + 35, 0);
      list.push({
        id: 'definitions',
        weight,
        render: () => (
          <section className="a4-avoid-break mb-3">
            <h3 className="text-[12.5px] font-bold uppercase tracking-wide text-gray-900 border-b border-gray-800 pb-0.5 mb-1.5">
              मुख्य परिभाषाएँ (Key Definitions)
            </h3>
            <div className="border border-gray-300 divide-y divide-gray-200">
              {chapter.definitions.map((def, idx) => (
                <div
                  key={`def-${idx}`}
                  className="grid grid-cols-[115px_1fr] sm:grid-cols-[155px_1fr] text-[12.5px] leading-[1.45]"
                >
                  <div className="px-2.5 py-1.5 font-bold text-gray-900 bg-gray-50 border-r border-gray-200">
                    {def.term}
                  </div>
                  <div className="px-2.5 py-1.5 text-gray-900">{def.meaning}</div>
                </div>
              ))}
            </div>
          </section>
        ),
      });
    }

    if (chapter.summary_points.length > 0) {
      const weight =
        90 + chapter.summary_points.reduce((s, p) => s + p.length * 0.9 + 25, 0);
      list.push({
        id: 'summary',
        weight,
        render: () => (
          <section className="a4-avoid-break mb-3">
            <h3 className="text-[12.5px] font-bold uppercase tracking-wide text-gray-900 border-b border-gray-800 pb-0.5 mb-1.5">
              सारांश के मुख्य बिंदु (Summary Points)
            </h3>
            <ul className="space-y-1 pl-4 list-disc text-[12.5px] leading-[1.48] text-gray-900">
              {chapter.summary_points.map((pt, idx) => (
                <li key={`sum-${idx}`}>{pt}</li>
              ))}
            </ul>
          </section>
        ),
      });
    }

    if (chapter.formulas_or_rules.length > 0) {
      const weight =
        90 + chapter.formulas_or_rules.reduce((s, f) => s + f.length * 0.9 + 26, 0);
      list.push({
        id: 'formulas',
        weight,
        render: () => (
          <section className="a4-avoid-break mb-3">
            <h3 className="text-[12.5px] font-bold uppercase tracking-wide text-gray-900 border-b border-gray-800 pb-0.5 mb-1.5">
              महत्वपूर्ण सूत्र / नियम (Formulas &amp; Rules)
            </h3>
            <div className="border border-gray-300 divide-y divide-gray-200 bg-white">
              {chapter.formulas_or_rules.map((rule, idx) => (
                <div
                  key={`rule-${idx}`}
                  className="px-2.5 py-1.5 text-[12.5px] leading-[1.45] text-gray-900"
                >
                  {rule}
                </div>
              ))}
            </div>
          </section>
        ),
      });
    }

    if (chapter.qa.length > 0) {
      list.push({
        id: 'qa-hdr',
        weight: 60,
        render: () => (
          <h3 className="a4-avoid-break text-[12.5px] font-bold uppercase tracking-wide text-gray-900 border-b border-gray-800 pb-0.5 mt-1 mb-1.5">
            महत्वपूर्ण प्रश्न-उत्तर (Q&amp;A)
          </h3>
        ),
      });
      chapter.qa.forEach((item, idx) => {
        list.push({
          id: `qa-${idx}`,
          weight: Math.max(120, (item.question.length + item.answer.length) * 0.9 + 55),
          render: () => (
            <div className="a4-avoid-break border-b border-gray-200 pb-2 mb-2 last:border-b-0">
              <p className="text-[12.5px] font-bold text-gray-900 leading-[1.42]">
                प्र. {item.qNumber}: {item.question}{' '}
                <span className="text-[10.5px] font-normal text-gray-600">[{item.type}]</span>
              </p>
              <p className="mt-1 pl-2.5 border-l-2 border-gray-300 text-[12.5px] leading-[1.48] text-gray-900">
                <strong className="font-bold">उत्तर:</strong> {item.answer}
              </p>
            </div>
          ),
        });
      });
    }

    return list;
  }, [chapter]);

  const pages = useMemo(() => paginate(blocks), [blocks]);
  const totalPages = Math.max(1, pages.length);
  const safePage = Math.min(currentPage, totalPages - 1);

  const goToPage = useCallback(
    (nextIdx: number, dir?: 'next' | 'prev') => {
      const clamped = Math.max(0, Math.min(totalPages - 1, nextIdx));
      if (clamped === safePage) return;
      const resolved: 'next' | 'prev' = dir || (clamped > safePage ? 'next' : 'prev');
      if (soundOn) playPageFlipSound(resolved);
      setFlipDir(resolved);
      setFlipKey((k) => k + 1);
      setCurrentPage(clamped);
    },
    [safePage, totalPages, soundOn]
  );

  useEffect(() => {
    if (viewMode !== 'flipbook') return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (e.key === 'ArrowRight') goToPage(safePage + 1, 'next');
      if (e.key === 'ArrowLeft') goToPage(safePage - 1, 'prev');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [viewMode, safePage, goToPage]);

  const handleSheetClick = (e: React.MouseEvent<HTMLElement>) => {
    if (viewMode !== 'flipbook' || totalPages <= 1) return;
    if (window.getSelection?.()?.toString().trim()) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, input, label, [data-interactive="true"]')) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const xRatio = (e.clientX - rect.left) / rect.width;
    if (xRatio <= 0.16 && safePage > 0) goToPage(safePage - 1, 'prev');
    else if (xRatio >= 0.84 && safePage < totalPages - 1) goToPage(safePage + 1, 'next');
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    if (viewMode !== 'flipbook' || totalPages <= 1) return;
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (viewMode !== 'flipbook' || totalPages <= 1 || !touchStartRef.current) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      if (dx < 0 && safePage < totalPages - 1) goToPage(safePage + 1, 'next');
      else if (dx > 0 && safePage > 0) goToPage(safePage - 1, 'prev');
    }
  };

  const renderSheet = (pageBlocks: PageBlock[], pageIdx: number, interactive = false) => {
    const anim =
      interactive && flipDir === 'next'
        ? 'flip-anim-next'
        : interactive && flipDir === 'prev'
        ? 'flip-anim-prev'
        : '';

    return (
      <article
        key={interactive ? `c9-flip-${flipKey}-${pageIdx}` : `c9-sheet-${pageIdx}`}
        onClick={interactive ? handleSheetClick : undefined}
        onTouchStart={interactive ? handleTouchStart : undefined}
        onTouchEnd={interactive ? handleTouchEnd : undefined}
        className={`a4-sheet w-full bg-white text-[#111827] border border-gray-300 shadow-xs px-4 py-3.5 sm:px-7 sm:py-5 flex flex-col justify-between min-h-[420px] sm:min-h-[540px] ${
          interactive ? `flipbook-sheet ${anim}` : 'a4-page-break'
        }`}
      >
        <div>
          <header className="border-b-2 border-gray-900 pb-1.5 mb-2.5 flex items-baseline justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] font-semibold text-gray-600 uppercase tracking-wider truncate">
                Class 9th • {subject.subject_name_hindi} • अध्याय {chapter.chapter_no}
              </div>
              <h2 className="text-[16px] sm:text-[18px] font-bold text-[#111827] leading-tight mt-0.5">
                {chapter.chapter_name_hindi}
              </h2>
            </div>
            <span className="text-[10.5px] font-semibold text-gray-600 shrink-0 whitespace-nowrap">
              Page {pageIdx + 1} / {totalPages}
            </span>
          </header>

          <div>
            {pageBlocks.map((b) => (
              <React.Fragment key={b.id}>{b.render()}</React.Fragment>
            ))}
          </div>
        </div>

        <footer className="mt-4 pt-1.5 border-t border-gray-300 flex items-center justify-between gap-2 text-[10.5px] text-gray-600">
          <span className="truncate">{FOOTER_LABEL}</span>
          <span className="font-semibold text-gray-800 shrink-0 whitespace-nowrap">
            Page {pageIdx + 1} / {totalPages}
          </span>
        </footer>
      </article>
    );
  };

  return (
    <div className="w-full max-w-[210mm] mx-auto space-y-2.5">
      {/* Top Toolbar (hidden on print) */}
      <div className="print:hidden bg-white border border-gray-300 px-2.5 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onBackToChapters}
            className="px-2.5 py-1 border border-gray-300 bg-white hover:bg-gray-100 text-gray-800 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>अध्याय सूची</span>
          </button>

          <div className="inline-flex border border-gray-300 divide-x divide-gray-300">
            <button
              type="button"
              onClick={() => setMode('flipbook')}
              className={`px-2.5 py-1 text-[11px] font-semibold flex items-center gap-1 cursor-pointer ${
                viewMode === 'flipbook' ? 'bg-gray-900 text-white' : 'bg-white text-gray-800 hover:bg-gray-100'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Flipbook</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('continuous')}
              className={`px-2.5 py-1 text-[11px] font-semibold flex items-center gap-1 cursor-pointer ${
                viewMode === 'continuous' ? 'bg-gray-900 text-white' : 'bg-white text-gray-800 hover:bg-gray-100'
              }`}
            >
              <ScrollText className="w-3.5 h-3.5" />
              <span>Continuous A4</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {viewMode === 'flipbook' && (
            <button
              type="button"
              onClick={toggleSound}
              className="px-2 py-1 border border-gray-300 bg-white hover:bg-gray-100 text-gray-800 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
              title="Toggle Page-Flip Sound"
            >
              {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{soundOn ? 'साउंड' : 'म्यूट'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenChapterQuiz}
            className="px-2.5 py-1 border border-gray-800 bg-white hover:bg-gray-900 hover:text-white text-gray-900 text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Chapter Quiz ({chapter.mcqs.length})</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-2.5 py-1 border border-gray-900 bg-gray-900 hover:bg-black text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save A4 PDF</span>
          </button>
        </div>
      </div>

      {/* Flipbook View */}
      {viewMode === 'flipbook' ? (
        <>
          <div className="print:hidden flipbook-stage">
            {pages[safePage] ? renderSheet(pages[safePage], safePage, true) : null}
          </div>

          <div className="print:hidden bg-white border border-gray-300 px-3 py-2 flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={safePage === 0}
              onClick={() => goToPage(safePage - 1, 'prev')}
              className={`px-3 py-1.5 border text-xs font-semibold flex items-center gap-1 ${
                safePage === 0
                  ? 'border-gray-200 text-gray-400 bg-gray-50 cursor-not-allowed'
                  : 'border-gray-900 text-gray-900 bg-white hover:bg-gray-900 hover:text-white cursor-pointer'
              }`}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>
            <div className="text-center">
              <div className="text-xs font-bold text-gray-900">
                Page {safePage + 1} / {totalPages}
              </div>
              {totalPages > 1 && (
                <div className="text-[10px] text-gray-500">किनारों पर टैप करें या स्वाइप करें</div>
              )}
            </div>
            <button
              type="button"
              disabled={safePage >= totalPages - 1}
              onClick={() => goToPage(safePage + 1, 'next')}
              className={`px-3 py-1.5 border text-xs font-semibold flex items-center gap-1 ${
                safePage >= totalPages - 1
                  ? 'border-gray-200 text-gray-400 bg-gray-50 cursor-not-allowed'
                  : 'border-gray-900 text-gray-900 bg-white hover:bg-gray-900 hover:text-white cursor-pointer'
              }`}
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Print-only all pages */}
          <div className="hidden print:block">{pages.map((p, idx) => renderSheet(p, idx))}</div>
        </>
      ) : (
        <div className="space-y-4 print:space-y-0">
          {pages.map((p, idx) => renderSheet(p, idx))}
        </div>
      )}
    </div>
  );
}
