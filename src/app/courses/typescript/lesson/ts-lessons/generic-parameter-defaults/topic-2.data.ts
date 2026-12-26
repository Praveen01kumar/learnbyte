import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. The rules the compiler enforces`,
  level: `beginner`,
  paragraphs: [
    `Three rules, and each has its own error. First: optional parameters come last. A required one after an optional one is refused with TS2706, because arguments are matched by position and you could not skip the first.`,
    `Second: the default has to satisfy the constraint of its parameter. Third: a default may refer to parameters declared before it, not to later ones or to itself.`,
    `These rules resemble those for function parameters. The difference is that JavaScript allows a required value parameter after an optional one, where you would pass undefined to skip it. For types there is no such placeholder.`
  ],
  analogy: `On a form with numbered boxes you can leave the last ones empty. If you leave box one empty and fill in box two, the clerk reads your second answer as your first.`,
  wrongCode: `interface Track<Codec = "mp3", Meta> {
  codec: Codec;
  meta: Meta;
}`,
  compilerError: `index.ts(1,32): error TS2706: Required type parameters may not follow optional type parameters.`,
  code: `interface Track<Meta, Codec = "mp3"> {
  codec: Codec;
  meta: Meta;
}

const jingle: Track<{ seconds: number }> = { codec: "mp3", meta: { seconds: 9 } };
const master: Track<{ seconds: number }, "flac" | "wav"> = { codec: "flac", meta: { seconds: 1804 } };

console.log(jingle.codec, jingle.meta.seconds);
console.log(master.codec, Math.round(master.meta.seconds / 60), "min");`,
  compilerResult: `No errors.`,
  output: `mp3 9
flac 30 min`,
  note: `Order parameters by how often callers will set them. The one everybody needs comes first and has no default.`,
  mistakes: [
    `Hoping to skip an argument in the middle, as in Track<, "wav">. There is no syntax for this.`,
    `Changing the order of parameters later. All existing uses keep compiling only if you are lucky, and mean something else.`
  ],
  edgeCases: [
    `With several defaults, whoever wants to set the third has to write the second as well. This is a strong argument for few parameters.`
  ],
  subsections: [
    {
      heading: `2.1 A default next to a constraint`,
      level: `intermediate`,
      paragraphs: [
        `Both can be used together: Format extends string = "mp3". Read from left to right it says what is allowed, then what is used when nothing is given. The order in the code is fixed, constraint first.`,
        `The compiler checks the default against the constraint when it reads the declaration. A mistake is noticed before anyone uses the type.`
      ],
      analogy: `The kitchen says: side dishes only from this menu, and if you do not choose, you get potatoes. It would be embarrassing if potatoes were not on the menu.`,
      wrongCode: `type Loudness<Unit extends "lufs" | "db" = "decibel"> = { value: number; unit: Unit };`,
      compilerError: `index.ts(1,44): error TS2344: Type '"decibel"' does not satisfy the constraint '"lufs" | "db"'.`,
      code: `type Loudness<Unit extends "lufs" | "db" = "lufs"> = { value: number; unit: Unit };

const target: Loudness = { value: -16, unit: "lufs" };
const peak: Loudness<"db"> = { value: -1, unit: "db" };

function format(loudness: Loudness<"lufs" | "db">): string {
  return \`\${loudness.value} \${loudness.unit.toUpperCase()}\`;
}

console.log(format(target), "/", format(peak));`,
      compilerResult: `No errors.`,
      output: `-16 LUFS / -1 DB`,
      note: `format has to name the whole union. Written as plain Loudness it would accept only the variant with lufs.`
    },
    {
      heading: `2.2 Defaults that use earlier parameters`,
      level: `intermediate`,
      paragraphs: [
        `A default can be calculated from parameters to its left. Often the output of an operation has the same type as the input, unless someone says otherwise: Step<Input, Output = Input>. Or a key is by default any key of the record: Column<Row, Key extends keyof Row = keyof Row>.`,
        `In this way, one written argument determines several types. If the caller changes the first, the others follow.`
      ],
      analogy: `A return ticket goes back to where you started, unless you name another station. The railway does not need a default city for that, it just looks at the first field.`,
      wrongCode: `interface Step<Input = Output, Output = string> {
  label: string;
  run: (input: Input) => Output;
}`,
      compilerError: `index.ts(1,24): error TS2744: Type parameter defaults can only reference previously declared type parameters.`,
      code: `interface Step<Input, Output = Input> {
  label: string;
  run: (input: Input) => Output;
}

const trim: Step<string> = { label: "trim", run: (text) => text.trim() };
const count: Step<string, number> = { label: "count", run: (text) => text.split(/\\s+/).length };

const script = "  welcome back to the show ";
console.log(\`\${trim.label}: "\${trim.run(script)}"\`);
console.log(\`\${count.label}: \${count.run(trim.run(script)) + 1}\`);`,
      compilerResult: `No errors.`,
      output: `trim: "welcome back to the show"
count: 6`,
      note: `TS2744 states the rule in the first version: defaults can only reference previously declared type parameters.`
    }
  ]
};
