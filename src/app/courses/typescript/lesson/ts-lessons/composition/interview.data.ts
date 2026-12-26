import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What does has-a mean, and how do you express it in TypeScript?`,
    answer: `One object holds another as a part and uses it to do some of its work. In code it is a field, usually private and readonly, typed with an interface that lists only the members the whole needs. The part can be created inside or passed to the constructor. Passing it in makes it replaceable.`
  },
  {
    question: `How is spreading objects different from an intersection type?`,
    answer: `Spread is a runtime operation that copies own enumerable properties, with later ones replacing earlier ones. An intersection is a compile-time description that says a value has all members of both types. If the two types disagree on a property, the intersection makes that property impossible to fill, while spread takes the last value.`
  },
  {
    question: `Why does a typed pipe function need overloads?`,
    answer: `Every step's input type depends on the output type of the previous step, so each length needs its own chain of type parameters. A single rest parameter of functions cannot express that link in a simple way. Overloads list the lengths you support, and the implementation works with looser types that callers do not see.`
  },
  {
    question: `Who should dispose of a part that was injected?`,
    answer: `The code that created it. A whole that received a part cannot know whether others use it too, so closing it may break them. If ownership should move to the whole, make that explicit in the name of the method or in the documentation.`
  }
];
