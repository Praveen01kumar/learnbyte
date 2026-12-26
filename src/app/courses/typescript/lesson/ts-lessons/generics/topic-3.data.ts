import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Where a type parameter can live`,
  level: `intermediate`,
  paragraphs: [
    `Four kinds of declaration accept type parameters: functions, interfaces, type aliases and classes. The syntax is the same in all of them. Brackets come right after the name, and the parameter is visible from there to the end of the declaration.`,
    `What differs is the job. A generic function relates its inputs to its output. A generic interface or alias describes a fixed frame around changing content, like an envelope around a letter. A generic class is such a frame plus the code that manages it.`,
    `In practice they appear together. A type describes the shape, functions take and return it, and the type argument flows through from one to the next. The example passes one Dated type through a function that knows nothing about the content.`
  ],
  analogy: `Shipping containers have one standard size. Cranes, lorries and ships are all built for the container, and none of them is told whether it is carrying bananas or bicycles.`,
  wrongCode: `interface Dated<Content> {
  day: string;
  content: Content;
}

function newest<Content>(notes: Dated<Content>[]): Dated<Content> | undefined {
  return [...notes].sort((a, b) => b.day.localeCompare(a.day))[0];
}

const moods: Dated<number>[] = [{ day: "2026-04-02", content: "great" }];
newest(moods);`,
  compilerError: `index.ts(10,54): error TS2322: Type 'string' is not assignable to type 'number'.`,
  code: `interface Dated<Content> {
  day: string;
  content: Content;
}

type Diary<Content> = readonly Dated<Content>[];

function newest<Content>(notes: Diary<Content>): Dated<Content> | undefined {
  return [...notes].sort((a, b) => b.day.localeCompare(a.day))[0];
}

const moods: Diary<number> = [{ day: "2026-04-02", content: 7 }, { day: "2026-04-05", content: 9 }];
const meals: Diary<string[]> = [{ day: "2026-04-03", content: ["soup", "bread"] }];

console.log((newest(moods)?.content ?? 0) + 1);
console.log(newest(meals)?.content.join(" + "));`,
  compilerResult: `No errors.`,
  output: `10
soup + bread`,
  note: `The function was written once and never mentions number or string[]. It passes the content through, and the types come along for free.`,
  mistakes: [
    `Declaring a type parameter on an interface and never using it in a member. TypeScript compares structures, so an unused parameter makes no difference to what fits.`,
    `Making everything in a file generic at once. Usually one shape and two or three functions carry all the variation.`
  ],
  edgeCases: [
    `Interfaces and aliases take parameters in the same way. An alias can also name a union or a tuple, which an interface cannot.`
  ],
  subsections: [
    {
      heading: `3.1 Who chooses the type`,
      level: `intermediate`,
      paragraphs: [
        `A function type can have its parameter at two different places, and the position matters. type Formatter<T> = (value: T) => string fixes T when you name the type. A Formatter<number> formats numbers and nothing else.`,
        `Put the brackets in front of the parentheses instead, as in type Wrap = <T>(value: T) => T[], and T stays open until the function is called. A single Wrap must then handle whatever the caller passes. The first form is what you want for callbacks and strategies, the second for utilities that work on everything.`
      ],
      analogy: `A key cutter who made you a key for one door gave you the first kind. A locksmith with a full set of tools, who opens whichever door you point at, is the second.`,
      wrongCode: `type Formatter<T> = (value: T) => string;

const asPrice: Formatter<number> = (value) => \`$\${value.toFixed(2)}\`;
asPrice("12.5");`,
      compilerError: `index.ts(4,9): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
      code: `type Formatter<T> = (value: T) => string;
type Wrap = <T>(value: T) => T[];

const asPrice: Formatter<number> = (value) => \`$\${value.toFixed(2)}\`;
const asDuration: Formatter<{ hours: number; minutes: number }> = ({ hours, minutes }) => \`\${hours}h\${minutes}\`;
const wrap: Wrap = (value) => [value];

console.log(asPrice(12.5), asDuration({ hours: 2, minutes: 45 }));
console.log(wrap("single").length, wrap(7)[0] * 2);`,
      compilerResult: `No errors.`,
      output: `$12.50 2h45
1 14`,
      note: `If the person declaring the variable picks the type, the parameter belongs on the alias. If the caller picks it, it belongs on the signature.`
    },
    {
      heading: `3.2 How long a type argument lasts`,
      level: `intermediate`,
      paragraphs: [
        `A function's type argument lives for one call. Call it again and the compiler starts from scratch. An object created from a generic class is different: its argument is settled by the constructor call and stays the same for as long as the object exists.`,
        `This tells you which construct you need. If the type matters only while one function runs, a function is enough. If values go in now and come out later, somebody has to remember the type in between, and that is the job of a class or a typed variable.`
      ],
      analogy: `A taxi asks for your destination on every ride. A train has its destination painted on the front, and everyone who boards on the way goes there.`,
      wrongCode: `class UndoHistory<State> {
  private states: State[] = [];
  save(state: State): void {
    this.states.push(state);
  }
}

const volumeHistory = new UndoHistory<number>();
volumeHistory.save(30);
volumeHistory.save("muted");`,
      compilerError: `index.ts(10,20): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
      code: `class UndoHistory<State> {
  private states: State[] = [];

  save(state: State): void {
    this.states.push(state);
  }

  undo(): State | undefined {
    return this.states.pop();
  }
}

const volumeHistory = new UndoHistory<number>();
volumeHistory.save(30);
volumeHistory.save(45);

console.log(volumeHistory.undo(), volumeHistory.undo(), volumeHistory.undo());`,
      compilerResult: `No errors.`,
      output: `45 30 undefined`,
      note: `The history starts empty, so nothing tells the compiler what State is. That is why <number> is written out here.`
    }
  ]
};
