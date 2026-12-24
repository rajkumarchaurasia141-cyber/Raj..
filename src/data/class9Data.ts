import { PaidPdfNote, Subject } from '../types';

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

/**
 * Class 9th content store.
 * Keep completely separate from Class 10th curriculum so no 10th items mix in.
 * Future Class 9th subjects, PDFs, quizzes, and tests can be added here directly.
 */
export const class9Subjects: Record<string, Subject> = {};
export const class9Notes: PaidPdfNote[] = [];
export const class9Quizzes: Class9QuizItem[] = [];
export const class9Tests: Class9TestItem[] = [];
