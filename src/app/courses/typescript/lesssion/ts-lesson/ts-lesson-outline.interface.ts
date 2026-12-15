import { TypeScriptLesson, TypeScriptLessonLevel } from './ts-lesson.interface';

export interface ILessonSubtopicOutline {
  heading: string;
  level: TypeScriptLessonLevel;
}

export interface ILessonTopicOutline {
  heading: string;
  level: TypeScriptLessonLevel;
  /** Prose words in the topic. Used to reserve a skeleton height so unloaded topics do not shift the page (CLS). */
  estimatedWords: number;
  subtopics: ILessonSubtopicOutline[];
}

/**
 * The lesson shell: everything needed for the first render, the table of contents, SEO tags and
 * JSON-LD. Topic bodies, the mini-project, the exercises and the interview questions are separate
 * lazy files (see ts-lessons/<slug>/).
 */
export interface ILessonOutline extends Omit<TypeScriptLesson, 'sections' | 'miniProject' | 'exercises' | 'interviewQuestions'> {
  topics: ILessonTopicOutline[];
  miniProjectTitle: string;
  exerciseCount: number;
  interviewCount: number;
}
