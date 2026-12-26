import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Optional fields and missing values`,
  level: `beginner`,
  paragraphs: [
    `Some data is genuinely not there yet. A question mark after the field name says so: the type gains undefined and the strict initialisation check leaves the field alone. Every place that reads it now has to consider the empty case.`,
    `An optional field is a question you put to all your readers. Ask it only if the answer can really be "there is none". When a value has a sensible default, use the default, and the rest of the code gets simpler.`,
    `Several optional fields that belong together are a warning sign. If paidAt and paidBy are always both present or both absent, one optional object payment with two required fields is more accurate.`
  ],
  analogy: `The line "allergies" on a medical form may stay empty. The line "date of birth" may not, and a nurse should not have to wonder which kind of line she is looking at.`,
  wrongCode: `class SeedPacket {
  species: string;
  sownOn?: string;

  constructor(species: string) {
    this.species = species;
  }

  label(): string {
    return \`\${this.species}, sown \${this.sownOn.slice(0, 7)}\`;
  }
}`,
  compilerError: `index.ts(10,37): error TS2532: Object is possibly 'undefined'.`,
  code: `class SeedPacket {
  species: string;
  sownOn?: string;

  constructor(species: string) {
    this.species = species;
  }

  label(): string {
    const month = this.sownOn?.slice(0, 7) ?? "not sown";
    return \`\${this.species}: \${month}\`;
  }
}

const beans = new SeedPacket("Runner bean");
console.log(beans.label());
beans.sownOn = "2026-04-18";
console.log(beans.label());`,
  compilerResult: `No errors.`,
  output: `Runner bean: not sown
Runner bean: 2026-04`,
  note: `Optional chaining with a fallback handles the gap in one expression. If you write the same fallback in five places, make it a getter.`,
  mistakes: [
    `Marking a field optional because it is filled in later by a framework. For that situation the definite assignment assertion describes the facts better.`,
    `Testing an optional number with if (this.count). Zero is falsy, so a real 0 is treated as missing. Compare with undefined.`
  ],
  edgeCases: [
    `Whether an unset optional field exists as a key depends on the emit settings. With ES2022 the key is there with the value undefined, so do not use in to find out whether it was filled.`
  ],
  subsections: [
    {
      heading: `2.1 Question mark versus an explicit undefined on a field`,
      level: `intermediate`,
      paragraphs: [
        `sownOn?: string and sownOn: string | undefined give you nearly the same type when you read. They differ in what they demand from the writer. The second one must be mentioned: the class has to list it, and an object literal that is supposed to fit must contain the key, even if its value is undefined.`,
        `Use the union form if forgetting the value would be a mistake and saying "none" a decision.`
      ],
      analogy: `Leaving the box "middle name" blank and writing "I have no middle name" tell the registrar the same fact. Only the second proves you saw the question.`,
      wrongCode: `class MarathonEntry {
  sponsor: string | undefined;
  bib = 0;
}

const entry: MarathonEntry = { bib: 712 };`,
      compilerError: `index.ts(6,7): error TS2741: Property 'sponsor' is missing in type '{ bib: number; }' but required in type 'MarathonEntry'.`,
      code: `class MarathonEntry {
  sponsor: string | undefined;
  coach?: string;
  bib = 0;
}

const entry: MarathonEntry = { bib: 712, sponsor: undefined };
const walkIn = new MarathonEntry();
walkIn.bib = 713;
walkIn.sponsor = "Oat Bar Ltd";

for (const runner of [entry, walkIn]) {
  console.log(runner.bib, runner.sponsor ?? "private", runner.coach ?? "no coach");
}`,
      compilerResult: `No errors.`,
      output: `712 private no coach
713 Oat Bar Ltd no coach`,
      note: `A field whose type includes undefined needs no initial value, because undefined is a legal state for it.`
    },
    {
      heading: `2.2 exactOptionalPropertyTypes on class fields`,
      level: `advanced`,
      paragraphs: [
        `By default an optional field accepts undefined as a written value. The option exactOptionalPropertyTypes, which is not part of strict, separates the two: optional then means the field can be absent, and assigning undefined is an error unless the type says otherwise.`,
        `For classes this has a practical effect on "clearing" a field. You remove it with delete, or you allow undefined openly in the type.`
      ],
      analogy: `"No sign on the door" and "a sign with nothing on it" are different situations to someone who counts signs.`,
      tsconfig: `{
  "compilerOptions": {
    "strict": true,
    "exactOptionalPropertyTypes": true
  }
}`,
      wrongCode: `class SkiPass {
  discountCode?: string;

  clear(): void {
    this.discountCode = undefined;
  }
}`,
      compilerError: `index.ts(5,5): error TS2412: Type 'undefined' is not assignable to type 'string' with 'exactOptionalPropertyTypes: true'. Consider adding 'undefined' to the type of the target.`,
      code: `class SkiPass {
  discountCode?: string;
  lockerKey?: number | undefined;

  clear(): void {
    delete this.discountCode;
    this.lockerKey = undefined;
  }
}

const pass = new SkiPass();
pass.discountCode = "SNOW10";
pass.lockerKey = 88;
pass.clear();
console.log("discountCode" in pass, "lockerKey" in pass);`,
      compilerResult: `No errors.`,
      output: `false true`,
      note: `The option pays off in code that sends partial updates, where a key with undefined and a missing key mean different things.`
    }
  ]
};
