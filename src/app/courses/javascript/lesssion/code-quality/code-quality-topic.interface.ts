export interface CodeQualitySection {
  heading: string;
  paragraphs: string[];
  diagram?: string;
  code?: string;
  note?: string;
}

export interface CodeQualityQuestion {
  question: string;
  answer: string;
  code?: string;
}

export interface CodeQualityTopic {
  title: string;
  subtitle: string;
  introduction: string[];
  sections: CodeQualitySection[];
  remember: string[];
  practice: string;
  solution: string;
  questions: CodeQualityQuestion[];
}

export type CodeQualityTopicId = 'debugging' | 'comments' | 'automated' | 'codingStyle' | 'ninjaCode' | 'polyfills';
