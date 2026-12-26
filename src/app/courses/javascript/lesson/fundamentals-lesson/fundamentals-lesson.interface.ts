export type JavaScriptLessonLevel = 'beginner' | 'intermediate' | 'advanced';

export interface JavaScriptLessonSubsection {
  heading: string;
  paragraphs: string[];
  /** Plain-language, non-code scenario that makes the idea obvious. */
  analogy?: string;
  code?: string;
  output?: string;
  note?: string;
}

export interface JavaScriptLessonSection {
  heading: string;
  paragraphs: string[];
  analogy?: string;
  code?: string;
  diagram?: string;
  output?: string;
  note?: string;
  mistakes?: string[];
  subsections?: JavaScriptLessonSubsection[];
}

export interface JavaScriptReviewQuestion {
  question: string;
  answer: string;
  code?: string;
}

export interface JavaScriptMiniProject {
  title: string;
  description: string[];
  code: string;
  output?: string;
}

export interface JavaScriptFurtherReading {
  label: string;
  url: string;
}

export interface JavaScriptRelatedLesson {
  label: string;
  /** Absolute router path, e.g. /javascript/v1/objects/basics-objects */
  path: string;
}

export interface JavaScriptLesson {
  title: string;
  subtitle: string;
  introduction: string[];
  sections: JavaScriptLessonSection[];
  challenge: string;
  solution: string;
  summary: string[];
  reviewQuestions?: JavaScriptReviewQuestion[];

  /** SEO + extended lesson fields (all optional so older lessons keep working). */
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
  level?: JavaScriptLessonLevel;
  readTime?: number;
  prerequisites?: string[];
  commonMistakes?: string[];
  bestPractices?: string[];
  miniProject?: JavaScriptMiniProject;
  faq?: JavaScriptReviewQuestion[];
  furtherReading?: JavaScriptFurtherReading[];
  related?: JavaScriptRelatedLesson[];
}
