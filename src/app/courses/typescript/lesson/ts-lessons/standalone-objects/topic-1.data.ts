import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. One literal, one object`,
  level: `beginner`,
  paragraphs: [
    `An object literal creates an object and at the same time tells the compiler its shape. const lighthouse = { height: 31 } has the type { height: number }, and you never had to name it. Methods can stand next to the data, written in the short form without the word function.`,
    `For things that exist once this is all you need: a configuration, a registry, a bundle of related helpers. A class would add a name, a constructor and a call of new without giving you anything in return.`,
    `Inferred types are exact in one way and generous in another. The compiler knows every property and rejects unknown ones. The values, however, are widened: a height of 31 becomes number, since you might change it later.`
  ],
  analogy: `For one birthday cake you simply write on the icing. A printing plate pays off once you need the same text on two hundred of them.`,
  wrongCode: `const lighthouse = {
  name: "North Pier",
  heightMetres: 31,
  flash() {
    return \`\${this.name} blinks\`;
  },
};

lighthouse.keeper = "Aud";`,
  compilerError: `index.ts(9,12): error TS2339: Property 'keeper' does not exist on type '{ name: string; heightMetres: number; flash(): string; }'.`,
  code: `const lighthouse = {
  name: "North Pier",
  heightMetres: 31,
  flashes: 0,
  flash() {
    this.flashes += 1;
    return \`\${this.name} blinks (\${this.flashes})\`;
  },
};

lighthouse.flash();
console.log(lighthouse.flash());
lighthouse.heightMetres = 32;
console.log(typeof lighthouse, lighthouse.heightMetres);`,
  compilerResult: `No errors.`,
  output: `North Pier blinks (2)
object 32`,
  note: `const protects the variable only. The properties of the object can still be changed, as the last lines show.`,
  mistakes: [
    `Adding properties after the creation. In TypeScript the literal has to contain everything from the start, optional things included.`,
    `Writing a class with nothing but static members. A literal or a module with functions does the same.`
  ],
  edgeCases: [
    `Each evaluation of a literal creates a new object with new functions. At the top of a module that happens once, inside a loop once per round.`
  ],
  subsections: [
    {
      heading: `1.1 Inferred, annotated or checked with satisfies`,
      level: `beginner`,
      paragraphs: [
        `There are three ways to deal with the type of a literal. Without anything the compiler infers it, which is precise but checks nothing against a plan. An annotation checks, and the variable then has exactly the annotated type, so finer details are lost. The operator satisfies, new in 4.9, checks and keeps the inferred type.`,
        `Use an annotation if the variable should be exchangeable for others of that type. Use satisfies if you want to look up the specific keys and values later.`
      ],
      analogy: `An inspector can write "meets the standard" on a certificate and send your machine back unchanged. Another would replace the name plate by "standard machine" and you would no longer see which model it was.`,
      wrongCode: `type Palette = Record<string, string | [number, number, number]>;

const autumn: Palette = {
  leaf: "#b5651d",
  sky: [120, 144, 156],
};

console.log(autumn.leaf.toUpperCase());`,
      compilerError: `index.ts(8,25): error TS2339: Property 'toUpperCase' does not exist on type 'string | [number, number, number]'.
  Property 'toUpperCase' does not exist on type '[number, number, number]'.`,
      code: `type Palette = Record<string, string | [number, number, number]>;

const autumn = {
  leaf: "#b5651d",
  sky: [120, 144, 156],
} satisfies Palette;

console.log(autumn.leaf.toUpperCase());
console.log(autumn.sky[2] - autumn.sky[0]);
console.log(Object.keys(autumn).length);`,
      compilerResult: `No errors.`,
      output: `#B5651D
36
2`,
      note: `With satisfies a misspelled autumn.leef is an error as well. With the annotation it would pass, because Record<string, ...> allows every key.`
    },
    {
      heading: `1.2 Getters and computed names in a literal`,
      level: `beginner`,
      paragraphs: [
        `Literals can do nearly everything class bodies can: getters and setters, async and generator methods, and names in square brackets that are calculated from an expression. A getter without a setter is treated as readonly.`,
        `For computed names the type matters. If the expression has a literal type, the compiler knows the property. If it is just string, the object gets an index signature.`
      ],
      analogy: `On a pigeonhole you can stick a name tag prepared in advance. If someone says "put any name on it", nobody can tell you later which one it was.`,
      wrongCode: `const teaTimer = {
  leaves: "green",
  get minutes() {
    return this.leaves === "green" ? 2 : 4;
  },
};

teaTimer.minutes = 3;`,
      compilerError: `index.ts(8,10): error TS2540: Cannot assign to 'minutes' because it is a read-only property.`,
      code: `const alarmKey = "onReady";

const teaTimer = {
  leaves: "green",
  get minutes(): number {
    return this.leaves === "green" ? 2 : 4;
  },
  [alarmKey](): string {
    return \`\${this.leaves} tea after \${this.minutes} minutes\`;
  },
};

console.log(teaTimer.onReady());
teaTimer.leaves = "black";
console.log(teaTimer.onReady());`,
      compilerResult: `No errors.`,
      output: `green tea after 2 minutes
black tea after 4 minutes`,
      note: `alarmKey is a const, so its type is "onReady" and the method can be called by that name. Declared with let it would be a string, and the name would be lost.`
    }
  ]
};
