import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `Which declarations can a namespace with values merge with?`,
    answer: `With other namespaces, function declarations, classes and enums. It can also share its name with an interface or a type alias, because those create only a type and there is nothing to merge. It collides with const, let and var.`
  },
  {
    question: `Why must the namespace follow the class or function it merges with?`,
    answer: `The compiled namespace is a wrapper that assigns properties to an existing object. For a class that object does not exist before the class definition has run. The compiler therefore reports TS2434 when the order is reversed. A namespace with nothing but types produces no code and may stand anywhere.`
  },
  {
    question: `Can a merged namespace access private members of the class?`,
    answer: `No. It stands outside the class body, so private and protected members, static or not, are out of reach. The other way round, the class sees only what the namespace exports.`
  },
  {
    question: `How do you add a property to a type that a library keeps in a global namespace?`,
    answer: `Write declare global in a module, reopen the namespace, and redeclare the interface with the additional property. Interfaces merge, so the property appears in the library's type. This changes types only. The code that sets the value remains your responsibility.`
  }
];
