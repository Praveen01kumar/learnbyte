import { Component } from '@angular/core';
import { InterviewOutputQuestionView } from './interview-output-question-view.interface';
import { advancedOutputQuestions } from './interview-output-advanced-questions.data';
import { interviewOutputQuestions } from './interview-output-questions.data';

const allQuestions = [...interviewOutputQuestions, ...advancedOutputQuestions];
const answerPool = [...new Set(allQuestions.map(question => question.answer))];

function formatCode(code: string): string {
  let formatted = '';
  let parenthesisDepth = 0;
  let quote = '';
  let escaped = false;

  for (const character of code) {
    formatted += character;
    if (quote) {
      if (escaped) escaped = false;
      else if (character === '\\') escaped = true;
      else if (character === quote) quote = '';
      continue;
    }

    if (character === '"' || character === "'" || character === '`') quote = character;
    else if (character === '(') parenthesisDepth += 1;
    else if (character === ')') parenthesisDepth -= 1;
    else if (character === ';' && parenthesisDepth === 0) formatted += '\n';
  }

  return formatted.replace(/\n[\t ]+/g, '\n').trim();
}

function createOptions(answer: string, questionIndex: number): string[] {
  const options: string[] = [];

  for (let offset = 0; options.length < 3; offset += 1) {
    const candidateIndex = (questionIndex * 13 + offset * 17) % answerPool.length;
    const candidate = answerPool[candidateIndex];
    if (candidate !== answer && !options.includes(candidate)) options.push(candidate);
  }

  options.splice(questionIndex % 4, 0, answer);
  return options;
}

function createQuestionViews(): InterviewOutputQuestionView[] {
  return allQuestions.map((question, index) => ({
    ...question,
    formattedCode: formatCode(question.code),
    options: createOptions(question.answer, index)
  }));
}

interface Question {
  id: number;
  title: string;
  code: string;
  options: string[];
  answer: number;
  explanation?: string;
}

@Component({
  selector: 'app-interview-outout-based',
  templateUrl: './interview-outout-based.component.html',
  styleUrls: ['./interview-outout-based.component.scss']
})
export class InterviewOutoutBasedComponent {
  readonly questions = createQuestionViews();
}
