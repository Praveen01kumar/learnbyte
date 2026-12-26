import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. private in daily use`,
  level: `beginner`,
  paragraphs: [
    `Make a member private if it is a detail of how the class does its work. Then you can rename it, change its type or remove it, and only one file is affected. The compiler guarantees that nobody else has used it.`,
    `Fields are the obvious candidates. As long as a field is public, any code can put any value of the right type into it. If it is private, all changes pass through methods, and those can check.`,
    `My rule is simple: start with private, and open up a member once someone needs it. The other direction hurts, because you have to find and change all uses first.`
  ],
  analogy: `You can rearrange your own desk drawer whenever you like. Rearrange the shared supply cupboard and people will be at your door by noon.`,
  wrongCode: `class ParkingGarage {
  private free = 120;

  enter(): boolean {
    return this.free > 0;
  }
}

const garage = new ParkingGarage();
garage.free = 5000;`,
  compilerError: `index.ts(10,8): error TS2341: Property 'free' is private and only accessible within class 'ParkingGarage'.`,
  code: `class ParkingGarage {
  private free: number;

  constructor(private readonly spaces: number) {
    this.free = spaces;
  }

  enter(): boolean {
    if (this.free === 0) {
      return false;
    }
    this.free -= 1;
    return true;
  }

  leave(): void {
    this.free = Math.min(this.free + 1, this.spaces);
  }
}

const garage = new ParkingGarage(1);
console.log(garage.enter(), garage.enter());
garage.leave();
garage.leave();
console.log(garage.enter(), garage.enter());`,
  compilerResult: `No errors.`,
  output: `true false
true false`,
  note: `leave was called twice for one car, and still there is only one space. The class corrected a caller's mistake because nobody can get past it.`,
  mistakes: [
    `Writing a private field and then a getter and a setter that pass everything through. That is a public field with more lines.`,
    `Making a member public just for a test. Better options follow further down.`
  ],
  edgeCases: [
    `With noUnusedLocals the compiler reports private members that are never read. For public members it cannot know, which is one more reason for private.`
  ],
  subsections: [
    {
      heading: `2.1 Private helper methods`,
      level: `beginner`,
      paragraphs: [
        `Private methods divide long public ones into named steps without offering these steps to the outside. Whoever reads the class sees at once what is meant for use and what is inner workings.`,
        `If a private method does not touch this at all, it might as well be a function in the same file that is not exported.`
      ],
      analogy: `The waiter brings you the dish. That somebody washed, chopped and seasoned in between does not appear on the menu.`,
      wrongCode: `class PlaylistName {
  private clean(text: string): string {
    return text.trim().toLowerCase();
  }

  format(text: string): string {
    return this.clean(text).replaceAll(" ", "_");
  }
}

console.log(new PlaylistName().clean("  Rainy Sunday "));`,
      compilerError: `index.ts(11,32): error TS2341: Property 'clean' is private and only accessible within class 'PlaylistName'.`,
      code: `class PlaylistName {
  private clean(text: string): string {
    return text.trim().toLowerCase();
  }

  private shorten(text: string): string {
    return text.length > 12 ? \`\${text.slice(0, 12)}~\` : text;
  }

  format(text: string): string {
    return this.shorten(this.clean(text)).replaceAll(" ", "_");
  }
}

const names = new PlaylistName();
console.log(names.format("  Rainy Sunday "));
console.log(names.format("Songs for long night drives"));`,
      compilerResult: `No errors.`,
      output: `rainy_sunday
songs_for_lo~`,
      note: `If a class accumulates ten private helpers, a second class is probably hiding among them.`
    },
    {
      heading: `2.2 Private means per class, not per object`,
      level: `intermediate`,
      paragraphs: [
        `Code inside the class may use the private members of every instance of this class, not only those of this. Many people expect otherwise. The rule is practical: comparing, merging and copying would be impossible without it.`,
        `The reason is that the modifier protects against other code, not against other objects. Whoever writes the class knows all its details anyway.`
      ],
      analogy: `Doctors in the same practice may read each other's patient files. The files are protected from the public, not from colleagues.`,
      wrongCode: `class VoteBox {
  private votes = 0;
  cast(): void {
    this.votes += 1;
  }
}

function merge(a: VoteBox, b: VoteBox): number {
  return a.votes + b.votes;
}`,
      compilerError: `index.ts(9,12): error TS2341: Property 'votes' is private and only accessible within class 'VoteBox'.
index.ts(9,22): error TS2341: Property 'votes' is private and only accessible within class 'VoteBox'.`,
      code: `class VoteBox {
  private votes = 0;

  cast(times = 1): this {
    this.votes += times;
    return this;
  }

  absorb(other: VoteBox): void {
    this.votes += other.votes;
    other.votes = 0;
  }

  isAheadOf(other: VoteBox): boolean {
    return this.votes > other.votes;
  }
}

const hall = new VoteBox().cast(40);
const school = new VoteBox().cast(55);
console.log(hall.isAheadOf(school));
hall.absorb(school);
console.log(hall.isAheadOf(school));`,
      compilerResult: `No errors.`,
      output: `false
true`,
      note: `If a function outside needs the private data of two objects, move it into the class as a method.`
    }
  ]
};
