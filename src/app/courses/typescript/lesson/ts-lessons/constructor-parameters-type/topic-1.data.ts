import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. From a class to a tuple of its arguments`,
  level: `beginner`,
  paragraphs: [
    `ConstructorParameters takes the type of a constructor and returns the types of its parameters as a tuple. A tuple is an array type with a fixed order and a type for each position, which is precisely what an argument list is.`,
    `The names of the parameters are kept as labels: [title: string, pages: number]. Labels have no effect on checking. They show up in editor hints, and when you spread the tuple into a new parameter list they become the parameter names that your colleagues see.`,
    `Internally it is a conditional type. The compiler compares your type with the pattern "something you can call with new", and asks for the argument part with infer. Nothing is executed and no instance is created. The class only has to exist as a type.`
  ],
  analogy: `A bakery hangs the order form for a wedding cake on the wall: tiers, flavour, date. You can photograph the form and fill in copies at home. You have not ordered a cake by taking the photo.`,
  wrongCode: `class PrintJob {
  constructor(readonly file: string, readonly copies: number) {}
}

const args: ConstructorParameters<typeof PrintJob> = ["menu.pdf"];`,
  compilerError: `index.ts(5,7): error TS2322: Type '[string]' is not assignable to type '[file: string, copies: number]'.
  Source has 1 element(s) but target requires 2.`,
  code: `class PrintJob {
  constructor(readonly file: string, readonly copies: number) {}

  describe(): string {
    return \`\${this.copies} x \${this.file}\`;
  }
}

type PrintJobArgs = ConstructorParameters<typeof PrintJob>;

const lunchMenus: PrintJobArgs = ["menu.pdf", 40];
const job = new PrintJob(...lunchMenus);
console.log(job.describe());`,
  compilerResult: `No errors. PrintJobArgs is [file: string, copies: number].`,
  output: `40 x menu.pdf`,
  note: `Annotate the array with the tuple type. Without the annotation ["menu.pdf", 40] is inferred as (string | number)[], and spreading that into new PrintJob fails with TS2556.`,
  mistakes: [
    `Leaving out typeof. ConstructorParameters<PrintJob> asks for the constructor of an instance, and an instance has none.`,
    `Expecting an object with named properties. The result is positional, and labels are not keys.`
  ],
  edgeCases: [
    `A class without a constructor of its own gives the empty tuple [], unless it extends a class that has one. Then it reports the inherited parameters.`
  ],
  subsections: [
    {
      heading: `1.1 Why typeof is needed`,
      level: `beginner`,
      paragraphs: [
        `A class declaration creates two things with one name. As a type, PrintJob means an instance: the object with file and copies. As a value, PrintJob is the constructor function you call with new. ConstructorParameters wants the type of that second thing, and typeof is how you ask for the type of a value.`,
        `Forget it and the compiler answers with TS2344. The message says that the instance type provides no match for the signature new (...args: any): any. Translated: this is not something you can use new on.`
      ],
      analogy: `The word "piano" can mean the instrument in your living room or the model in the catalogue. Ask for the assembly instructions and people assume you mean the model.`,
      wrongCode: `class Kiln {
  constructor(readonly maxCelsius: number) {}
}

type KilnArgs = ConstructorParameters<Kiln>;`,
      compilerError: `index.ts(5,39): error TS2344: Type 'Kiln' does not satisfy the constraint 'abstract new (...args: any) => any'.
  Type 'Kiln' provides no match for the signature 'new (...args: any): any'.`,
      code: `class Kiln {
  constructor(readonly maxCelsius: number) {}
}

type KilnInstance = Kiln;
type KilnClass = typeof Kiln;
type KilnArgs = ConstructorParameters<KilnClass>;

const args: KilnArgs = [1280];
const kiln: KilnInstance = new Kiln(...args);
console.log(kiln.maxCelsius, typeof Kiln, typeof kiln);`,
      compilerResult: `No errors.`,
      output: `1280 function object`,
      note: `The printed line shows the same split at runtime: Kiln is a function, kiln is an object. In a type position typeof belongs to TypeScript, in an expression it is the JavaScript operator.`
    },
    {
      heading: `1.2 Optional and rest arguments in the constructor tuple`,
      level: `beginner`,
      paragraphs: [
        `Optional parameters turn into optional tuple elements, written with a question mark behind the label. A parameter with a default value also counts as optional from the outside, because the caller may leave it out. A rest parameter becomes a rest element at the end of the tuple.`,
        `As a result the tuple accepts exactly the argument lists that new accepts. It also means that the length property of such a tuple is not a single number but a union, or just number when a rest element is present.`
      ],
      analogy: `A form has fields marked with an asterisk, fields you may skip, and at the bottom three dots with "add more lines if necessary". The photo of the form shows all of that too.`,
      wrongCode: `class Playlist {
  constructor(title: string, shuffle = false, ...tracks: string[]) {
    console.log(title, shuffle, tracks.length);
  }
}

const party: ConstructorParameters<typeof Playlist> = ["Party", "Track 1", "Track 2"];`,
      compilerError: `index.ts(7,65): error TS2322: Type 'string' is not assignable to type 'boolean | undefined'.`,
      code: `class Playlist {
  readonly summary: string;

  constructor(title: string, shuffle = false, ...tracks: string[]) {
    this.summary = \`\${title}: \${tracks.length} tracks\${shuffle ? ", shuffled" : ""}\`;
  }
}

type PlaylistArgs = ConstructorParameters<typeof Playlist>;

const requests: PlaylistArgs[] = [
  ["Focus"],
  ["Party", true, "Neon", "Afterglow"],
];

for (const request of requests) {
  console.log(new Playlist(...request).summary);
}`,
      compilerResult: `No errors.`,
      output: `Focus: 0 tracks
Party: 2 tracks, shuffled`,
      note: `The default value itself is not part of the type. You can see that shuffle may be omitted, but not that it will be false.`
    }
  ]
};
