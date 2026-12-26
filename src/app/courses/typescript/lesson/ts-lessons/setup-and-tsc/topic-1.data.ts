import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What TypeScript is and what it is not`,
  level: `beginner`,
  paragraphs: [
    `TypeScript is JavaScript with an optional type system added on top, plus a compiler that checks those types and then deletes them. You write files ending in .ts, the compiler called tsc reads them, reports mistakes, and writes ordinary .js files. Browsers and Node.js only ever run the .js output. They have never heard of TypeScript, and that single fact explains most of the behaviour that surprises newcomers.`,
    `Inside tsc the work happens in stages. A scanner turns your text into tokens, a parser builds a syntax tree, a binder records which names are declared where, and the checker walks the tree working out the type of every expression and comparing it with what the surrounding code expects. Last, the emitter prints JavaScript from the same tree, skipping everything that only exists for types and rewriting newer syntax when your target is older. The editor uses the very same checker through a background process called tsserver, so what you see as a red squiggle and what tsc prints in the terminal come from one brain.`,
    `The reason to bother is timing. In plain JavaScript a wrong argument is discovered when that exact line runs, which for a rarely used branch can mean production at three in the morning. With TypeScript the same mistake is reported when you save the file. You pay with a build step, some syntax to learn and the occasional argument with the checker, and for any program that will live longer than a weekend that trade is very good.`
  ],
  analogy: `Think of a print shop that proofreads a leaflet before printing a thousand copies. The proofreader marks the typos and the wrong phone number, then the shop prints clean leaflets without any of the red ink. The customers who read the leaflet never see the proofreader, and the proofreader cannot stop a customer from dialling the wrong number later.`,
  diagram: `weather.ts
   |  scanner  -> tokens
   |  parser   -> syntax tree
   |  binder   -> symbols (what is declared where)
   |  checker  -> types, errors            <- editor squiggles come from here
   |  emitter  -> weather.js               <- types are gone, only JavaScript remains
   v
node weather.js`,
  code: `interface Reading {
  station: string;
  celsius: number;
}

function describe(reading: Reading): string {
  return reading.station + " reports " + reading.celsius + " C";
}

console.log(describe({ station: "Harbour Point", celsius: 14.5 }));`,
  compilerResult: `No errors.`,
  emittedJs: `function describe(reading) {
    return reading.station + " reports " + reading.celsius + " C";
}
console.log(describe({ station: "Harbour Point", celsius: 14.5 }));`,
  output: `Harbour Point reports 14.5 C`,
  wrongCode: `interface Reading {
  station: string;
  celsius: number;
}

function describe(reading: Reading): string {
  return reading.station + " reports " + reading.celsius + " C";
}

console.log(describe({ station: "Harbour Point", celsius: "14.5" }));`,
  compilerError: `index.ts(10,50): error TS2322: Type 'string' is not assignable to type 'number'.`,
  note: `Read the emitted JavaScript once and you will stop thinking of TypeScript as a separate language that runs somewhere. The interface is gone, the annotations are gone, and what is left is the code you could have typed by hand.`,
  mistakes: [
    `Believing that types exist while the program runs. They do not, so you cannot ask "is this value a Reading?" with an interface.`,
    `Treating a clean compile as proof that the program is correct. It proves the types are consistent with each other and nothing more.`,
    `Assuming TypeScript only matters in the editor. The compiler is a real program that you run in a build and in CI.`
  ],
  edgeCases: [
    `tsc emits JavaScript even when it reports errors, unless you ask it not to. Section 3 shows the flag.`,
    `The language service in the editor can lag behind or disagree with tsc if it uses a different TypeScript version than the one in node_modules. Section 6 shows how to check.`,
    `Type checking costs build time only. The emitted JavaScript is not faster or slower because it came from TypeScript.`
  ],
  subsections: [
    {
      heading: `1.1 A superset of JavaScript, checked gradually and structurally`,
      level: `beginner`,
      paragraphs: [
        `Superset means that almost every valid JavaScript program is also a valid TypeScript program, and TypeScript adds syntax on top. You can rename a .js file to .ts and compile it. The word "almost" matters, though. JavaScript lets you create an empty object and glue properties onto it later, and the checker rejects that, because it cannot know what the object will eventually contain. Programs like this still run perfectly well once emitted, they just do not pass the check.`,
        `Two design choices shape how it feels to use. TypeScript is gradual: you can annotate a little or a lot and mix typed and untyped code, with flags such as strict deciding how much silence you tolerate. And it is structural: two types are compatible when their shapes fit, regardless of what they are called or where they were declared. A function that wants an object with a numeric celsius property will happily take any object that has one, including objects carrying extra properties.`
      ],
      analogy: `A rental car counter does not care which company made your driving licence. It cares that the card shows your name, a photo and a valid date. Any licence with those fields is accepted, and extra printing on the back does not matter.`,
      wrongCode: `const probeDraft = {};
