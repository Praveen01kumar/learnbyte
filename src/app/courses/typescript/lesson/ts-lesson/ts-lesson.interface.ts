export type TypeScriptLessonLevel = 'beginner' | 'intermediate' | 'advanced';

/**
 * One block of teaching content. Sections (H2) and subsections (H3) share these fields so the
 * template can render them the same way.
 *
 * Code fields follow the "wrong way / right way" convention of the course:
 * - wrongCode + compilerError : the mistake and the exact message tsc prints for it.
 * - code + compilerResult     : the correct version and what tsc says about it ("no errors").
 * - emittedJs                 : the JavaScript tsc writes, shown only where type erasure matters.
 * - output                    : what node prints when the emitted JavaScript runs.
 */
export interface TypeScriptLessonBlock {
  heading: string;
  paragraphs: string[];
  /** Plain-language, non-code scenario that makes the idea obvious. */
  analogy?: string;
  /** Pseudo-diagram or tsconfig-style text rendered in a preformatted box. */
  diagram?: string;
  /** tsconfig.json used by the snippet, when the lesson depends on it. */
  tsconfig?: string;
  /** Shell commands (npm, tsc, node) for this block. */
  shell?: string;
  wrongCode?: string;
  compilerError?: string;
  code?: string;
  compilerResult?: string;
  emittedJs?: string;
  output?: string;
  note?: string;
}

export interface TypeScriptLessonSubsection extends TypeScriptLessonBlock {
  /** Marks the difficulty of this subtopic inside the lesson. */
  level?: TypeScriptLessonLevel;
}

export interface TypeScriptLessonSection extends TypeScriptLessonBlock {
  level?: TypeScriptLessonLevel;
  mistakes?: string[];
  /** Edge cases and performance notes for the topic. */
  edgeCases?: string[];
  subsections?: TypeScriptLessonSubsection[];
}

export interface TypeScriptReviewQuestion {
  question: string;
  answer: string;
  code?: string;
}

export interface TypeScriptExercise {
  title: string;
  task: string;
  hint?: string;
  solution: string;
  /** What tsc and node should report for the solution. */
  expectedOutput?: string;
}

export interface TypeScriptMiniProject {
  title: string;
  description: string[];
  /** Folder layout, package.json scripts and tsconfig, when the project needs them. */
  setup?: string;
  code: string;
  compilerResult?: string;
  emittedJs?: string;
  output?: string;
}

export interface TypeScriptFurtherReading {
  label: string;
  url: string;
}

export interface TypeScriptLessonLink {
  label: string;
  /** Absolute router path, e.g. /typescript/v1/fundamentals/function-types */
  path: string;
  /** Folder name under ts-lessons/, needed when it differs from the last route segment. */
  lessonId?: string;
}

export interface TypeScriptLesson {
  /** Matches the route segment and the key in the registry. */
  slug: string;
  course: string;
  module: string;
  order: number;
  title: string;
  subtitle: string;
  introduction: string[];
  sections: TypeScriptLessonSection[];
  /** Key takeaways. */
  summary: string[];

  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  level: TypeScriptLessonLevel;
  readTime: number;
  /** ISO date, YYYY-MM-DD. */
  updated: string;
  /** TypeScript and Node versions the snippets were verified with. */
  versions: string;
  prerequisites: string[];
  commonMistakes: string[];
  bestPractices: string[];
  miniProject: TypeScriptMiniProject;
  exercises: TypeScriptExercise[];
  interviewQuestions: TypeScriptReviewQuestion[];
  faq?: TypeScriptReviewQuestion[];
  furtherReading: TypeScriptFurtherReading[];
  related: TypeScriptLessonLink[];
  previous?: TypeScriptLessonLink;
  next?: TypeScriptLessonLink;
}
