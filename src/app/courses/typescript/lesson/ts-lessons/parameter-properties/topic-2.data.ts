import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Mixing the shorthand with ordinary parameters and fields`,
  level: `beginner`,
  paragraphs: [
    `A constructor may contain both kinds of parameter. Use the shorthand for values you want to keep as they arrive, and a plain parameter for values that are only needed to compute something. The body then holds only the interesting work.`,
    `Fields that do not come from outside stay where they always were, above the constructor. A reader who opens the class finds two groups: what is given, and what the object manages by itself.`,
    `Inside the constructor body you can reach the value as stems or as this.stems. They hold the same thing at first. If the body changes one of them, the other does not follow.`
  ],
  analogy: `At a cooking course you bring an apron and keep it. The receipt you show at the door is looked at once and handed back. Both came in with you, only one of them stays in the kitchen.`,
  wrongCode: `class BreadBatch {
  readonly perLoaf: number;

  constructor(readonly loaves: number, totalFlour: number) {
    this.perLoaf = totalFlour / loaves;
  }

  flourLeft(used: number): number {
    return this.totalFlour - used;
  }
}`,
  compilerError: `index.ts(9,17): error TS2339: Property 'totalFlour' does not exist on type 'BreadBatch'.`,
  code: `class BreadBatch {
  readonly perLoaf: number;
  private baked = 0;

  constructor(readonly loaves: number, totalFlour: number) {
    this.perLoaf = Math.round(totalFlour / loaves);
  }

  bake(): string {
    this.baked += 1;
    return \`loaf \${this.baked}/\${this.loaves} with \${this.perLoaf} g flour\`;
  }
}

const batch = new BreadBatch(3, 1600);
console.log(batch.bake());
console.log(batch.bake());`,
  compilerResult: `No errors.`,
  output: `loaf 1/3 with 533 g flour
loaf 2/3 with 533 g flour`,
  note: `If a plain parameter ends up being needed in a method, add the modifier. That is a one-word change.`,
  mistakes: [
    `Adding private to every parameter by habit. A value used only in the constructor becomes a field that stays in memory and puzzles readers.`,
    `Reassigning the parameter in the body and expecting the field to change. The copy was made before the body started.`
  ],
  edgeCases: [
    `The compiler option noUnusedLocals reports a private parameter property that is never read. noUnusedParameters covers the plain ones.`
  ],
  subsections: [
    {
      heading: `2.1 Defaults and optional values`,
      level: `intermediate`,
      paragraphs: [
        `A parameter property can have a default, and it can be optional with a question mark. The default applies when the argument is missing or undefined, just as in any function. The field gets the resolved value, so with a default its type has no undefined in it.`,
        `An optional one gives you a field that may be undefined, and every use has to deal with that. When a sensible default exists, prefer it.`
      ],
      analogy: `Order a pizza without naming a size and you get a medium one. Nobody writes "size: unknown" on the ticket. For the delivery note, leaving the line empty is fine.`,
      wrongCode: `class PizzaOrder {
  constructor(readonly size = 30, readonly note?: string) {}

  shout(): string {
    return this.note.toUpperCase();
  }
}`,
      compilerError: `index.ts(5,12): error TS2532: Object is possibly 'undefined'.`,
      code: `class PizzaOrder {
  constructor(
    readonly topping: string,
    readonly size = 30,
    readonly note?: string,
  ) {}

  ticket(): string {
    const extra = this.note === undefined ? "" : \` (\${this.note})\`;
    return \`\${this.size} cm \${this.topping}\${extra}\`;
  }
}

console.log(new PizzaOrder("mushroom").ticket());
console.log(new PizzaOrder("onion", 40, "ring twice").ticket());
console.log(new PizzaOrder("olive", undefined, "no bell").ticket());`,
      compilerResult: `No errors.`,
      output: `30 cm mushroom
40 cm onion (ring twice)
30 cm olive (no bell)`,
      note: `Passing undefined to reach a later parameter works and reads badly. Two of those in a row suggest an options object.`
    },
    {
      heading: `2.2 When the value has to be checked or changed first`,
      level: `intermediate`,
      paragraphs: [
        `The generated assignment stores the raw argument. If you want a trimmed string or a clamped number, the shorthand gets in the way, because the unprocessed value has already landed in the field by the time your code runs.`,
        `Pure validation is fine: let the assignment happen and throw if the value is bad. The half-built object is discarded. For transformation, go back to a declared field and a plain parameter, so that the two never disagree.`
      ],
      analogy: `The post office can refuse a parcel that is too heavy after putting it on the scale. If parcels have to be repacked, that must happen before they go on the shelf.`,
      wrongCode: `class PlayerTag {
  constructor(readonly tag: string) {
    tag = tag.trim().toUpperCase();
  }
}

console.log(\`[\${new PlayerTag("  zed ").tag}]\`);`,
      compilerError: `No compiler error. At runtime:
[  zed ]`,
      code: `class PlayerTag {
  readonly tag: string;

  constructor(rawTag: string, readonly level: number) {
    if (!Number.isInteger(level) || level < 1) {
      throw new RangeError(\`level must be 1 or higher, got \${level}\`);
    }
    this.tag = rawTag.trim().toUpperCase();
  }
}

const player = new PlayerTag("  zed ", 4);
console.log(\`[\${player.tag}] level \${player.level}\`);
try {
  new PlayerTag("mo", 0);
} catch (error) {
  console.log(error instanceof RangeError ? error.message : "failed");
}`,
      compilerResult: `No errors.`,
      output: `[ZED] level 4
level must be 1 or higher, got 0`,
      note: `Naming the plain parameter rawTag makes it hard to mix up the cleaned value with the one that came in.`
    }
  ]
};