probeDraft.id = 4;`,
      compilerError: `index.ts(2,12): error TS2339: Property 'id' does not exist on type '{}'.`,
      code: `interface Probe {
  id: number;
  celsius: number;
}

const roofProbe: Probe = { id: 4, celsius: 25 };

function toFahrenheit(item: { celsius: number }): number {
  return item.celsius * 1.8 + 32;
}

const withExtras = { celsius: 25, label: "roof sensor" };
console.log(toFahrenheit(roofProbe), toFahrenheit(withExtras));`,
      compilerResult: `No errors.`,
      output: `77 77`,
      note: `Passing a fresh object literal with an unknown property directly to a function is checked more strictly ("excess property check"). Passing a variable that holds the same object is not. Both facts follow from structural typing.`
    },
    {
      heading: `1.2 Compile time versus run time: type erasure`,
      level: `beginner`,
      paragraphs: [
        `Everything the checker knows lives in the compiler's memory and dies when the compiler exits. Interfaces, type aliases, annotations, generic arguments, the as keyword and the non-null assertion operator are all erased from the output. This is called type erasure, and it means there are two separate moments in the life of your program. At compile time types exist and values do not. At run time values exist and types do not.`,
        `A useful test is to ask whether a construct produces JavaScript. A class does, because JavaScript has classes, so a class works as both a type and a value and instanceof can use it. An interface does not, so naming it where a value is expected gives you error TS2693. When you need a runtime check against an interface, you write one by hand with typeof, in or a class, and that is a topic for the narrowing lesson later in the course.`
      ],
      analogy: `An architect's drawing of a house is essential while the house is built, and nobody expects to find the drawing inside the finished walls. You can walk through the house, but you cannot ask the house to show you the blueprint.`,
      wrongCode: `interface RuleShape {
  limit: number;
  label: string;
}

const candidate: RuleShape = { limit: 30, label: "Heat warning" };
console.log(candidate instanceof RuleShape);`,
      compilerError: `index.ts(7,34): error TS2693: 'RuleShape' only refers to a type, but is being used as a value here.`,
      code: `type Celsius = number;

interface RuleShape {
  limit: Celsius;
  label: string;
}

class AlertRule implements RuleShape {
  constructor(readonly limit: Celsius, readonly label: string) {}
  isOver(value: Celsius): boolean {
    return value > this.limit;
  }
}

const candidate: RuleShape = new AlertRule(30, "Heat warning");
console.log(candidate instanceof AlertRule, candidate.label);`,
      compilerResult: `No errors.`,
      emittedJs: `class AlertRule {
    limit;
    label;
    constructor(limit, label) {
        this.limit = limit;
        this.label = label;
    }
    isOver(value) {
        return value > this.limit;
    }
}
const candidate = new AlertRule(30, "Heat warning");
console.log(candidate instanceof AlertRule, candidate.label);`,
      output: `true Heat warning`,
      note: `Look at what survived: the class, the constructor and the two fields. The alias, the interface, the implements clause, readonly and every annotation vanished. Enums are another construct that does produce code, which is why they get special treatment later.`
    },
    {
      heading: `1.3 What TypeScript does not do for you`,
      level: `beginner`,
      paragraphs: [
        `It does not validate data at run time. If JSON arrives from a sensor gateway and you tell the compiler it is a reading with a numeric temperature, the compiler believes you. Nothing checks the real bytes. JSON.parse returns a type that switches checking off, so whatever you assign its result to is accepted on trust. Mistakes here show up as silent wrong answers, such as the string "21.5" plus one becoming "21.51".`,
        `It also does not make code faster. The JavaScript that comes out is the JavaScript you wrote minus the types, run by the same engine at the same speed. And it does not change JavaScript's behaviour: division by zero still gives Infinity, floating point still rounds the way it always did. A compiler error is TypeScript's opinion about your code, nothing more.`,
        `A trap that follows from believing your own types: once you have declared celsius as a number, a defensive typeof check for a string looks reasonable to a human but pointless to the checker, which narrows the value down to never inside that branch. The fix is to describe the data as it really arrives.`
      ],
      analogy: `A bouncer reads the guest list at the door, but once someone is inside he does not check who they really are. If the list says Priya and a stranger walks in with Priya's name badge, the party carries on as if nothing happened.`,
      wrongCode: `interface Reading {
  celsius: number;
}

function label(reading: Reading): string {
  if (typeof reading.celsius === "string") {
    return reading.celsius.toUpperCase();
  }
  return "ok";
}`,
      compilerError: `index.ts(7,28): error TS2339: Property 'toUpperCase' does not exist on type 'never'.`,
      code: `interface WireReading {
  celsius: number | string;
}

function readCelsius(wire: WireReading): number {
  return typeof wire.celsius === "string" ? Number(wire.celsius) : wire.celsius;
}

const payload: WireReading = JSON.parse('{"celsius":"21.5"}');
console.log(typeof payload.celsius, readCelsius(payload) + 1);`,
      compilerResult: `No errors.`,
      output: `string 22.5`,
      note: `The honest fix is a type that admits the data might be a string. Real validation of untrusted input needs code that runs, such as a hand-written check or a schema library, and no annotation can replace it.`
    },
    {
      heading: `1.4 What it catches, and tsc versus the language service`,
      level: `beginner`,
      paragraphs: [
        `The checker finds the mistakes that cost the most debugging time: a misspelled property, a missing argument, a string where a number belongs, a value that might be undefined being used as if it were present. In JavaScript every one of those compiles fine and fails later, sometimes quietly. With strict mode on, TypeScript also flags the single biggest source of production crashes, reading a property of undefined.`,
        `You meet the checker in two places. The command line compiler, tsc, checks the whole project and writes files. The language service, tsserver, runs inside your editor and answers questions on every keystroke: what is the type under the cursor, where is this defined, what can I call here, which fix applies to this red line. They share the compiler's code but not their settings automatically. The editor picks a TypeScript version on its own, and if that differs from the one in your project you can see an error in one place and not the other.`
      ],
      analogy: `A spell-checker in a word processor underlines mistakes as you type, and a separate proofreading pass before the document is published produces the official list. Usually the two agree, and when they do not, it is worth asking which dictionary each one is using.`,
      wrongCode: `interface Reading {
  station: string;
  celsius: number;
}

const readings: Reading[] = [
  { station: "Harbour Point", celsius: 31.4 },
  { station: "Quarry Hill", celsius: 27.9 },
];
const hottest = readings.find((item) => item.celsius > 30);
console.log(hottest.station, hottest.celcius);`,
      compilerError: `index.ts(11,13): error TS18048: 'hottest' is possibly 'undefined'.
index.ts(11,30): error TS18048: 'hottest' is possibly 'undefined'.
index.ts(11,38): error TS2551: Property 'celcius' does not exist on type 'Reading'. Did you mean 'celsius'?`,
      code: `interface Reading {
  station: string;
  celsius: number;
}

const readings: Reading[] = [
  { station: "Harbour Point", celsius: 31.4 },
  { station: "Quarry Hill", celsius: 27.9 },
];
const hottest = readings.find((item) => item.celsius > 30);
if (hottest) {
  console.log(hottest.station, hottest.celsius);
} else {
  console.log("no station above 30 C");
}`,
      compilerResult: `No errors.`,
      output: `Harbour Point 31.4`,
      note: `When the editor and the terminal disagree, run the project's own compiler with npx tsc --version and compare it with the version the editor reports in its status bar.`
    }
  ]
};
