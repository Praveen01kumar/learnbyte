import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is the difference between a decorator and a decorator factory?`,
    answer: `A decorator is called by the runtime with arguments you do not choose. A factory is called by you, with settings, and returns a decorator. In code you recognise the factory by the parentheses after the name.`
  },
  {
    question: `Where do type parameters belong in a factory?`,
    answer: `Those that a setting mentions go on the outer function. Those that only describe the decorated member, such as this and the result, go on the inner one. With all of them outside, the factory works directly behind the @, but a decorator stored in a constant has them fixed as unknown and fits hardly any method.`
  },
  {
    question: `How do you combine several method decorators into one?`,
    answer: `Write a function that takes a list and returns a decorator which passes the method through the list from the last to the first. That matches the order of stacked @ lines. In the legacy system pass the descriptor along and use a returned descriptor if there is one.`
  },
  {
    question: `When is a factory's code executed?`,
    answer: `The outer function runs once for each @ line when the class is defined, and the decorator right afterwards during application. Only the innermost function runs on each call. So checks of settings belong to the two outer layers, and anything about arguments belongs to the inner one.`
  }
];
