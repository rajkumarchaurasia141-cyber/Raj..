import { defaultSubjectsData } from './defaultCurriculum';
import { ENGLISH_CHAPTER_QUESTION_BANKS, ENGLISH_ALL_CHAPTERS_LIST } from './englishCrashCourseQuestions';
import { cleanMathAndMarkdownText } from './mathNcertExercisesData';
import { HINDI_VYAKARAN_MCQS, SANSKRIT_VYAKARAN_MCQS, GrammarMcqEntry } from './pyqGrammarBanks';
import { Chapter } from '../types';

export type PyqSubjectId = 'hindi' | 'english' | 'sanskrit' | 'math' | 'sst';
export type PyqQuestionCategory = 'grammar' | 'book' | 'topic';

export interface PyqSubjectMeta {
  id: PyqSubjectId;
  name: string;
  nameHindi: string;
  shortLabel: string;
  description: string;
  hasGrammarSplit: boolean;
}

export interface PyqObjectiveItem {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  chapterLabel: string;
  category: PyqQuestionCategory;
}

export interface PyqSubjectiveItem {
  id: string;
  marks: 2 | 5;
  question: string;
  modelAnswer: string;
  keyPoints: string[];
  chapterLabel: string;
}

export interface PyqSetMeta {
  id: string; // e.g. "pyq-hindi-01"
  subjectId: PyqSubjectId;
  subjectName: string;
  subjectNameHindi: string;
  setNo: number; // 1..10
  setLabel: string; // "Set 01"
  title: string;
  tag: '2027 Target • 2018–2026 PYQ Pattern';
  sourceType: 'PYQ Pattern Set';
  durationMinutes: number;
  objectiveCount: number;
  subjectiveCount: number;
  hasGrammarSplit: boolean;
  grammarCount: number;
  bookCount: number;
}

export interface PyqSetItem extends PyqSetMeta {
  objectives: PyqObjectiveItem[];
  subjectives: PyqSubjectiveItem[];
}

export const PYQ_TAG_LABEL = '2027 Target • 2018–2026 PYQ Pattern' as const;
export const TOTAL_PYQ_SETS = 50; // 5 Subjects × 10 Sets
export const OBJECTIVES_PER_SET = 50;
export const GRAMMAR_PER_LANG_SET = 25;
export const BOOK_PER_LANG_SET = 25;
export const SUBJECTIVES_SHORT_PER_SET = 5; // 2-mark questions
export const SUBJECTIVES_LONG_PER_SET = 3; // 5-mark questions
export const SUBJECTIVES_TOTAL_PER_SET = SUBJECTIVES_SHORT_PER_SET + SUBJECTIVES_LONG_PER_SET; // 8 (5–10 range)
export const QUIZ_DURATION_MINUTES = 40;

export const PYQ_SUBJECTS: PyqSubjectMeta[] = [
  {
    id: 'hindi',
    name: 'Hindi',
    nameHindi: 'हिन्दी',
    shortLabel: 'हिन्दी',
    description: '25 व्याकरण + 25 गोधूलि/वर्णिका',
    hasGrammarSplit: true,
  },
  {
    id: 'english',
    name: 'English',
    nameHindi: 'English',
    shortLabel: 'English',
    description: '25 Grammar + 25 Panorama Book',
    hasGrammarSplit: true,
  },
  {
    id: 'sanskrit',
    name: 'Sanskrit',
    nameHindi: 'संस्कृत',
    shortLabel: 'संस्कृत',
    description: '25 व्याकरण + 25 पीयूषम् भाग-2',
    hasGrammarSplit: true,
  },
  {
    id: 'math',
    name: 'Mathematics',
    nameHindi: 'गणित',
    shortLabel: 'गणित',
    description: 'अध्याय 1–15 संतुलित अभ्यास',
    hasGrammarSplit: false,
  },
  {
    id: 'sst',
    name: 'Social Science (SST)',
    nameHindi: 'सामाजिक विज्ञान (SST)',
    shortLabel: 'SST',
    description: 'इतिहास, भूगोल, राजनीति व अर्थशास्त्र',
    hasGrammarSplit: false,
  },
];

