import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Types that flow inward`,
  level: `beginner`,
  paragraphs: [
    `Ordinary inference goes from the inside out. The expression is known, and its type moves up to the variable. With contextual typing the direction is reversed. The place where the expression stands already has an expected type, and that expectation moves down into the expression.`,
    `The most frequent case is a function expression passed as an argument. The compiler knows the parameter type of the function being called. If it is a function type, the parameters of your callback are matched with it by position, and each of them receives the type from there.`,
    `Your names are free, only the order counts. The return value of your callback is then checked against what the caller expects, so context both gives and demands.`
  ],
  analogy: `An actor steps on stage as a stand-in. No one has told him his role, but the crown on the chair, the sword and the kneeling people make it clear enough.`,
  wrongCode: `const temperatures = [18.5, 21, 16];

const report = temperatures.map((degrees) => degrees.toUpperCase());`,
  compilerError: `index.ts(3,54): error TS2339: Property 'toUpperCase' does not exist on type 'number'.`,
  code: `const temperatures = [18.5, 21, 16];

const report = temperatures.map((degrees) => \`\${degrees.toFixed(1)} C\`);
const coldest = temperatures.reduce((low, degrees) => (degrees < low ? degrees : low));

console.log(report);
console.log(coldest);`,
  compilerResult: `No errors. degrees and low are number in every callback, without an annotation.`,
  output: `[ '18.5 C', '21.0 C', '16.0 C' ]
16`,
  note: `The error in the wrong version proves that degrees is typed. With any there would be no complaint at all.`,
  mistakes: [
    `Annotating callback parameters out of caution. A wrong annotation leads to an error in the best case and hides a change of the data in the worst.`,
    `Assuming that the name matters. A callback (index, item) for map gets the item in index.`
  ],
  edgeCases: [
    `Contextual typing exists only for function expressions, arrow functions and object literal methods. A function declaration has no surroundings that expect anything.`
  ],
  subsections: [
    {
      heading: `1.1 Leaving parameters out`,
      level: `beginner`,
      paragraphs: [
        `A callback may use fewer parameters than it is offered. map passes the element, the index and the whole array, and most callbacks take only the first one. That is no sloppiness in the type system. JavaScript ignores surplus arguments, so a function that takes fewer is always safe.`,
        `The other way round is an error. If your callback demands more parameters than it will ever get, one of them would be undefined at run time. The wrong version shows a side effect: with a surplus parameter the function loses its context altogether, and TS7006 is reported for all three names.`
      ],
      analogy: `The waiter offers bread, water and olives with every meal. You may take just the bread. Demanding a fourth thing that is not on his tray does not work.`,
      wrongCode: `function eachMatch(run: (home: string, away: string) => void): void {
  run("Rovers", "Albion");
}

eachMatch((home, away, referee) => console.log(home, away, referee));`,
      compilerError: `index.ts(5,11): error TS2345: Argument of type '(home: any, away: any, referee: any) => void' is not assignable to parameter of type '(home: string, away: string) => void'.
index.ts(5,12): error TS7006: Parameter 'home' implicitly has an 'any' type.
index.ts(5,18): error TS7006: Parameter 'away' implicitly has an 'any' type.
index.ts(5,24): error TS7006: Parameter 'referee' implicitly has an 'any' type.`,
      code: `function eachMatch(run: (home: string, away: string) => void): void {
  run("Rovers", "Albion");
  run("City", "Wanderers");
}

eachMatch((home) => console.log("at home:", home));
eachMatch((_home, away) => console.log("visiting:", away.toUpperCase()));`,
      compilerResult: `No errors.`,
      output: `at home: Rovers
at home: City
visiting: ALBION
visiting: WANDERERS`,
      note: `If you need only the second parameter, give the first a name with an underscore. Position is what counts, so you cannot skip it.`
    },
    {
      heading: `1.2 Event handlers`,
      level: `beginner`,
      paragraphs: [
        `Handlers are the second big area. The method addEventListener knows the name of the event, and from it the type of the event object. In the browser, a click listener gets a MouseEvent and a keydown listener gets a KeyboardEvent, only because of the text in the first argument.`,
        `The example uses EventTarget, which exists in browsers and in Node. The parameter event is typed as Event, with all its properties, without an import or an annotation.`
      ],
      analogy: `If the doorbell rings, you expect a visitor, if the smoke alarm sounds, you expect smoke. The kind of sound tells you what to prepare for before you have seen anything.`,
      wrongCode: `const bell = new EventTarget();

bell.addEventListener("ring", (event) => {
  console.log(event.visitorName);
});`,
      compilerError: `index.ts(4,21): error TS2339: Property 'visitorName' does not exist on type 'Event'.`,
      code: `const bell = new EventTarget();

bell.addEventListener("ring", (event) => {
  console.log(event.type, event.cancelable);
});

bell.dispatchEvent(new Event("ring", { cancelable: true }));`,
      compilerResult: `No errors.`,
      output: `ring true`,
      note: `If you need your own data on an event, define a class that extends Event, or use CustomEvent with a type argument.`
    }
  ]
};
