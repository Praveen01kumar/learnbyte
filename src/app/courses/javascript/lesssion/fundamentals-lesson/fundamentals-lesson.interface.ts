export interface JavaScriptLessonSection {
  heading: string;
  paragraphs: string[];
  code?: string;
  diagram?: string;
  output?: string;
  note?: string;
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
}

export interface JavaScriptReviewQuestion {
  question: string;
  answer: string;
  code?: string;
}
