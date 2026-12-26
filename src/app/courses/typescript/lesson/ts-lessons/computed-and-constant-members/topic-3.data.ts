import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Computed members at run time`,
  level: `intermediate`,
  paragraphs: [
    `A computed initialiser is real code. It is copied into the function that builds the enum and runs when execution reaches the declaration, in the order of the members. It may call functions, read other variables and use anything that exists at that moment.`,
    `After that the value is fixed. If the initialiser read a variable and the variable changes later, the enum does not notice. The number was copied, not linked.`,
    `For string values the freedom ends. A computed member has to be a number. If a function call returns a string, you get TS18033. String members must be constant, because the compiler needs to know whether a reverse entry is required, and it decides that from the source.`
  ],
  analogy: `A photo of the departure board shows the times at the moment you pressed the button. The trains keep changing on the board, the photo does not.`,
  wrongCode: `function readPrefix(): string {
  return "lab";
}

enum Bucket {
  Raw = readPrefix(),
}`,
  compilerError: `index.ts(6,9): error TS18033: Type 'string' is not assignable to type 'number' as required for computed enum member values.`,
  code: `let sampleCount = 40;

enum SampleLimit {
  Minimum = 10,
  AtStartup = sampleCount * 2,
}

sampleCount = 1000;
console.log(SampleLimit.AtStartup);
console.log(sampleCount);`,
  compilerResult: `No errors.`,
  output: `80
1000`,
  note: `The variable sampleCount is declared with let, so its value is not known while compiling and AtStartup is computed.`,
  mistakes: [
    `Using a computed member as if it were a live setting. It is evaluated once per program start.`,
    `Trying to read a string from the environment into an enum member. Use a plain constant or a config object.`
  ],
  edgeCases: [
    `An exception inside an initialiser stops the whole module from loading. The stack trace points into the generated function, which confuses people the first time.`
  ],
  subsections: [
    {
      heading: `3.1 Constant and computed side by side`,
      level: `intermediate`,
      paragraphs: [
        `One enum may contain both kinds, and since TypeScript 5.0 also strings next to computed numbers. The members stay independent. A computed one in the middle has no effect on the constants around it, apart from the counting rule.`,
        `A frequent and reasonable example is a set of limits where most are fixed and one depends on a formula that uses a library function.`
      ],
      analogy: `A concert programme lists the pieces with their exact length, and one line says "encore, depends on the applause". The other lengths are no less certain for it.`,
      wrongCode: `enum Pitch {
  Concert = 440,
  Octave = Concert * 2,
  Fifth = Math.round(Concert * 1.5),
  Third,
}`,
      compilerError: `index.ts(5,3): error TS1061: Enum member must have initializer.`,
      code: `enum Pitch {
  Concert = 440,
  Octave = Concert * 2,
  Fifth = Math.round(Concert * 1.4983),
  Third = 554,
}

console.log(Pitch.Concert, Pitch.Octave, Pitch.Fifth, Pitch.Third);`,
      compilerResult: `No errors.`,
      emittedJs: `var Pitch;
(function (Pitch) {
    Pitch[Pitch["Concert"] = 440] = "Concert";
    Pitch[Pitch["Octave"] = 880] = "Octave";
    Pitch[Pitch["Fifth"] = Math.round(Pitch.Concert * 1.4983)] = "Fifth";
    Pitch[Pitch["Third"] = 554] = "Third";
})(Pitch || (Pitch = {}));
console.log(Pitch.Concert, Pitch.Octave, Pitch.Fifth, Pitch.Third);`,
      output: `440 880 659 554`,
      note: `Look at Concert in the output. Octave is a finished 880, but inside the call the short name only became Pitch.Concert. Within a computed expression the compiler leaves the arithmetic to the running program.`
    },
    {
      heading: `3.2 Side effects while loading`,
      level: `advanced`,
      paragraphs: [
        `Since computed initialisers run during loading, an expensive or failing one hurts every file that imports the module, even if nobody uses the member. The cost is invisible at the place of import.`,
        `Keep initialisers short and pure. If the value needs a file, a parsed text or a network response, it does not belong into an enum. A function that is called when needed can be tested, and it can report its error to someone who can handle it.`
      ],
      analogy: `A shop that counts its complete stock every morning before opening the door has long queues outside. Counting one shelf when somebody asks for it would do.`,
      wrongCode: `function parseLimit(text: string): number {
  const limit = Number(text);
  if (Number.isNaN(limit)) throw new Error(\`bad limit "\${text}"\`);
  return limit;
}

enum Upload {
  MaxMegabytes = parseLimit("ten"),
}

console.log("this line is never reached", Upload.MaxMegabytes);`,
      compilerError: `No compiler error. At runtime:
Error: bad limit "ten"`,
      code: `function parseLimit(text: string, fallback: number): number {
  const limit = Number(text);
  return Number.isNaN(limit) ? fallback : limit;
}

enum UploadDefault {
  MaxMegabytes = 25,
}

const maxMegabytes = parseLimit("ten", UploadDefault.MaxMegabytes);
console.log(\`uploads up to \${maxMegabytes} MB\`);`,
      compilerResult: `No errors.`,
      output: `uploads up to 25 MB`,
      note: `The constant stays in the enum, the uncertain part becomes a normal value. Both are easier to understand that way.`
    }
  ]
};
