import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Overloading a method`,
  level: `intermediate`,
  paragraphs: [
    `Some methods return different things for different arguments. If you describe that with unions only, callers receive the whole union back and have to test for something they already know. Overloads let you state the connection: this argument gives that result.`,
    `You write the signatures one after the other and then a single implementation. As with constructors, callers see only the signatures. The implementation must accept every listed combination, and TypeScript compares it only loosely with the signatures. It will not notice if you return the wrong type for one of them.`,
    `Order matters. TypeScript takes the first signature that fits, so put the specific ones at the top.`
  ],
  analogy: `In a workshop, handing in a bicycle gets you a repair slip, handing in a slip gets you a bicycle. A sign that says "you hand in something and receive something" would be true and useless.`,
  wrongCode: `class NoteBook {
  private notes = new Map([["todo", "buy string"]]);

  read(key: string | string[]): string | string[] {
    const get = (name: string) => this.notes.get(name) ?? "";
    return Array.isArray(key) ? key.map(get) : get(key);
  }
}

console.log(new NoteBook().read("todo").toUpperCase());`,
  compilerError: `index.ts(10,41): error TS2339: Property 'toUpperCase' does not exist on type 'string | string[]'.
  Property 'toUpperCase' does not exist on type 'string[]'.`,
  code: `class NoteBook {
  private notes = new Map([["todo", "buy string"], ["idea", "kite shop"]]);

  read(key: string): string;
  read(keys: string[]): string[];
  read(key: string | string[]): string | string[] {
    const get = (name: string) => this.notes.get(name) ?? "";
    return Array.isArray(key) ? key.map(get) : get(key);
  }
}

const book = new NoteBook();
console.log(book.read("todo").toUpperCase());
console.log(book.read(["idea", "todo"]).length);`,
  compilerResult: `No errors.`,
  output: `BUY STRING
2`,
  note: `The implementation is checked for compatibility, not for logic. Test each overload once, because the compiler trusts you there.`,
  mistakes: [
    `Writing overloads whose return types are all the same. A union parameter does that in one line.`,
    `Placing a general signature such as (value: string) above a specific one like (value: "all"). The second can never be chosen.`
  ],
  edgeCases: [
    `A variable of a union type may match no overload, although each member matches one. Passing string | string[] to read above is an error, since overloads are tried one at a time.`
  ],
  subsections: [
    {
      heading: `3.1 Literal arguments that decide the result`,
      level: `intermediate`,
      paragraphs: [
        `Overloads shine when a string literal picks the kind of result, as in a method that exports data in one of several formats. Each format gets a signature with its own return type.`,
        `If there are more than three or four such formats, a lookup type is shorter. An interface maps each name to its result, and a generic method returns the matching entry.`
      ],
      analogy: `In a print shop you say "poster" or "business cards" and know from that word whether you will carry home a tube or a small box.`,
      wrongCode: `interface ExportFormats {
  csv: string;
  rows: number[][];
}

class SleepDiary {
  private hours = [7, 6.5, 8];

  export<F extends keyof ExportFormats>(format: F): ExportFormats[F] {
    const formats: ExportFormats = { csv: this.hours.join(","), rows: [this.hours] };
    return formats[format];
  }
}

const rows: number[][] = new SleepDiary().export("csv");`,
      compilerError: `index.ts(15,7): error TS2322: Type 'string' is not assignable to type 'number[][]'.`,
      code: `interface ExportFormats {
  csv: string;
  rows: number[][];
}

class SleepDiary {
  private hours = [7, 6.5, 8];

  export<F extends keyof ExportFormats>(format: F): ExportFormats[F] {
    const formats: ExportFormats = {
      csv: this.hours.join(","),
      rows: this.hours.map((value, day) => [day + 1, value]),
    };
    return formats[format];
  }
}

const diary = new SleepDiary();
console.log(diary.export("csv").split(",").length);
console.log(diary.export("rows")[2]);`,
      compilerResult: `No errors.`,
      output: `3
[ 3, 8 ]`,
      note: `The version with a map checks the implementation too: if csv were built as an array, the object literal would not compile.`
    },
    {
      heading: `3.2 When a union is better than overloads`,
      level: `intermediate`,
      paragraphs: [
        `Ask what the caller gets out of it. If the result type is always the same, a parameter with a union type says everything. It also accepts arguments that are themselves unions, which overloads reject.`,
        `The same goes for an optional last argument. One signature with a question mark replaces two overloads.`
      ],
      analogy: `A letterbox takes postcards and envelopes through the same slot. Two slots would only make sense if the letters came out somewhere else.`,
      wrongCode: `class Metronome {
  bpm = 90;

  setTempo(value: number): void;
  setTempo(value: "slow" | "fast"): void;
  setTempo(value: number | "slow" | "fast"): void {
    this.bpm = value === "slow" ? 60 : value === "fast" ? 140 : value;
  }
}

function apply(metronome: Metronome, choice: number | "slow"): void {
  metronome.setTempo(choice);
}`,
      compilerError: `index.ts(12,22): error TS2769: No overload matches this call.
  Overload 1 of 2, '(value: number): void', gave the following error.
    Argument of type 'number | "slow"' is not assignable to parameter of type 'number'.
      Type 'string' is not assignable to type 'number'.
  Overload 2 of 2, '(value: "slow" | "fast"): void', gave the following error.
    Argument of type 'number | "slow"' is not assignable to parameter of type '"slow" | "fast"'.
      Type 'number' is not assignable to type '"slow" | "fast"'.`,
      code: `class Metronome {
  bpm = 90;

  setTempo(value: number | "slow" | "fast"): void {
    this.bpm = value === "slow" ? 60 : value === "fast" ? 140 : value;
  }
}

function apply(metronome: Metronome, choice: number | "slow"): void {
  metronome.setTempo(choice);
}

const wooden = new Metronome();
apply(wooden, "slow");
console.log(wooden.bpm);
apply(wooden, 104);
console.log(wooden.bpm);`,
      compilerResult: `No errors.`,
      output: `60
104`,
      note: `Start with a union or an optional parameter. Move to overloads only when a caller would otherwise have to test for something they already know.`
    }
  ]
};
