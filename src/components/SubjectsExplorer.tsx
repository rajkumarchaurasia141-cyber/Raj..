import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { PaywallModal } from './PaywallModal';
import { PaidTestModal } from './PaidTestModal';
import { ChapterContentRenderer } from './ChapterContentRenderer';
import { 
  FileText, 
  CheckCircle2, 
  MessageSquare, 
  ArrowLeft, 
  BookOpen, 
  Award, 
  Sparkles, 
  BookMarked 
} from 'lucide-react';

export function SubjectsExplorer({ subjectId, onBack }: any) {
  const { subjects } = useData();
  const { isPaid, isVIP } = useAuth();
  const [selectedCh, setSelectedCh] = useState(1);
  const [showPaywall, setShowPaywall] = useState(false);
  const [showPaidTest, setShowPaidTest] = useState(false);
  const [activeTab, setActiveTab] = useState<'intro' | 'notes' | 'tips' | 'qna' | 'mcq'>('intro');

  const handleBack = () => {
    if (onBack) onBack();
  };

  const resolveSubject = () => {
    const direct = subjects[subjectId] || 
      subjects[subjectId?.toLowerCase()] || 
      (subjectId?.toLowerCase().includes('sanskrit') ? subjects['sanskrit'] : undefined) ||
      (subjectId?.toLowerCase().includes('econ') || subjectId?.toLowerCase().includes('artha') || subjectId?.includes('अर्थशास्त्र') ? (subjects['economics'] || subjects['arthashastra']) : undefined) ||
      (subjectId?.toLowerCase().includes('geog') || subjectId?.toLowerCase().includes('bhugol') || subjectId?.includes('भूगोल') ? (subjects['geography'] || subjects['bhugol']) : undefined) ||
      (subjectId?.toLowerCase().includes('pol') || subjectId?.toLowerCase().includes('civic') || subjectId?.includes('राजनीति') ? (subjects['political_science'] || subjects['polscience']) : undefined) ||
      (subjectId?.toLowerCase().includes('hist') || subjectId?.includes('इतिहास') ? subjects['history'] : undefined);

    if (direct) return direct;

    const normId = (subjectId || '').toLowerCase();
    if (normId === 'social_science' || normId === 'sst' || normId.includes('सामाजिक')) {
      const sstBranches = [
        { key: 'history', label: 'इतिहास (इतिहास की दुनिया भाग-2)' },
        { key: 'geography', label: 'भूगोल (भारत : संसाधन एवं उपयोग भाग-2)' },
        { key: 'political_science', label: 'राजनीति शास्त्र (लोकतांत्रिक राजनीति भाग-2)' },
        { key: 'economics', label: 'अर्थशास्त्र (हमारी अर्थव्यवस्था भाग-2)' }
      ];
      let seqNo = 1;
      const combinedChapters: any[] = [];
      sstBranches.forEach(({ key, label }) => {
        const sub = subjects[key];
        if (sub && Array.isArray(sub.chapters)) {
          sub.chapters.forEach((ch: any) => {
            combinedChapters.push({
              ...ch,
              id: ch.id || `${key}-ch-${ch.chapter_no}`,
              chapter_no: seqNo++,
              section_name: ch.section_name || sub.subject_name_hindi || label
            });
          });
        }
      });
      return {
        id: 'social_science',
        subject_name: 'Social Science (SST)',
        subject_name_hindi: 'सामाजिक विज्ञान (SST)',
        chapters: combinedChapters
      };
    }

    if (normId === 'english' || normId.includes('अंग्रेजी')) {
      return {
        id: 'english',
        subject_name: 'English',
        subject_name_hindi: 'English',
        chapters: subjects['english']?.chapters || []
      };
    }

    return undefined;
  };

  const subject = resolveSubject();
  if (!subject) return <div className="p-4 text-center text-stone-400">विषय नहीं मिला</div>;

  const normSubId = String(subjectId || subject?.id || '').toLowerCase();
  const isMathSubject =
    normSubId === 'math' ||
    normSubId === 'mathematics' ||
    normSubId === 'maths' ||
    normSubId.includes('गणित');

  const chapters = subject.chapters || [];
  const currentChapter = chapters.find((c: any) => Number(c.chapter_no) === Number(selectedCh)) || chapters[0];

  const handleSelectChapter = (chNo: number | string) => {
    const numericCh = Number(chNo);
    if (!isMathSubject && numericCh > 1 && !isPaid) {
      setShowPaywall(true);
      return;
    }
    setSelectedCh(numericCh);
    setActiveTab(isMathSubject ? 'qna' : 'intro');
  };

  const effectiveTab = isMathSubject && activeTab !== 'mcq' ? 'qna' : activeTab;

  const resolvedSectionTitle =
    currentChapter?.section_name ||
    (subjectId === 'hindi'
      ? selectedCh <= 12
        ? 'हिंदी गोधूलि (गद्य खंड)'
        : selectedCh <= 24
        ? 'हिंदी गोधूलि (काव्य खंड)'
        : 'हिंदी वर्णिका'
      : subject.subject_name_hindi || subject.subject_name);

  return (
    <div className="w-full max-w-[210mm] mx-auto pb-8 print:pb-0 px-2 sm:px-3 print:px-0 pt-2 print:pt-0 selection:bg-gray-200">
      {/* Back Button + Subject Meta Strip (hidden on print) */}
      <div className="print:hidden flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <button
          onClick={handleBack}
          className="text-gray-800 bg-white border border-gray-300 hover:bg-gray-100 px-2.5 py-1 rounded flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-gray-700" />
          <span>विषय सूची पर वापस</span>
        </button>

        <div className="text-[11px] text-gray-600 bg-white border border-gray-300 px-2.5 py-1 rounded">
          बिहार बोर्ड वर्ग 10 • कुल अध्याय: <strong className="text-gray-900">{chapters.length}</strong>
        </div>
      </div>

      {/* Clean White Ink-Saving Subject Header (hidden on print) */}
      <div className="print:hidden bg-white border border-gray-300 px-3.5 py-2.5 mb-2.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
            Vidya Agent Coaching Centre • Class 10th BSEB
          </div>
          <h2 className="text-base sm:text-lg font-bold text-gray-900 leading-tight truncate">
            {resolvedSectionTitle}
          </h2>
        </div>
        {currentChapter && (
          <div className="text-[11px] font-semibold text-gray-700 border border-gray-300 px-2 py-0.5 shrink-0">
            अध्याय {currentChapter.chapter_no}
          </div>
        )}
      </div>

      {/* Chapters Horizontal Scroll (hidden on print) */}
      <div className="print:hidden flex gap-1.5 overflow-x-auto mb-2.5 pb-1 scrollbar-none">
        {chapters.map((ch: any, index: number) => (
          <button
            key={ch.id || `chapter-${ch.chapter_no}-${index}`}
            onClick={() => handleSelectChapter(ch.chapter_no)}
            className={`px-2.5 py-1 rounded whitespace-nowrap font-semibold text-[11px] transition-colors flex items-center gap-1 cursor-pointer shrink-0 border ${
              Number(selectedCh) === Number(ch.chapter_no)
                ? 'bg-gray-900 text-white border-gray-900'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
            }`}
          >
            <span>अध्याय {ch.chapter_no}</span>
            {!isMathSubject && Number(ch.chapter_no) > 1 && !isPaid && (
              <span className="text-[10px]" title="Locked">🔒</span>
            )}
          </button>
        ))}
      </div>

      {currentChapter ? (
        <div className="w-full print:border-0">
          {/* Navigation Tabs (hidden on print) */}
          {isMathSubject ? (
            <div className="print:hidden grid grid-cols-2 border border-gray-300 bg-white mb-2.5 divide-x divide-gray-300">
              <button
                onClick={() => setActiveTab('qna')}
                className={`py-2 px-3 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  effectiveTab === 'qna'
                    ? 'bg-gray-900 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                <BookMarked className="w-3.5 h-3.5 shrink-0" />
                <span>प्रश्नावली हल (NCERT)</span>
              </button>

              <button
                onClick={() => setActiveTab('mcq')}
                className={`py-2 px-3 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  effectiveTab === 'mcq'
                    ? 'bg-gray-900 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>वस्तुनिष्ठ प्रश्न (Objective)</span>
              </button>
            </div>
          ) : (
            <div className="print:hidden flex border border-gray-300 overflow-x-auto scrollbar-none bg-white mb-2.5 divide-x divide-gray-200">
              <button
                onClick={() => setActiveTab('intro')}
                className={`flex-1 px-2.5 py-2 font-semibold text-[11px] sm:text-xs flex items-center justify-center gap-1 whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'intro'
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span>पाठ परिचय</span>
              </button>

              <button
                onClick={() => setActiveTab('notes')}
                className={`flex-1 px-2.5 py-2 font-semibold text-[11px] sm:text-xs flex items-center justify-center gap-1 whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'notes'
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <FileText className="w-3.5 h-3.5 shrink-0" />
                <span>विस्तृत नोट्स</span>
              </button>

              <button
                onClick={() => setActiveTab('tips')}
                className={`flex-1 px-2.5 py-2 font-semibold text-[11px] sm:text-xs flex items-center justify-center gap-1 whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'tips'
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Award className="w-3.5 h-3.5 shrink-0" />
                <span>टॉपर टिप्स</span>
              </button>

              <button
                onClick={() => setActiveTab('qna')}
                className={`flex-1 px-2.5 py-2 font-semibold text-[11px] sm:text-xs flex items-center justify-center gap-1 whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'qna'
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                <span>NCERT प्रश्न</span>
              </button>

              <button
                onClick={() => setActiveTab('mcq')}
                className={`flex-1 px-2.5 py-2 font-semibold text-[11px] sm:text-xs flex items-center justify-center gap-1 whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'mcq'
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>50 MCQs</span>
              </button>
            </div>
          )}

          {/* Render Active Tab inside Crisp A4 Sheet / Flipbook Reader */}
          <ChapterContentRenderer
            activeTab={effectiveTab}
            currentChapter={currentChapter}
            subjectName={resolvedSectionTitle}
            isMathSubject={isMathSubject}
            onStartPaidTest={() => setShowPaidTest(true)}
          />
        </div>
      ) : (
        <div className="p-6 text-center bg-white border border-gray-300 text-gray-600 text-xs">
          यह अध्याय अभी उपलब्ध नहीं है।
        </div>
      )}

      {showPaywall && <PaywallModal onClose={() => setShowPaywall(false)} />}
      {showPaidTest && (
        <PaidTestModal 
          onClose={() => setShowPaidTest(false)} 
          onOpenVip={() => setShowPaywall(true)} 
          isVIP={isVIP}
          testTitle={`${subject.subject_name_hindi} • अध्याय ${currentChapter.chapter_no}: ${currentChapter.chapter_name_hindi}`}
          testSubtitle={`${currentChapter.mcq?.length || 50} प्रश्न • ${Math.max(10, currentChapter.mcq?.length || 50)} मिनट समय • OMR टेस्ट मोड (BSEB फुल सिलेबस)`}
          questions={currentChapter.mcq && currentChapter.mcq.length > 0 ? currentChapter.mcq.map((m: any, idx: number) => ({
            id: m.id || idx + 1,
            subject: subject.subject_name_hindi,
            chapter: currentChapter.chapter_name_hindi,
            question: m.question,
            options: m.options,
            correct_answer: typeof m.correct_answer === 'number' ? m.correct_answer : (typeof m.correctIndex === 'number' ? m.correctIndex : 0),
            explanation: m.explanation || ''
          })) : undefined}
        />
      )}
    </div>
  );
}

