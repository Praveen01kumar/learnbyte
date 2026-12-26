import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `How can a primitive string have methods?`,
    answer: `It has none of its own. On property access JavaScript uses String.prototype and runs the method with the primitive as this. TypeScript does the same in its type lookup: for a value of type string, members are searched on the interface String. Primitives stay unchanged, and every method returns a new value.`
  },
  {
    question: `What is the difference between a method signature and a function property in an interface?`,
    answer: `The caller sees no difference. The checker does: under strictFunctionTypes, parameters of function properties are compared contravariantly, parameters of method signatures bivariantly. A callback that expects a narrower type is therefore only rejected with the property form.`,
    code: `interface Sink {
  write: (value: string | number) => void;
}

const log: Sink = { write: (value) => console.log(typeof value) };
log.write(5);
log.write("five");`
  },
  {
    question: `Why does a method fail when it is passed as a callback?`,
    answer: `The call site no longer has an object in front of the dot, so this is undefined in strict mode. Use an arrow function that calls the method on the object, or bind. TypeScript only detects the problem when the method declares a this parameter.`
  },
  {
    question: `What does the lib option do?`,
    answer: `It chooses which declaration files describe the environment, and with that which built-in methods the compiler accepts. It adds no code and no polyfills. If lib promises more than the runtime offers, the program compiles and fails when the method is called.`
  }
];
