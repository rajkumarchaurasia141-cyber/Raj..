import { PaidPdfNote } from '../types';
import {
  englishClass9,
  hindiClass9,
  sanskritClass9,
} from './class9/subjectsLanguages';
import {
  mathClass9,
  scienceClass9,
  socialScienceClass9,
} from './class9/subjectsStem';
import {
  Class9DailyTestSet,
  Class9MCQ,
  Class9Subject,
  Class9SubjectId,
  Class9TestPackItem,
} from './class9/types';

export * from './class9/types';

export interface Class9QuizItem {
  id: string;
  title: string;
  subjectName: string;
  chapterName?: string;
  questionsCount: number;
}

export interface Class9TestItem {
  id: string;
  title: string;
  subjectName: string;
  durationMinutes?: number;
  questionsCount: number;
}

export const class9SubjectList: Class9Subject[] = [
  hindiClass9,
  sanskritClass9,
  mathClass9,
  scienceClass9,
  socialScienceClass9,
  englishClass9,
];

export const class9Subjects: Record<Class9SubjectId, Class9Subject> = {
  hindi: hindiClass9,
  sanskrit: sanskritClass9,
  math: mathClass9,
  science: scienceClass9,
  social_science: socialScienceClass9,
  english: englishClass9,
};

export const CLASS9_SUBJECT_LABELS: Record<Class9SubjectId, string> = {
  hindi: 'हिन्दी',
  sanskrit: 'संस्कृत',
  math: 'गणित',
  science: 'विज्ञान',
  social_science: 'सामाजिक विज्ञान',
  english: 'English',
};

// Collect all Class 9th MCQs per subject
const mcqsBySubject: Record<Class9SubjectId, Class9MCQ[]> = {
  hindi: hindiClass9.chapters.flatMap((c) => c.mcqs),
  sanskrit: sanskritClass9.chapters.flatMap((c) => c.mcqs),
  math: mathClass9.chapters.flatMap((c) => c.mcqs),
  science: scienceClass9.chapters.flatMap((c) => c.mcqs),
  social_science: socialScienceClass9.chapters.flatMap((c) => c.mcqs),
  english: englishClass9.chapters.flatMap((c) => c.mcqs),
};

export const class9AllMcqs: Class9MCQ[] = class9SubjectList.flatMap((sub) =>
  sub.chapters.flatMap((ch) => ch.mcqs)
);

/**
 * Deterministic seeded shuffle so Test 01–30 and Daily Tests stay stable across reloads.
 */
function seededOrder<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = (seed * 9301 + 49297) % 233280;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Dedicated 30 VVI Objectives balanced evenly across all 6 Class 9th subjects (5 each = 30 total).
 * Labeled strictly as Bihar Board Class 9th pattern VVI practice (no fake exam year tags).
 */
export const class9VviObjectives: Class9MCQ[] = [
  ...mcqsBySubject.hindi.slice(0, 5),
  ...mcqsBySubject.sanskrit.slice(0, 5),
  ...mcqsBySubject.math.slice(0, 5),
  ...mcqsBySubject.science.slice(0, 5),
  ...mcqsBySubject.social_science.slice(0, 5),
  ...mcqsBySubject.english.slice(0, 5),
];

/**
 * Structured 30-Test All-Chapter Pack (Test 01 to Test 30).
 * Every test mixes 12 questions (2 from each of the 6 Class 9th subjects) for balanced practice.
 */
export const class9TestPack30: Class9TestPackItem[] = Array.from({ length: 30 }, (_, idx) => {
  const testNo = idx + 1;
  const padded = String(testNo).padStart(2, '0');
  const picked: Class9MCQ[] = [];

  class9SubjectList.forEach((sub, sIdx) => {
    const pool = seededOrder(mcqsBySubject[sub.id], testNo * 13 + sIdx * 7);
    const takeCount = Math.min(2, pool.length);
    for (let k = 0; k < takeCount; k++) {
      picked.push({
        ...pool[k],
        id: `pack-${padded}-${sub.id}-${k}-${pool[k].id}`,
      });
    }
  });

  const mixed = seededOrder(picked, testNo * 31 + 17);

  return {
    testNo,
    id: `c9-pack-test-${padded}`,
    title: `Test ${padded}`,
    subtitle: `मिश्रित अभ्यास सेट • सभी 6 विषय • ${mixed.length} प्रश्न`,
    durationMinutes: 15,
    questions: mixed,
    subjectsCovered: class9SubjectList.map((s) => s.subject_name_hindi),
  };
});

/**
 * Returns a deterministic rotating Daily Test (15 questions) for any YYYY-MM-DD date.
 */
export function getClass9DailyTest(dateKey: string): Class9DailyTestSet {
  const cleanDigits = dateKey.replace(/[^0-9]/g, '');
  const numericSeed = Number(cleanDigits.slice(-8)) || 20261224;

  const picked: Class9MCQ[] = [];
  class9SubjectList.forEach((sub, sIdx) => {
    const pool = seededOrder(mcqsBySubject[sub.id], numericSeed + sIdx * 19);
    const take = sIdx < 3 ? 3 : 2; // 3+3+3+2+2+2 = 15 balanced questions
    for (let i = 0; i < Math.min(take, pool.length); i++) {
      picked.push({
        ...pool[i],
        id: `daily-${dateKey}-${sub.id}-${i}-${pool[i].id}`,
      });
    }
  });

  const shuffled = seededOrder(picked, numericSeed + 97);

  return {
    dateKey,
    title: `Daily Practice Test (${dateKey})`,
    subtitle: `Bihar Board Class 9th Pattern • सभी 6 विषय • ${shuffled.length} प्रश्न`,
    durationMinutes: 15,
    questions: shuffled,
  };
}

export function getLocalTodayDateKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// Backward-compatible summary exports
export const class9Notes: PaidPdfNote[] = [];

export const class9Quizzes: Class9QuizItem[] = class9SubjectList.flatMap((sub) =>
  sub.chapters.map((ch) => ({
    id: `quiz-${ch.id}`,
    title: `${ch.chapter_name_hindi} क्विज़`,
    subjectName: sub.subject_name_hindi,
    chapterName: ch.chapter_name_hindi,
    questionsCount: ch.mcqs.length,
  }))
);

export const class9Tests: Class9TestItem[] = class9TestPack30.map((t) => ({
  id: t.id,
  title: `${t.title} — All-Chapter Practice`,
  subjectName: 'सभी 6 विषय',
  durationMinutes: t.durationMinutes,
  questionsCount: t.questions.length,
}));
