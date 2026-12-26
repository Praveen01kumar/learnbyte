import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `Why does a standard field decorator receive undefined?`,
    answer: `Because decorators run while the class is defined, before any object exists, and a field only gets a value when an object is created. The decorator can return an initializer that runs at that later moment and receives the initial value.`
  },
  {
    question: `How can a decorator validate every assignment to a property?`,
    answer: `In the standard system you mark the member with the accessor keyword and return a set function from the decorator, plus init for the initial value. In the legacy system you define an accessor on the prototype, which only works when useDefineForClassFields is false.`
  },
  {
    question: `What does a legacy property decorator receive, and what happens to its return value?`,
    answer: `The prototype, or the constructor for static properties, and the property name. The return value is ignored. Such decorators either store metadata under class and name or define an accessor on the prototype.`
  },
  {
    question: `Why does a legacy property decorator stop working after raising the target to ES2022?`,
    answer: `With that target useDefineForClassFields becomes true by default. The field is then defined as an own property on each instance and hides the accessor that the decorator put on the prototype. Setting the option to false restores the old behaviour.`
  }
];
