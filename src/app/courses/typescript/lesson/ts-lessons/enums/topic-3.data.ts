import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. What an enum becomes in JavaScript`,
  level: `intermediate`,
  paragraphs: [
    `Annotations and interfaces are erased, but an enum turns into code. The compiler writes a variable and an immediately invoked function that fills an object with your members. The object is created once, when the module loads.`,
    `For a numeric member the assignment looks odd at first: Belt[Belt["White"] = 0] = "White". Read it from the inside. Belt["White"] = 0 stores the number and evaluates to 0, and then Belt[0] = "White" stores the name under the number. The object works in both directions. String members get only the plain direction.`,
    `Because it is a normal object, everything JavaScript can do with objects works on it. You can pass it around, list its values and look things up by a name that arrives at runtime. An interface or a union type cannot offer that.`
  ],
  analogy: `Subtitles vanish when the film is dubbed. A prop on the set stays in every frame, whatever language the audience hears. Enums are props.`,
  diagram: `enum Belt { White, Brown }

Belt object at runtime
+---------+---------+
| key     | value   |
+---------+---------+
| "White" | 0       |
| "Brown" | 1       |
| "0"     | "White" |
| "1"     | "Brown" |
+---------+---------+`,
  code: `enum Belt {
  White,
  Brown,
}

enum Court {
  Clay = "clay",
  Grass = "grass",
}

console.log(Belt);
console.log(Court);`,
  compilerResult: `No errors.`,
  emittedJs: `var Belt;
(function (Belt) {
    Belt[Belt["White"] = 0] = "White";
    Belt[Belt["Brown"] = 1] = "Brown";
})(Belt || (Belt = {}));
var Court;
(function (Court) {
    Court["Clay"] = "clay";
    Court["Grass"] = "grass";
})(Court || (Court = {}));
console.log(Belt);
console.log(Court);`,
  output: `{ '0': 'White', '1': 'Brown', White: 0, Brown: 1 }
{ Clay: 'clay', Grass: 'grass' }`,
  note: `Compare the two functions in the emitted code. Only the numeric enum writes every entry twice.`,
  mistakes: [
    `Assuming enums are free. Each one adds an object and a function call to the bundle. Small, but not zero, and some bundlers cannot remove an unused one.`,
    `Declaring an enum in a .d.ts file for JavaScript that has no such object. The compiler believes you, and the program fails when it reads the member.`
  ],
  edgeCases: [
    `The emitted variable is declared with var. The object is only filled when execution reaches that line, so using an enum above its declaration gives you an error (TS2450) or, inside a function called too early, a crash.`
  ],
  subsections: [
    {
      heading: `3.1 Listing the members`,
      level: `intermediate`,
      paragraphs: [
        `Object.values on a string enum gives you the values in declaration order, already typed as an array of the enum. That is perfect for filling a dropdown or a help text.`,
        `On a numeric enum the same call returns names and numbers mixed together, since the reverse entries are ordinary properties too. The type is honest about it: you get (string | Tempo)[]. Filter by typeof when you want only one half.`
      ],
      analogy: `Reading out a phone book gives you names. Reading out a phone book that is also printed backwards at the end gives you every entry twice, and you have to decide which half you wanted.`,
      wrongCode: `enum Tempo {
  Slow,
  Medium,
  Fast,
}

const tempos: Tempo[] = Object.values(Tempo);`,
      compilerError: `index.ts(7,7): error TS2322: Type '(string | Tempo)[]' is not assignable to type 'Tempo[]'.
  Type 'string | Tempo' is not assignable to type 'Tempo'.
    Type 'string' is not assignable to type 'Tempo'.`,
      code: `enum Tempo {
  Slow,
  Medium,
  Fast,
}

enum Dance {
  Tango = "tango",
  Waltz = "waltz",
}

const names = Object.keys(Tempo).filter((key) => Number.isNaN(Number(key)));
const dances: Dance[] = Object.values(Dance);

console.log(Object.values(Tempo));
console.log(names);
console.log(dances);`,
      compilerResult: `No errors.`,
      output: `[ 'Slow', 'Medium', 'Fast', 0, 1, 2 ]
[ 'Slow', 'Medium', 'Fast' ]
[ 'tango', 'waltz' ]`,
      note: `Object.keys returns string[], not a union of the member names. When you need the names as a type, write keyof typeof Tempo.`
    },
    {
      heading: `3.2 One helper for every enum`,
      level: `advanced`,
      paragraphs: [
        `As the enum is an object at runtime, a generic function can accept it. The constraint Record<string, string> matches any string enum, and T[keyof T] turns into the union of its members. One helper then serves the whole application.`,
        `Numeric enums are left out on purpose. Their reverse entries would show up in the result, and the constraint rejects them because their values are numbers.`
      ],
      analogy: `A label printer does not care whether you feed it the spice list or the tool list. It needs a list in the right format, and it refuses a list in another one.`,
      wrongCode: `function optionsOf<T extends Record<string, string>>(source: T): T[keyof T][] {
  return Object.values(source) as T[keyof T][];
}

enum Floor {
  Ground,
  First,
}

optionsOf(Floor);`,
      compilerError: `index.ts(10,11): error TS2345: Argument of type 'typeof Floor' is not assignable to parameter of type 'Record<string, string>'.
  Property 'Ground' is incompatible with index signature.
    Type 'Floor' is not assignable to type 'string'.`,
      code: `function optionsOf<T extends Record<string, string>>(source: T): T[keyof T][] {
  return Object.values(source) as T[keyof T][];
}

enum Spice {
  Cumin = "cumin",
  Saffron = "saffron",
}

const spices: Spice[] = optionsOf(Spice);
console.log(spices.map((spice) => spice.toUpperCase()).join(" / "));`,
      compilerResult: `No errors.`,
      output: `CUMIN / SAFFRON`,
      note: `The assertion inside the helper is needed because Object.values cannot see the precise key relationship. Keep it in this one place.`
    }
  ]
};
