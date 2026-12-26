import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Methods that may be missing`,
  level: `beginner`,
  paragraphs: [
    `Sometimes a class offers a hook that not everyone fills in: onFinish, validate, log. A question mark after the method name makes it optional. Its type is then the function or undefined, and the compiler demands a check before each call.`,
    `The short way to call it is with ?. in front of the parentheses. If the method is missing, the expression gives undefined and the arguments are not even evaluated.`,
    `In a class, an optional method declaration has no body. You assign a function later, or a subclass or an object literal supplies it. If you always have a sensible default, write a method with an empty body instead. Then nobody has to check anything.`
  ],
  analogy: `Some hotel rooms have a balcony door. Before you open it, you look whether there is one. Rooms with a painted door on the wall would be a poor alternative.`,
  wrongCode: `class KaraokeSong {
  constructor(readonly title: string) {}

  onFinish?(score: number): void;

  end(score: number): void {
    this.onFinish(score);
  }
}`,
  compilerError: `index.ts(7,5): error TS2722: Cannot invoke an object which is possibly 'undefined'.`,
  code: `class KaraokeSong {
  constructor(readonly title: string) {}

  onFinish?(score: number): void;

  end(score: number): string {
    this.onFinish?.(score);
    return \`\${this.title} is over\`;
  }
}

const quiet = new KaraokeSong("Slow River");
const loud = new KaraokeSong("Thunder Road Trip");
loud.onFinish = (score) => console.log(\`\${score} points!\`);

console.log(quiet.end(61));
console.log(loud.end(88));`,
  compilerResult: `No errors.`,
  output: `Slow River is over
88 points!
Thunder Road Trip is over`,
  note: `The parameter score needs no annotation in the assigned arrow function. TypeScript takes its type from the declaration.`,
  mistakes: [
    `Calling an optional method with an exclamation mark, this.onFinish!(score). It compiles and throws for every instance without the hook.`,
    `Offering six optional hooks on one class. An object with handlers, passed to the constructor, shows better what belongs together.`
  ],
  edgeCases: [
    `An optional method declaration emits no code. The assigned function sits on the instance and not on the prototype.`
  ],
  subsections: [
    {
      heading: `2.1 Fields that hold a function`,
      level: `beginner`,
      paragraphs: [
        `You can declare the same thing as a field with a function type: onFinish?: (score: number) => void. Both forms are called the same way. The field form is clearer for callbacks that somebody assigns, the method form for behaviour that belongs to the class.`,
        `There is also a technical difference. Under strictFunctionTypes the compiler compares the parameters of function-typed fields more strictly than those of methods, so the field form catches more mistakes.`
      ],
      analogy: `A socket in the wall is there for whatever you plug in. A built-in lamp is part of the room. Both give light, but only one invites you to change it.`,
      wrongCode: `class IrrigationValve {
  onLeak: (litres: number) => void = () => {};
}

const valve = new IrrigationValve();
valve.onLeak = (message: string) => console.log(message);`,
      compilerError: `index.ts(6,1): error TS2322: Type '(message: string) => void' is not assignable to type '(litres: number) => void'.
  Types of parameters 'message' and 'litres' are incompatible.
    Type 'number' is not assignable to type 'string'.`,
      code: `class IrrigationValve {
  onLeak: (litres: number) => void = () => {};
  private flow = 0;

  measure(litres: number): void {
    if (litres > this.flow * 1.5 && this.flow > 0) {
      this.onLeak(litres);
    }
    this.flow = litres;
  }
}

const valve = new IrrigationValve();
valve.onLeak = (litres) => console.log(\`check the pipe: \${litres} l\`);
valve.measure(10);
valve.measure(11);
valve.measure(40);`,
      compilerResult: `No errors.`,
      output: `check the pipe: 40 l`,
      note: `Starting with an empty function saves you the optional call. The field always holds something that can be called.`
    },
    {
      heading: `2.2 Asking whether an object has a method`,
      level: `intermediate`,
      paragraphs: [
        `With a union of classes, or an interface with an optional method, you need to find out what the object in front of you can do. The in operator narrows a union to the members that have the property. For an optional method, compare it with undefined.`,
        `It is about abilities and not about names. New classes that offer the same method work without a change in the check.`
      ],
      analogy: `You do not ask a taxi driver for the brand of his car. You ask whether he takes cards.`,
      wrongCode: `class PaperMap {
  fold(): string {
    return "folded, more or less";
  }
}
class PhoneMap {
  zoom(level: number): string {
    return \`zoom \${level}\`;
  }
}

function prepare(map: PaperMap | PhoneMap): string {
  return map.zoom(3);
}`,
      compilerError: `index.ts(13,14): error TS2339: Property 'zoom' does not exist on type 'PaperMap | PhoneMap'.
  Property 'zoom' does not exist on type 'PaperMap'.`,
      code: `class PaperMap {
  fold(): string {
    return "folded, more or less";
  }
}
class PhoneMap {
  zoom(level: number): string {
    return \`zoom \${level}\`;
  }
}

function prepare(map: PaperMap | PhoneMap): string {
  if ("zoom" in map) {
    return map.zoom(3);
  }
  return map.fold();
}

console.log(prepare(new PaperMap()));
console.log(prepare(new PhoneMap()));`,
      compilerResult: `No errors.`,
      output: `folded, more or less
zoom 3`,
      note: `The in operator also finds properties on the prototype chain, which is why it works for methods. Object.hasOwn would say false here.`
    }
  ]
};
