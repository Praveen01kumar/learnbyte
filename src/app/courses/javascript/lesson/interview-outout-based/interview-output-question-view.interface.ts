import { InterviewOutputQuestion } from './interview-output-questions.interface';

export interface InterviewOutputQuestionView extends InterviewOutputQuestion {
  formattedCode: string;
  options: string[];
}
