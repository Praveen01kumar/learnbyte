import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What TypeScript knows about a method`,
  level: `beginner`,
  paragraphs: [
    `A method is a function stored in a property and called through a value. The value in front of the dot becomes this inside the function. That is JavaScript. TypeScript adds a declaration for each built-in method: its parameters, their types, which ones are optional, and what comes back.`,
    `These declarations live in files called lib.es5.d.ts, lib.es2015.core.d.ts and so on. They contain interfaces named String, Number, Array and many more, with not a single function body. When you call a method, the checker finds the property on the interface, compares your arguments with the parameters, and gives the whole expression the declared return type.`,
    `A misspelled method is therefore found the same way as any misspelled property. There is nothing special about built-ins.`
  ],
  analogy: `A hotel gives you a card listing the room service dishes, with what you must specify and what arrives. The kitchen is somewhere else. You can order correctly without ever seeing it.`,
  wrongCode: `const station = "Radio Harbour";
console.log(station.toUppercase());`,
  compilerError: `index.ts(2,21): error TS2551: Property 'toUppercase' does not exist on type '"Radio Harbour"'. Did you mean 'toUpperCase'?`,
  code: `const station = "Radio Harbour";

const shouted: string = station.toUpperCase();
const position: number = station.indexOf("Harbour");
const isRadio: boolean = station.startsWith("Radio");

console.log(shouted, position, isRadio);`,
  compilerResult: `No errors.`,
  output: `RADIO HARBOUR 6 true`,
  note: `Ctrl+click (Cmd+click on a Mac) on a method name opens its declaration. Do it once with indexOf and look around in that file.`,
  mistakes: [
    `Guessing a method from another language, such as length() on a string. In JavaScript length is a property, and the compiler tells you that a number is not callable.`,
    `Assuming the declaration files contain the implementation. They only describe it. The code itself is part of the engine.`
  ],
  edgeCases: [
    `Because declarations and engine are separate, they can disagree. A method may be typed and still be missing in an old browser.`
  ],
  subsections: [
    {
      heading: `1.1 Reading a signature from left to right`,
      level: `beginner`,
      paragraphs: [
        `Take slice from the array interface: slice(start?: number, end?: number): T[]. The question marks mean both arguments may be left out. T is the element type of the array you called it on. The result is an array of the same element type, so slicing an array of strings yields strings.`,
        `Four things are worth checking each time: which parameters are required, whether a callback is expected and what it receives, whether undefined is part of the return type, and whether the return type is void. The last one means the call is made for its effect.`
      ],
      analogy: `A bus timetable answers four questions if you know where to look: where from, where to, when, and on which days not. People who skip the footnotes wait on Sundays.`,
      wrongCode: `const songs = ["Low Tide", "Paper Boats", "Signal"];
const firstTwo: string = songs.slice(0, 2);`,
      compilerError: `index.ts(2,7): error TS2322: Type 'string[]' is not assignable to type 'string'.`,
      code: `const songs = ["Low Tide", "Paper Boats", "Signal"];

const firstTwo: string[] = songs.slice(0, 2);
const lastSong: string | undefined = songs.at(-1);
const nothing: void = songs.forEach((song, index) => {
  console.log(index + 1, song);
});

console.log(firstTwo.length, lastSong, nothing);`,
      compilerResult: `No errors.`,
      output: `1 Low Tide
2 Paper Boats
3 Signal
2 Signal undefined`,
      note: `Assigning a void result to a variable is legal and pointless. It is done here only to show that nothing useful comes back.`
    },
    {
      heading: `1.2 The lib setting decides which methods exist`,
      level: `intermediate`,
      paragraphs: [
        `Which declaration files are loaded depends on target and lib in your tsconfig. With lib set to ES2020 the compiler has never heard of the array method at, which arrived in ES2022, even if your Node version supports it. The error message is helpful and names the library you would need.`,
        `Turning lib up does not add anything to the runtime. It is a claim about the environment. If the claim is false, the code compiles and fails with "is not a function".`
      ],
      analogy: `An old phone book does not list the new bakery. The bakery is open anyway. The reverse happens too: the book lists a shop that closed last year.`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["ES2020", "DOM"],
    "strict": true
  }
}`,
      wrongCode: `const jingles = ["morning", "noon", "night"];
console.log(jingles.at(-1));`,
      compilerError: `index.ts(2,21): error TS2550: Property 'at' does not exist on type 'string[]'. Do you need to change your target library? Try changing the 'lib' compiler option to 'es2022' or later.`,
      code: `const jingles = ["morning", "noon", "night"];

function lastOf<T>(items: readonly T[]): T | undefined {
  return items[items.length - 1];
}

console.log(lastOf(jingles));
console.log(lastOf([]));`,
      compilerResult: `No errors.`,
      output: `night
undefined`,
      note: `Set target and lib to what your oldest supported environment really has. Then the compiler becomes your compatibility check.`
    }
  ]
};
