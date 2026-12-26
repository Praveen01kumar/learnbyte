import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. What this means in a static method`,
  level: `beginner`,
  paragraphs: [
    `In a static method this is whatever stands before the dot in the call, just like in any method. For Recipe.scale(...) that is the class Recipe. You can use this to reach other statics, or write the class name out.`,
    `The two spellings differ once subclasses are involved. The class name always means that class. this means the class on which the method was called, which may be a subclass with its own settings. Pick the class name when you want exactly one shared value, and this when children should be able to change it.`,
    `The type of this in a static method is typeof Recipe. That is why this.maxServings is checked and instance fields are not offered.`
  ],
  analogy: `"Our house rules" printed in a franchise manual mean the rules of whichever restaurant you are standing in. "The rules of the Main Street branch" mean one set, no matter where you read the sentence.`,
  wrongCode: `class Recipe {
  static maxServings = 12;
  servings = 4;

  static fits(): boolean {
    return this.servings <= this.maxServings;
  }
}`,
  compilerError: `index.ts(6,17): error TS2339: Property 'servings' does not exist on type 'typeof Recipe'.`,
  code: `class Recipe {
  static maxServings = 12;

  static clampByThis(servings: number): number {
    return Math.min(servings, this.maxServings);
  }

  static clampByName(servings: number): number {
    return Math.min(servings, Recipe.maxServings);
  }
}

class CanteenRecipe extends Recipe {
  static override maxServings = 200;
}

console.log(Recipe.clampByThis(50), Recipe.clampByName(50));
console.log(CanteenRecipe.clampByThis(50), CanteenRecipe.clampByName(50));`,
  compilerResult: `No errors.`,
  output: `12 12
50 12`,
  note: `Same call, two answers for the subclass. Neither is a bug, provided you chose it on purpose.`,
  mistakes: [
    `Assuming that this in a static method is an instance. There is none.`,
    `Mixing this.limit and Recipe.limit in one class without a reason. Readers will search for the difference.`
  ],
  edgeCases: [
    `typescript-eslint has rules that flag classes with only static members (no-extraneous-class) and methods that never use this (class-methods-use-this).`
  ],
  subsections: [
    {
      heading: `2.1 Detached statics lose this`,
      level: `intermediate`,
      paragraphs: [
        `Pass a static method as a callback and it is called without anything before the dot. In a class body, this is then undefined, and the first access throws. TypeScript does not object, because by default it does not track this for ordinary methods.`,
        `Statics that refer to the class by name are immune, and so are arrow functions around the call. If a method depends on this and is likely to be passed around, declare a this parameter. The compiler then rejects a detached call with TS2684.`
      ],
      analogy: `"Ask at reception" is clear inside the building. The same note found on the street is not, because nobody knows which building is meant.`,
      wrongCode: `class PlateReader {
  static prefix = "NO-";
  static read(text: string): string {
    return this.prefix + text.toUpperCase();
  }
}

console.log(["ab 123", "cd 456"].map(PlateReader.read));`,
      compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'prefix')`,
      code: `class PlateReader {
  static prefix = "NO-";

  static read(this: typeof PlateReader, text: string): string {
    return this.prefix + text.toUpperCase();
  }

  static readSafely(text: string): string {
    return PlateReader.prefix + text.toUpperCase();
  }
}

console.log(["ab 123", "cd 456"].map((text) => PlateReader.read(text)));
console.log(["ef 789"].map(PlateReader.readSafely));`,
      compilerResult: `No errors.`,
      output: `[ 'NO-AB 123', 'NO-CD 456' ]
[ 'NO-EF 789' ]`,
      note: `Some built-in statics depend on this too: Promise.resolve throws when it is called without Promise in front.`
    },
    {
      heading: `2.2 Static and instance methods working as a pair`,
      level: `intermediate`,
      paragraphs: [
        `A class sometimes offers the same operation in two forms. The instance form reads naturally, first.isBefore(second). The static form can be handed to sort or reduce. Implement the logic once and let the other form call it.`,
        `Both may have the same name, since they live in different places. I would still choose two names. Autocomplete shows them in different lists, and people reading quickly will mix them up.`
      ],
      analogy: `"Is this bag heavier than yours?" is one way to ask. "Which of these two is heavier?" is the other. There is one pair of scales behind both.`,
      wrongCode: `class AppVersion {
  constructor(readonly major: number, readonly minor: number) {}

  static compare(a: AppVersion, b: AppVersion): number {
    return a.major - b.major || a.minor - b.minor;
  }

  isBefore(other: AppVersion): boolean {
    return compare(this, other) < 0;
  }
}`,
      compilerError: `index.ts(9,12): error TS2662: Cannot find name 'compare'. Did you mean the static member 'AppVersion.compare'?`,
      code: `class AppVersion {
  constructor(readonly major: number, readonly minor: number) {}

  static compare(a: AppVersion, b: AppVersion): number {
    return a.major - b.major || a.minor - b.minor;
  }

  isBefore(other: AppVersion): boolean {
    return AppVersion.compare(this, other) < 0;
  }

  toString(): string {
    return \`\${this.major}.\${this.minor}\`;
  }
}

const releases = [new AppVersion(2, 0), new AppVersion(1, 10), new AppVersion(1, 9)];
console.log([...releases].sort(AppVersion.compare).join(" < "));
console.log(new AppVersion(1, 9).isBefore(new AppVersion(1, 10)));`,
      compilerResult: `No errors.`,
      output: `1.9 < 1.10 < 2.0
true`,
      note: `The bare name compare is not found in the wrong version. Unlike in Java, statics always need a prefix, even inside their own class.`
    }
  ]
};
