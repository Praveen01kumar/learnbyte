import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Every strict flag and the extras worth adding`,
  level: `intermediate`,
  paragraphs: [
    `In 5.0 the strict switch stands for eight flags. Four of them concern missing knowledge. noImplicitAny reports a parameter it cannot type (TS7006). noImplicitThis does so for this (TS2683). useUnknownInCatchVariables makes a caught value unknown. strictBindCallApply checks the arguments of call, bind and apply.`,
    `Two concern missing values: strictNullChecks (TS18047 and its relatives) and strictPropertyInitialization (TS2564). strictFunctionTypes compares function parameters properly, and alwaysStrict writes "use strict" into CommonJS output.`,
    `A flag you set yourself wins over the bundle in either direction. You may write strict: true and turn one member off, or leave strict off and turn on a single one. Some flags need others: strictPropertyInitialization without strictNullChecks is rejected with TS5052, and so is exactOptionalPropertyTypes.`,
    `The next three blocks are about flags outside of the bundle. Two of the most valuable are treated in other lessons: noUncheckedIndexedAccess in the introduction, exactOptionalPropertyTypes in the lesson on the Partial type.`
  ],
  analogy: `A ready-made first aid box covers the common injuries. If you work with glass, you add tweezers. If you work alone in a forest, you add a whistle. Nobody gets a smaller box because the whistle was missing.`,
  wrongCode: `class LockKeeper {
  station: string;
  onAlarm: ((level: number) => void) | null = null;

  report(level) {
    try {
      this.onAlarm(level);
    } catch (problem) {
      console.log(problem.message);
    }
  }
}`,
  compilerError: `index.ts(2,3): error TS2564: Property 'station' has no initializer and is not definitely assigned in the constructor.
index.ts(5,10): error TS7006: Parameter 'level' implicitly has an 'any' type.
index.ts(7,7): error TS2721: Cannot invoke an object which is possibly 'null'.
index.ts(9,19): error TS18046: 'problem' is of type 'unknown'.`,
  code: `class LockKeeper {
  onAlarm: ((level: number) => void) | null = null;
  constructor(readonly station: string) {}

  report(level: number): void {
    try {
      this.onAlarm?.(level);
    } catch (problem) {
      const text = problem instanceof Error ? problem.message : String(problem);
      console.log(\`\${this.station}: \${text}\`);
    }
  }
}

const keeper = new LockKeeper("Gate 4");
keeper.report(3);
keeper.onAlarm = (level) => {
  if (level > 5) throw new Error(\`level \${level} is too high\`);
  console.log(\`level \${level} noted\`);
};
keeper.report(3);
keeper.report(7);`,
  compilerResult: `No errors.`,
  output: `level 3 noted
Gate 4: level 7 is too high`,
  note: `Four errors, four different flags: strictPropertyInitialization, noImplicitAny, strictNullChecks and useUnknownInCatchVariables. Without strict, the wrong version compiles without a single message.`,
  mistakes: [
    `Listing all eight flags next to strict: true. It is noise, and when a new version adds a ninth your list looks complete but is not.`,
    `Switching off a whole family because one flag is noisy. Turn that single one off, write a comment with the reason, and keep the rest.`
  ],
  edgeCases: [
    `exactOptionalPropertyTypes changes how your code is compared with the types of libraries as well. Try it on a branch first, libraries written without it can produce errors you cannot fix.`
  ],
  subsections: [
    {
      heading: `4.1 Checks for the paths a function can take`,
      level: `intermediate`,
      paragraphs: [
        `noImplicitReturns reports a function in which some paths return a value and others fall off the end (TS7030). noFallthroughCasesInSwitch reports a case that runs into the next one (TS7029). An empty case that shares its code with the following one is still allowed.`,
        `There is also allowUnreachableCode. Leave it unset and editors show code after a return in grey. Set it to false and it is an error (TS7027), which catches the debugging return that somebody forgot. Note the reversed name: false is the strict value here.`
      ],
      analogy: `A footpath with signposts. Every fork should lead to a village. These options walk each branch and shout when one ends in a field.`,
      tsconfig: `{
  "compilerOptions": {
    "strict": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "allowUnreachableCode": false
  }
}`,
      wrongCode: `export function flagColour(wind: number) {
  if (wind > 10) {
    return "red";
  }
}

export function crewSize(boat: "single" | "eight"): number {
  let size = 0;
  switch (boat) {
    case "eight":
      size += 8;
    case "single":
      size += 1;
  }
  return size;
  console.log("counted");
}`,
      compilerError: `index.ts(1,17): error TS7030: Not all code paths return a value.
index.ts(10,5): error TS7029: Fallthrough case in switch.
index.ts(16,3): error TS7027: Unreachable code detected.`,
      code: `type Boat = "single" | "double" | "eight";

function crewSize(boat: Boat): number {
  switch (boat) {
    case "single":
      return 1;
    case "double":
      return 2;
    case "eight":
      return 8 + 1;
  }
}

console.log((["single", "double", "eight"] as const).map(crewSize));`,
      compilerResult: `No errors.`,
      output: `[ 1, 2, 9 ]`,
      note: `An eight has a cox, hence the plus one. In the wrong version the same number came out by accident, through the missing break.`
    },
    {
      heading: `4.2 Naming what you override and what you guess`,
      level: `intermediate`,
      paragraphs: [
        `noImplicitOverride asks for the word override whenever a method replaces one of the base class (TS4114). The benefit comes later. When the base method gets renamed, every override that lost its partner turns into an error instead of a method nobody calls.`,
        `noPropertyAccessFromIndexSignature asks for square brackets when a key is not declared but merely possible. With settings["depth"] the reader sees that depth may not exist. With settings.depth it looks like a known field.`,
        `noUnusedLocals and noUnusedParameters are matters of tidiness. Many teams leave these to the linter, because a build that fails on a half-written function is annoying while you are working.`
      ],
      analogy: `In a museum the label "copy after a lost original" tells you two things: this piece replaces another one, and somebody checked that the other one existed.`,
      wrongCode: `class Instrument {
  read(): number {
    return 0;
  }
}

export class Sonar extends Instrument {
  read(): number {
    return 42;
  }
}

const settings: Record<string, string> = { unit: "m" };
console.log(settings.unit);`,
      compilerError: `index.ts(8,3): error TS4114: This member must have an 'override' modifier because it overrides a member in the base class 'Instrument'.
index.ts(14,22): error TS4111: Property 'unit' comes from an index signature, so it must be accessed with ['unit'].`,
      code: `class Instrument {
  constructor(protected readonly offset: number) {}
  read(): number {
    return this.offset;
  }
}

class Sonar extends Instrument {
  override read(): number {
    return super.read() + 42;
  }
}

const settings: Record<string, string> = { unit: "m" };
console.log(new Sonar(0.5).read() + " " + settings["unit"]);`,
      compilerResult: `No errors.`,
      output: `42.5 m`,
      note: `The word override is erased. It costs nothing at runtime, and it needs no flag: you can write it in any project since TypeScript 4.3. The flag only makes it compulsory.`
    }
  ]
};
