import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  FileText,
  Layers,
  Target,
} from 'lucide-react';
import {
  Class9Chapter,
  Class9Subject,
  class9SubjectList,
  class9TestPack30,
  class9VviObjectives,
} from '../../data/class9Data';
import { ContactPromoBanner } from '../ContactPromoBanner';
import { Class9NotesReader } from './Class9NotesReader';
import { Class9QuizRunner } from './Class9QuizRunner';
import {
  Class9DailyTestSection,
  Class9TestPack30Section,
  Class9Vvi30Section,
} from './Class9TestHub';

type HubTab = 'subjects' | 'daily' | 'pack30' | 'vvi30';

interface Class9HubProps {
  onSwitchToClass10: () => void;
  showContactBanner?: boolean;
}

export function Class9Hub({ onSwitchToClass10, showContactBanner = true }: Class9HubProps) {
  const [activeTab, setActiveTab] = useState<HubTab>('subjects');
  const [selectedSubject, setSelectedSubject] = useState<Class9Subject | null>(null);
  const [selectedChapter, setSelectedChapter] = useState<Class9Chapter | null>(null);
  const [chapterMode, setChapterMode] = useState<'notes' | 'quiz'>('notes');

  const totalChapters = class9SubjectList.reduce((sum, s) => sum + s.chapters.length, 0);
  const totalMcqs = class9SubjectList.reduce(
    (sum, s) => sum + s.chapters.reduce((cs, c) => cs + c.mcqs.length, 0),
    0
  );

  const handleChangeTab = (tab: HubTab) => {
    setActiveTab(tab);
    if (tab !== 'subjects') {
      setSelectedChapter(null);
      setSelectedSubject(null);
    }
  };

  return (
    <div className="w-full max-w-[210mm] mx-auto px-2 sm:px-3 print:px-0 pt-2 print:pt-0 pb-12 print:pb-0 space-y-3">
      {/* Compact Plain-White Class 9th Header (hidden on print) */}
      <div className="print:hidden bg-white border border-gray-300 px-3.5 py-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="./vidya-logo.png"
            alt="Vidya Agent Coaching Centre"
            className="w-10 h-10 rounded-full object-cover border border-gray-300 shrink-0 bg-white"
          />
          <div className="min-w-0">
            <div className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider truncate">
              Vidya Agent Coaching Centre • Bihar Board Class 9th Pattern
            </div>
            <h2 className="text-base sm:text-lg font-black text-gray-900 leading-tight truncate">
              कक्षा 9वीं अध्ययन हब (All Free)
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={onSwitchToClass10}
          className="px-3 py-1.5 border border-gray-300 bg-white hover:bg-gray-100 text-gray-800 text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0"
        >
          <span>Class 10th</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Navigation Tabs (hidden on print) */}
      <div className="print:hidden grid grid-cols-2 sm:grid-cols-4 border border-gray-300 bg-white divide-x divide-y sm:divide-y-0 divide-gray-200">
        <button
          type="button"
          onClick={() => handleChangeTab('subjects')}
          className={`px-2.5 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            activeTab === 'subjects'
              ? 'bg-gray-900 text-white'
              : 'bg-white text-gray-800 hover:bg-gray-100'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0" />
          <span>Subjects &amp; Notes</span>
        </button>

        <button
          type="button"
          onClick={() => handleChangeTab('daily')}
          className={`px-2.5 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            activeTab === 'daily'
              ? 'bg-gray-900 text-white'
              : 'bg-white text-gray-800 hover:bg-gray-100'
          }`}
        >
          <Calendar className="w-3.5 h-3.5 shrink-0" />
          <span>Daily Test</span>
        </button>

        <button
          type="button"
          onClick={() => handleChangeTab('pack30')}
          className={`px-2.5 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            activeTab === 'pack30'
              ? 'bg-gray-900 text-white'
              : 'bg-white text-gray-800 hover:bg-gray-100'
          }`}
        >
          <Layers className="w-3.5 h-3.5 shrink-0" />
          <span>30-Test Pack</span>
        </button>

        <button
          type="button"
          onClick={() => handleChangeTab('vvi30')}
          className={`px-2.5 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            activeTab === 'vvi30'
              ? 'bg-gray-900 text-white'
              : 'bg-white text-gray-800 hover:bg-gray-100'
          }`}
        >
          <Target className="w-3.5 h-3.5 shrink-0" />
          <span>30 VVI Objectives</span>
        </button>
      </div>

      {/* === TAB 1: SUBJECTS & A-TO-Z CHAPTER-WISE NOTES === */}
      {activeTab === 'subjects' && (
        <>
          {/* Level 1: Subject Cards Grid */}
          {!selectedSubject && (
            <div className="space-y-3">
              <div className="bg-white border border-gray-300 px-3.5 py-2 text-[11.5px] text-gray-700 flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong>6 विषय</strong> • <strong>{totalChapters} अध्याय</strong> •{' '}
                  <strong>{totalMcqs}+ अभ्यास प्रश्न</strong>
                </span>
                <span className="text-gray-500">
                  {class9TestPack30.length} टेस्ट • {class9VviObjectives.length} VVI
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {class9SubjectList.map((sub) => {
                  const subMcqCount = sub.chapters.reduce((s, c) => s + c.mcqs.length, 0);
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => {
                        setSelectedSubject(sub);
                        setSelectedChapter(null);
                      }}
                      className="text-left bg-white border border-gray-300 hover:border-gray-900 p-4 transition-colors cursor-pointer flex flex-col justify-between gap-2"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-gray-900">
                            {sub.subject_name_hindi} ({sub.subject_name})
                          </span>
                          <span className="text-[10.5px] font-semibold border border-gray-300 px-1.5 py-0.5 text-gray-700 shrink-0">
                            {sub.chapters.length} अध्याय
                          </span>
                        </div>
                        <p className="text-[11px] font-semibold text-gray-600">{sub.book_title}</p>
                        <p className="text-[11.5px] text-gray-600 leading-snug">
                          {sub.description}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-gray-200 flex items-center justify-between text-[11px] font-semibold text-gray-800">
                        <span>A4 Notes + {subMcqCount} MCQs</span>
                        <span>खोलें →</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Quick Jump Strip to Test Modes */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleChangeTab('daily')}
                  className="bg-white border border-gray-300 hover:border-gray-900 p-3 text-left cursor-pointer"
                >
                  <div className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Daily Test (Free)</span>
                  </div>
                  <p className="text-[11px] text-gray-600 mt-0.5">
                    तारीख़ अनुसार 15 प्रश्नों का टाइमर अभ्यास।
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => handleChangeTab('pack30')}
                  className="bg-white border border-gray-300 hover:border-gray-900 p-3 text-left cursor-pointer"
                >
                  <div className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    <span>30-Test Pack (Free)</span>
                  </div>
                  <p className="text-[11px] text-gray-600 mt-0.5">
                    Test 01 से Test 30 तक मिश्रित अभ्यास।
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => handleChangeTab('vvi30')}
                  className="bg-white border border-gray-300 hover:border-gray-900 p-3 text-left cursor-pointer"
                >
                  <div className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5" />
                    <span>30 VVI Objectives</span>
                  </div>
                  <p className="text-[11px] text-gray-600 mt-0.5">
                    विषय फ़िल्टर, उत्तर टॉगल व प्रिंट A4।
                  </p>
                </button>
              </div>
            </div>
          )}

          {/* Level 2: A-to-Z Chapter List inside Selected Subject */}
          {selectedSubject && !selectedChapter && (
            <div className="space-y-2.5">
              <div className="bg-white border border-gray-300 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedSubject(null)}
                  className="px-2.5 py-1 border border-gray-300 bg-white hover:bg-gray-100 text-gray-800 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>सभी विषय</span>
                </button>
                <div className="text-right">
                  <h3 className="text-sm font-bold text-gray-900">
                    {selectedSubject.subject_name_hindi} ({selectedSubject.subject_name})
                  </h3>
                  <p className="text-[11px] text-gray-600">{selectedSubject.book_title}</p>
                </div>
              </div>

              <div className="bg-white border border-gray-300 divide-y divide-gray-200">
                {selectedSubject.chapters.map((ch) => (
                  <div
                    key={ch.id}
                    className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10.5px] font-bold border border-gray-300 px-1.5 py-0.5 bg-gray-50 text-gray-800">
                          अध्याय {ch.chapter_no}
                        </span>
                        {ch.section && (
                          <span className="text-[10.5px] font-semibold text-gray-500">
                            {ch.section}
                          </span>
                        )}
                      </div>
                      <h4 className="text-sm font-bold text-gray-900">
                        {ch.chapter_name_hindi}
                      </h4>
                      <p className="text-[11px] text-gray-600">
                        {ch.definitions.length} परिभाषाएँ • {ch.qa.length} प्रश्नोत्तर •{' '}
                        {ch.mcqs.length} MCQs
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedChapter(ch);
                          setChapterMode('notes');
                        }}
                        className="px-3 py-1.5 border border-gray-900 bg-gray-900 hover:bg-black text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>A4 Notes</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedChapter(ch);
                          setChapterMode('quiz');
                        }}
                        className="px-3 py-1.5 border border-gray-400 bg-white hover:bg-gray-100 text-gray-900 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Chapter Quiz ({ch.mcqs.length})</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Level 3: Chapter A4 Notes Reader OR Chapter-Wise Quiz */}
          {selectedSubject && selectedChapter && (
            <div className="space-y-2.5">
              {/* Chapter Sub-Tabs (hidden on print) */}
              <div className="print:hidden grid grid-cols-2 border border-gray-300 bg-white divide-x divide-gray-300">
                <button
                  type="button"
                  onClick={() => setChapterMode('notes')}
                  className={`py-2 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                    chapterMode === 'notes'
                      ? 'bg-gray-900 text-white'
                      : 'bg-white text-gray-800 hover:bg-gray-100'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>A4 Notes &amp; Flipbook</span>
                </button>
                <button
                  type="button"
                  onClick={() => setChapterMode('quiz')}
                  className={`py-2 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                    chapterMode === 'quiz'
                      ? 'bg-gray-900 text-white'
                      : 'bg-white text-gray-800 hover:bg-gray-100'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Chapter-Wise Test ({selectedChapter.mcqs.length} MCQs)</span>
                </button>
              </div>

              {chapterMode === 'notes' ? (
                <Class9NotesReader
                  subject={selectedSubject}
                  chapter={selectedChapter}
                  onBackToChapters={() => setSelectedChapter(null)}
                  onOpenChapterQuiz={() => setChapterMode('quiz')}
                />
              ) : (
                <Class9QuizRunner
                  title={`${selectedSubject.subject_name_hindi} — ${selectedChapter.chapter_name_hindi}`}
                  subtitle={`अध्याय ${selectedChapter.chapter_no} क्विज़ • Bihar Board Class 9th Pattern`}
                  questions={selectedChapter.mcqs}
                  durationMinutes={Math.max(5, selectedChapter.mcqs.length * 2)}
                  mode="practice"
                  onBack={() => setSelectedChapter(null)}
                />
              )}
            </div>
          )}
        </>
      )}

      {/* === TAB 2: DAILY TEST === */}
      {activeTab === 'daily' && <Class9DailyTestSection />}

      {/* === TAB 3: 30-TEST ALL-CHAPTER PACK === */}
      {activeTab === 'pack30' && <Class9TestPack30Section />}

      {/* === TAB 4: 30 VVI OBJECTIVES === */}
      {activeTab === 'vvi30' && <Class9Vvi30Section />}

      {/* Contact ₹99 Paid Notes Banner (kept intact, hidden on print) */}
      {showContactBanner && !selectedChapter && <ContactPromoBanner />}
    </div>
  );
}