// Curated Class 10th English 2-mark & 5-mark VVI Subjective bank
const ENGLISH_SUBJECTIVE_BANK: Array<{ marks: 2 | 5; chapter: string; q: string; a: string; points: string[] }> = [
  {
    marks: 2,
    chapter: 'The Pace for Living',
    q: 'How does the author classify himself as a thinker in "The Pace for Living"?',
    a: 'R.C. Hutchinson calls himself a slow thinker. He feels handicapped in the modern fast-moving world because he cannot think rapidly like machines or cinema characters.',
    points: ['Calls himself a slow thinker', 'Feels handicapped in fast modern life', 'Compares pace of modern world to cinema'],
  },
  {
    marks: 2,
    chapter: 'Me and the Ecology Bit',
    q: 'Why did Jim advise Mr. Williams not to burn leaves?',
    a: 'Jim advised Mr. Williams not to burn leaves because burning leaves creates air pollution and wastes organic material that is better used for composting.',
    points: ['Burning causes air pollution', 'Compares with making compost', 'Environmental awareness theme'],
  },
  {
    marks: 2,
    chapter: 'Gillu',
    q: 'How did Mahadevi Varma nurse the injured baby squirrel Gillu?',
    a: 'She cleaned his wounds with penicillin ointment and fed him warm milk using a cotton wick. Within days, Gillu recovered and became very affectionate.',
    points: ['Cleaned wounds with penicillin', 'Fed milk using cotton wick', 'Named him Gillu'],
  },
  {
    marks: 2,
    chapter: 'What is Wrong with Indian Films',
    q: 'According to Satyajit Ray, what should Indian filmmakers focus on instead of copying Hollywood?',
    a: 'Satyajit Ray emphasized creating original stories rooted in Indian life, simplifying technique, and using cinema’s visual language truthfully.',
    points: ['Avoid blind imitation of Hollywood', 'Root stories in Indian reality', 'Strong visual storytelling'],
  },
  {
    marks: 2,
    chapter: 'Acceptance Speech',
    q: 'Who accepted the Nobel Peace Prize on behalf of Aung San Suu Kyi and why?',
    a: 'Her son, Alexander Aris, accepted the Nobel Peace Prize in 1991 because Aung San Suu Kyi was under house arrest in Myanmar for her democratic struggle.',
    points: ['Accepted by son Alexander Aris', 'Year 1991 Nobel Peace Prize', 'Under house arrest in Myanmar'],
  },
  {
    marks: 2,
    chapter: 'The Unity of Indian Culture',
    q: 'What distinction does Humayun Kabir make between culture and civilization?',
    a: 'Civilization refers to material progress and social organization, while culture is the flowering of civilization expressed through art, values, and refinement of life.',
    points: ['Civilization = organization/material base', 'Culture = flowering of inner values', 'India shows unity in diversity'],
  },
  {
    marks: 2,
    chapter: 'Once Upon a Time',
    q: 'What does the bird in the hands of the young people symbolize in Toni Morrison’s speech?',
    a: 'The bird symbolizes language itself. Whether it lives or dies depends on how responsibly people use language—to heal, clarify, or harm.',
    points: ['Bird symbolizes language', 'Responsibility of speakers', 'Language can protect or destroy'],
  },
  {
    marks: 2,
    chapter: 'Little Girls Wiser Than Men',
    q: 'How did Malasha and Akoulya settle their quarrel in Leo Tolstoy’s story?',
    a: 'While the adults kept arguing, the two little girls quickly forgot their anger and happily played together again by sailing paper chips in the muddy stream.',
    points: ['Adults argued bitterly', 'Girls forgave quickly', 'Children showed wiser hearts'],
  },
  {
    marks: 5,
    chapter: 'The Pace for Living',
    q: 'Discuss the main theme of "The Pace for Living" and how fast life affects human happiness.',
    a: 'In "The Pace for Living", R.C. Hutchinson reflects on the excessive speed of modern life. While travel and technology give excitement, extreme speed prevents deep reflection and emotional balance. The elderly corn-merchant symbolizes anxious modern individuals, whereas the author reminds us that slow, thoughtful living brings genuine understanding and mental peace.',
    points: ['Contrast between rapid modern travel and human mind', 'Corn-merchant play anecdote in Dublin', 'Author identifies with slow thinkers', 'Message: balance speed with thoughtful reflection'],
  },
  {
    marks: 5,
    chapter: 'Gillu',
    q: 'Write a short character sketch of Gillu and describe the bond between Gillu and Mahadevi Varma.',
    a: 'Gillu was a tiny, lively, and deeply affectionate baby squirrel rescued by Mahadevi Varma after being attacked by crows. He lived in a flower-basket swing near her window, loved kaju, and stayed close while she wrote. Even during her hospital stay, he refused his favourite food. His devotion and peaceful final moments near the Sonjuhi creeper make the essay deeply touching.',
    points: ['Rescued from crows and nursed lovingly', 'Lived in swing; favourite food kaju', 'Refused food during writer’s illness', 'Emotional ending under Sonjuhi creeper'],
  },
  {
    marks: 5,
    chapter: 'The Unity of Indian Culture',
    q: 'How has India preserved its unity in diversity over centuries, according to Humayun Kabir?',
    a: 'Humayun Kabir explains that India absorbed waves of settlers, languages, religions, and customs into one living cultural stream. Instead of erasing differences, Indian culture harmonized them through tolerance, adaptation, and shared human values. This continuity makes Indian culture resilient and uniquely unified.',
    points: ['Assimilation of diverse groups over history', 'Tolerance and mutual respect as core strength', 'Difference between static tradition and living culture', 'Unity preserved alongside diversity'],
  },
  {
    marks: 5,
    chapter: 'Grammar & Writing',
    q: 'Explain the basic rules of Active to Passive Voice conversion with four clear examples.',
    a: 'To convert Active to Passive Voice: (1) Make the object the new subject. (2) Use the proper tense form of “be” (is/am/are/was/were/been/being). (3) Always use the Past Participle (V3) of the main verb. (4) Place the original subject after “by”. Examples: "She reads a book." → "A book is read by her." | "He wrote a letter." → "A letter was written by him." | "They are playing football." → "Football is being played by them." | "We will help you." → "You will be helped by us."',
    points: ['Object becomes subject', 'Appropriate form of “be”', 'Always use V3 verb form', 'Subject moves after “by”'],
  },
];

function seededShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = (Math.abs(seed) * 9301 + 49297) % 233280;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function extractKeyPoints(answer: string): string[] {
  const cleaned = cleanMathAndMarkdownText(answer || '')
    .replace(/\n+/g, '. ')
    .split(/(?<=[।.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 12);
  if (cleaned.length >= 2) return cleaned.slice(0, 4);
  if (cleaned.length === 1) return [cleaned[0]];
  return ['मुख्य परिभाषा व सटीक बिंदु लिखें।'];
}

function mapGrammarEntries(entries: GrammarMcqEntry[], prefix: string): PyqObjectiveItem[] {
  return entries.map((g, idx) => ({
    id: `${prefix}-gram-${idx}`,
    question: g.question,
    options: g.options,
    correctAnswer: g.correctAnswer,
    explanation: g.explanation,
    chapterLabel: g.topic,
    category: 'grammar',
  }));
}

function extractFromChapters(
  chapters: Chapter[],
  subjectId: PyqSubjectId,
  category: PyqQuestionCategory,
  prefixLabel?: string
): {
  mcqs: PyqObjectiveItem[];
  subjectives: PyqSubjectiveItem[];
} {
  const mcqs: PyqObjectiveItem[] = [];
  const subjectives: PyqSubjectiveItem[] = [];

  chapters.forEach((ch) => {
    const rawLabel = ch.chapter_name_hindi || ch.chapter_name || `अध्याय ${ch.chapter_no}`;
    const chLabel = prefixLabel ? `${prefixLabel}: ${rawLabel}` : rawLabel;

    if (Array.isArray(ch.mcq)) {
      ch.mcq.forEach((raw: any, i: number) => {
        if (!raw || !raw.question || !Array.isArray(raw.options) || raw.options.length < 2) return;
        const ansIdx =
          typeof raw.correct_answer === 'number'
            ? raw.correct_answer
            : typeof raw.correctIndex === 'number'
            ? raw.correctIndex
            : typeof raw.correctAnswer === 'number'
            ? raw.correctAnswer
            : 0;
        const safeAns = Math.max(0, Math.min(raw.options.length - 1, ansIdx));
        const qText = cleanMathAndMarkdownText(raw.question);
        const opts = raw.options.map((o: string) => cleanMathAndMarkdownText(o));
        const expText = raw.explanation
          ? cleanMathAndMarkdownText(raw.explanation)
          : `सही विकल्प (${String.fromCharCode(65 + safeAns)}) ${opts[safeAns]} है।`;

        mcqs.push({
          id: `${subjectId}-${prefixLabel || 'ch'}-${ch.chapter_no}-m${i}`,
          question: qText,
          options: opts,
          correctAnswer: safeAns,
          explanation: expText,
          chapterLabel: chLabel,
          category,
        });
      });
    }

    if (Array.isArray(ch.subjective_qa)) {
      ch.subjective_qa.forEach((qa: any, i: number) => {
        if (!qa || !qa.question || !qa.answer) return;
        const qText = cleanMathAndMarkdownText(qa.question);
        const aText = cleanMathAndMarkdownText(qa.answer);
        const typeStr = String(qa.type || '');
        const isLong = typeStr.includes('दीर्घ') || aText.length > 260;

        subjectives.push({
          id: `${subjectId}-${prefixLabel || 'ch'}-${ch.chapter_no}-s${i}`,
          marks: isLong ? 5 : 2,
          question: qText,
          modelAnswer: aText,
          keyPoints: extractKeyPoints(aText),
          chapterLabel: chLabel,
        });
      });
    }
  });

  return { mcqs, subjectives };
}

interface SubjectPool {
  grammarMcqs: PyqObjectiveItem[];
  bookMcqs: PyqObjectiveItem[];
  topicMcqs: PyqObjectiveItem[];
  subjectives: PyqSubjectiveItem[];
}

const poolCache = new Map<PyqSubjectId, SubjectPool>();

function getSourcePoolForSubject(subjectId: PyqSubjectId): SubjectPool {
  const cached = poolCache.get(subjectId);
  if (cached) return cached;

  let result: SubjectPool;

  switch (subjectId) {
    case 'hindi': {
      const book = extractFromChapters(defaultSubjectsData.hindi?.chapters || [], 'hindi', 'book');
      result = {
        grammarMcqs: mapGrammarEntries(HINDI_VYAKARAN_MCQS, 'hindi'),
        bookMcqs: book.mcqs,
        topicMcqs: [],
        subjectives: book.subjectives,
      };
      break;
    }
    case 'sanskrit': {
      const book = extractFromChapters(defaultSubjectsData.sanskrit?.chapters || [], 'sanskrit', 'book');
      result = {
        grammarMcqs: mapGrammarEntries(SANSKRIT_VYAKARAN_MCQS, 'sanskrit'),
        bookMcqs: book.mcqs,
        topicMcqs: [],
        subjectives: book.subjectives,
      };
      break;
    }
    case 'english': {
      const grammarMcqs: PyqObjectiveItem[] = [];
      const bookMcqs: PyqObjectiveItem[] = [];

      Object.entries(ENGLISH_CHAPTER_QUESTION_BANKS).forEach(([chKey, list]) => {
        const chNum = Number(chKey);
        const meta = ENGLISH_ALL_CHAPTERS_LIST.find((m) => m.no === chNum);
        const isGrammar = meta?.category === 'grammar';
        const chLabel = meta ? meta.name : `Chapter ${chNum}`;

        list.forEach((raw, idx) => {
          const item: PyqObjectiveItem = {
            id: `english-ch${chNum}-m${idx}`,
            question: raw.question,
            options: raw.options,
            correctAnswer: typeof raw.correctAnswer === 'number' ? raw.correctAnswer : 0,
            explanation:
              raw.explanation ||
              `Correct option is (${String.fromCharCode(65 + (raw.correctAnswer || 0))}).`,
            chapterLabel: chLabel,
            category: isGrammar ? 'grammar' : 'book',
          };
          if (isGrammar) {
            grammarMcqs.push(item);
          } else {
            bookMcqs.push(item);
          }
        });
      });

      const subjectives: PyqSubjectiveItem[] = ENGLISH_SUBJECTIVE_BANK.map((s, idx) => ({
        id: `english-s${idx}`,
        marks: s.marks,
        question: s.q,
        modelAnswer: s.a,
        keyPoints: s.points,
        chapterLabel: s.chapter,
      }));

      result = { grammarMcqs, bookMcqs, topicMcqs: [], subjectives };
      break;
    }
    case 'math': {
      const mathPool = extractFromChapters(defaultSubjectsData.math?.chapters || [], 'math', 'topic');
      result = {
        grammarMcqs: [],
        bookMcqs: [],
        topicMcqs: mathPool.mcqs,
        subjectives: mathPool.subjectives,
      };
      break;
    }
    case 'sst': {
      const hist = extractFromChapters(defaultSubjectsData.history?.chapters || [], 'sst', 'topic', 'इतिहास');
      const geo = extractFromChapters(defaultSubjectsData.geography?.chapters || [], 'sst', 'topic', 'भूगोल');
      const civ = extractFromChapters(defaultSubjectsData.political_science?.chapters || [], 'sst', 'topic', 'राजनीति');
      const eco = extractFromChapters(defaultSubjectsData.economics?.chapters || [], 'sst', 'topic', 'अर्थशास्त्र');

      result = {
        grammarMcqs: [],
        bookMcqs: [],
        topicMcqs: [...hist.mcqs, ...geo.mcqs, ...civ.mcqs, ...eco.mcqs],
        subjectives: [...hist.subjectives, ...geo.subjectives, ...civ.subjectives, ...eco.subjectives],
      };
      break;
    }
  }

  poolCache.set(subjectId, result);
  return result;
}

/**
 * Lightweight 50-Set index (5 Subjects × 10 Sets = 50 Sets total).
 */
export const CLASS10_PYQ_SET_INDEX: PyqSetMeta[] = PYQ_SUBJECTS.flatMap((subject) =>
  Array.from({ length: 10 }, (_, idx) => {
    const setNo = idx + 1;
    const padded = String(setNo).padStart(2, '0');
    return {
      id: `pyq-${subject.id}-${padded}`,
      subjectId: subject.id,
      subjectName: subject.name,
      subjectNameHindi: subject.nameHindi,
      setNo,
      setLabel: `Set ${padded}`,
      title: `${subject.nameHindi} — Set ${padded}`,
      tag: PYQ_TAG_LABEL,
      sourceType: 'PYQ Pattern Set' as const,
      durationMinutes: QUIZ_DURATION_MINUTES,
      objectiveCount: OBJECTIVES_PER_SET,
      subjectiveCount: SUBJECTIVES_TOTAL_PER_SET,
      hasGrammarSplit: subject.hasGrammarSplit,
      grammarCount: subject.hasGrammarSplit ? GRAMMAR_PER_LANG_SET : 0,
      bookCount: subject.hasGrammarSplit ? BOOK_PER_LANG_SET : 0,
    };
  })
);

const builtSetCache = new Map<string, PyqSetItem>();

/**
 * Returns a deterministic Bihar Board pattern set:
 * - 50 Objective MCQs per set:
 *   * Hindi, Sanskrit, English: EXACTLY 25 Grammar + 25 Book mixed cleanly inside the set
 *   * Mathematics & SST: 50 balanced chapter/topic MCQs
 * - 8 Subjective VVI questions (5 × 2-Mark + 3 × 5-Mark)
 */
export function getPyqSet(subjectId: PyqSubjectId, setNo: number): PyqSetItem {
  const safeSetNo = Math.max(1, Math.min(10, setNo));
  const padded = String(safeSetNo).padStart(2, '0');
  const cacheKey = `pyq-${subjectId}-${padded}`;
  const cached = builtSetCache.get(cacheKey);
  if (cached) return cached;

  const sIdx = Math.max(
    0,
    PYQ_SUBJECTS.findIndex((s) => s.id === subjectId)
  );
  const subject = PYQ_SUBJECTS[sIdx];
  const pool = getSourcePoolForSubject(subject.id);
  const baseSeed = (sIdx + 1) * 1009 + safeSetNo * 37;

  let selectedMcqs: PyqObjectiveItem[] = [];

  if (subject.hasGrammarSplit) {
    // 25 Grammar + 25 Book mixed cleanly
    const shuffledGram = seededShuffle(pool.grammarMcqs, baseSeed + 11);
    const shuffledBook = seededShuffle(pool.bookMcqs, baseSeed + 29);

    const gram25: PyqObjectiveItem[] = [];
    for (let i = 0; i < GRAMMAR_PER_LANG_SET; i++) {
      const src = shuffledGram[i % Math.max(1, shuffledGram.length)];
      if (src) gram25.push({ ...src, category: 'grammar' });
    }

    const book25: PyqObjectiveItem[] = [];
    for (let i = 0; i < BOOK_PER_LANG_SET; i++) {
      const src = shuffledBook[i % Math.max(1, shuffledBook.length)];
      if (src) book25.push({ ...src, category: 'book' });
    }

    // Mix Grammar and Book smoothly inside the set
    selectedMcqs = seededShuffle([...gram25, ...book25], baseSeed + 71).map((item, i) => ({
      ...item,
      id: `${cacheKey}-q${i + 1}`,
    }));
  } else if (subject.id === 'sst') {
    // Balanced SST: draw evenly from History, Geography, Civics, Economics
    const byBranch: Record<string, PyqObjectiveItem[]> = {
      इतिहास: [],
      भूगोल: [],
      राजनीति: [],
      अर्थशास्त्र: [],
    };
    pool.topicMcqs.forEach((m) => {
      const key = Object.keys(byBranch).find((k) => m.chapterLabel.startsWith(k)) || 'इतिहास';
      byBranch[key].push(m);
    });
    const picked: PyqObjectiveItem[] = [];
    const quotas: Array<[string, number]> = [
      ['इतिहास', 13],
      ['भूगोल', 13],
      ['राजनीति', 12],
      ['अर्थशास्त्र', 12],
    ];
    quotas.forEach(([branch, count], bIdx) => {
      const shuffled = seededShuffle(byBranch[branch], baseSeed + bIdx * 19);
      for (let i = 0; i < count; i++) {
        const src = shuffled[i % Math.max(1, shuffled.length)];
        if (src) picked.push({ ...src, category: 'topic' });
      }
    });
    selectedMcqs = seededShuffle(picked, baseSeed + 83)
      .slice(0, OBJECTIVES_PER_SET)
      .map((item, i) => ({
        ...item,
        id: `${cacheKey}-q${i + 1}`,
      }));
  } else {
    // Mathematics: 50 chapter-balanced MCQs
    const shuffled = seededShuffle(pool.topicMcqs, baseSeed);
    for (let i = 0; i < OBJECTIVES_PER_SET; i++) {
      const src = shuffled[i % Math.max(1, shuffled.length)];
      if (src) {
        selectedMcqs.push({
          ...src,
          category: 'topic',
          id: `${cacheKey}-q${i + 1}`,
        });
      }
    }
  }

  // Pick 5 two-mark + 3 five-mark Subjective questions (= 8 total per set)
  const shortPool = pool.subjectives.filter((s) => s.marks === 2);
  const longPool = pool.subjectives.filter((s) => s.marks === 5);
  const safeShortPool = shortPool.length > 0 ? shortPool : pool.subjectives;
  const safeLongPool = longPool.length > 0 ? longPool : pool.subjectives;

  const shuffledShort = seededShuffle(safeShortPool, baseSeed + 17);
  const pickedShort: PyqSubjectiveItem[] = [];
  for (let i = 0; i < SUBJECTIVES_SHORT_PER_SET; i++) {
    const src = shuffledShort[i % Math.max(1, shuffledShort.length)];
    if (src) {
      pickedShort.push({
        ...src,
        marks: 2,
        id: `${cacheKey}-s2-${i + 1}`,
      });
    }
  }

  const shuffledLong = seededShuffle(safeLongPool, baseSeed + 53);
  const pickedLong: PyqSubjectiveItem[] = [];
  for (let i = 0; i < SUBJECTIVES_LONG_PER_SET; i++) {
    const src = shuffledLong[i % Math.max(1, shuffledLong.length)];
    if (src) {
      pickedLong.push({
        ...src,
        marks: 5,
        id: `${cacheKey}-s5-${i + 1}`,
      });
    }
  }

  const built: PyqSetItem = {
    id: cacheKey,
    subjectId: subject.id,
    subjectName: subject.name,
    subjectNameHindi: subject.nameHindi,
    setNo: safeSetNo,
    setLabel: `Set ${padded}`,
    title: `${subject.nameHindi} — Set ${padded}`,
    tag: PYQ_TAG_LABEL,
    sourceType: 'PYQ Pattern Set',
    durationMinutes: QUIZ_DURATION_MINUTES,
    objectiveCount: selectedMcqs.length,
    subjectiveCount: pickedShort.length + pickedLong.length,
    hasGrammarSplit: subject.hasGrammarSplit,
    grammarCount: subject.hasGrammarSplit ? GRAMMAR_PER_LANG_SET : 0,
    bookCount: subject.hasGrammarSplit ? BOOK_PER_LANG_SET : 0,
    objectives: selectedMcqs,
    subjectives: [...pickedShort, ...pickedLong],
  };

  builtSetCache.set(cacheKey, built);
  return built;
}

export function getPyqSetMetaBySubject(subjectId: PyqSubjectId): PyqSetMeta[] {
  return CLASS10_PYQ_SET_INDEX.filter((s) => s.subjectId === subjectId);
}
