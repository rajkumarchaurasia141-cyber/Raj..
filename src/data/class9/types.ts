export interface Class9MCQ {
  id: string;
  question: string;
  options: string[];
  correct_answer: number; // 0-3
  explanation: string;
  subjectId: Class9SubjectId;
  chapterNo: number;
  chapterName: string;
}

export interface Class9QA {
  qNumber: number;
  type: string;
  question: string;
  answer: string;
}

export interface Class9Definition {
  term: string;
  meaning: string;
}

export type Class9SubjectId =
  | 'hindi'
  | 'sanskrit'
  | 'math'
  | 'science'
  | 'social_science'
  | 'english';

export interface Class9Chapter {
  id: string;
  chapter_no: number;
  section?: string;
  chapter_name: string;
  chapter_name_hindi: string;
  author_or_unit?: string;
  definitions: Class9Definition[];
  summary_points: string[];
  formulas_or_rules: string[];
  qa: Class9QA[];
  mcqs: Class9MCQ[];
}

export interface Class9Subject {
  id: Class9SubjectId;
  subject_name: string;
  subject_name_hindi: string;
  book_title: string;
  description: string;
  chapters: Class9Chapter[];
}

export interface Class9TestPackItem {
  testNo: number;
  id: string;
  title: string;
  subtitle: string;
  durationMinutes: number;
  questions: Class9MCQ[];
  subjectsCovered: string[];
}

export interface Class9DailyTestSet {
  dateKey: string;
  title: string;
  subtitle: string;
  durationMinutes: number;
  questions: Class9MCQ[];
}
