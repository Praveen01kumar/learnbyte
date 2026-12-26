import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `How does this differ between an arrow function and an ordinary function?`,
    answer: `An ordinary function gets this from the call. An arrow function has no this of its own and uses the one of the code around it. That cannot be changed with call, apply or bind. So arrows suit callbacks inside methods, and they do not suit object methods that need the object.`
  },
  {
    question: `Why does () => { total: 5 } return undefined?`,
    answer: `Because braces after the arrow open a function body. total is read as a label and 5 as a statement without effect. Parentheses around the object literal make it an expression that is returned.`
  },
  {
    question: `When does an arrow function need parameter annotations?`,
    answer: `When there is no expected type at its position, for example if you store it in an unannotated variable. As an argument of a typed function, or in a variable with a function type, the parameters are typed from the context.`
  },
  {
    question: `What are the trade-offs of arrow functions as class fields?`,
    answer: `They keep this when passed as callbacks. In exchange each instance gets its own function object, the function is not on the prototype, and a subclass cannot call it through super. For a method that is passed around in one place, wrapping the call in an arrow is lighter.`
  },
  {
    question: `How do you write a generic arrow function in a .tsx file?`,
    answer: `With a trailing comma, <Item,>(value: Item) => value, or with a constraint. Without either, the parser treats the angle bracket as the beginning of a JSX element.`
  }
];
