import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. A property that runs code`,
  level: `beginner`,
  paragraphs: [
    `Put get in front of a method without parameters and callers use it without parentheses. Put set in front of a method with exactly one parameter and it runs whenever somebody assigns to that name. Together they form one property as far as the type system is concerned.`,
    `The value has to live somewhere, usually in a private field with a different name. This is called the backing field. Many projects write it with a leading underscore, others use a #private field. What matters is that it is not the name of the accessor itself.`,
    `JavaScript stores the pair as one entry on the prototype of the class, containing two functions. When you read player.volume, the engine finds that entry and calls the first function with this set to player. An assignment calls the second.`
  ],
  analogy: `A light dimmer on the wall looks like a simple knob. Behind the plate there is electronics that refuses to go beyond the safe range. You turn the knob, and nobody asks you to call the electronics by name.`,
  wrongCode: `class AudioPlayer {
  private level = 40;

  get volume(): number {
    return this.level;
  }

  set volume(value: number) {
    this.level = Math.min(Math.max(value, 0), 100);
  }
}

const player = new AudioPlayer();
player.volume(70);`,
  compilerError: `index.ts(14,8): error TS2349: This expression is not callable.
  Type 'Number' has no call signatures.`,
  code: `class AudioPlayer {
  private level = 40;

  get volume(): number {
    return this.level;
  }

  set volume(value: number) {
    this.level = Math.min(Math.max(value, 0), 100);
  }
}

const player = new AudioPlayer();
player.volume = 130;
console.log(player.volume);
player.volume -= 25;
console.log(player.volume);`,
  compilerResult: `No errors.`,
  output: `100
75`,
  note: `The -= line calls both functions: first the getter, then the setter with the result.`,
  mistakes: [
    `Returning this.volume inside get volume. The getter calls itself until the stack is full and you get a RangeError.`,
    `Calling the property with parentheses, or forgetting them on a real method. The first is a compile error, the second hands you a function.`
  ],
  edgeCases: [
    `A setter has no return value, and TypeScript rejects a return type annotation on it with TS1095.`
  ],
  subsections: [
    {
      heading: `1.1 Getters for values you can calculate`,
      level: `beginner`,
      paragraphs: [
        `If a value follows from other fields, storing it is a risk, because it can go stale. A getter calculates it at the moment of reading, so it is always in step with its sources.`,
        `Good candidates are cheap and have no side effects: a full name, an area, a flag such as isEmpty. A reader expects that reading a property twice in a row gives the same answer and changes nothing.`
      ],
      analogy: `The clock shows "ten minutes to closing". Nobody prints that sentence on paper every minute, it follows from the time and the closing hour whenever somebody looks.`,
      wrongCode: `class PhotoPrint {
  area: number;
  constructor(public widthCm: number, public heightCm: number) {
    this.area = widthCm * heightCm;
  }
}

const print = new PhotoPrint(30, 20);
print.widthCm = 60;
console.log(print.area);`,
      compilerError: `No compiler error. At runtime:
600`,
      code: `class PhotoPrint {
  constructor(public widthCm: number, public heightCm: number) {}

  get area(): number {
    return this.widthCm * this.heightCm;
  }

  get isLandscape(): boolean {
    return this.widthCm > this.heightCm;
  }
}

const print = new PhotoPrint(20, 30);
console.log(print.area, print.isLandscape);
print.widthCm = 60;
console.log(print.area, print.isLandscape);`,
      compilerResult: `No errors.`,
      output: `600 false
1800 true`,
      note: `Name getters like nouns or yes-no questions. calculateArea with parentheses says "I do work", area says "I am a fact".`
    },
    {
      heading: `1.2 Setters that check or tidy up`,
      level: `beginner`,
      paragraphs: [
        `A setter is the gate for one property. It can clamp, trim, or reject. Rejecting means throwing, since a setter has no way of returning a result to the person who wrote the assignment.`,
        `Use the setter in the constructor too. Assign to this.nickname and not to the backing field, and the rule covers the initial value as well. TypeScript wants to see the backing field initialised, so give it a starting value.`
      ],
      analogy: `A turnstile lets you through if your ticket is valid and stays shut if it is not. It does not hand you a letter explaining the decision, it just does not turn.`,
      wrongCode: `class ChatUser {
  private current = "";

  set nickname(value: string): boolean {
    this.current = value.trim();
    return true;
  }
}`,
      compilerError: `index.ts(4,7): error TS1095: A 'set' accessor cannot have a return type annotation.
index.ts(6,5): error TS2408: Setters cannot return a value.`,
      code: `class ChatUser {
  private current = "";

  constructor(nickname: string) {
    this.nickname = nickname;
  }

  get nickname(): string {
    return this.current;
  }

  set nickname(value: string) {
    const clean = value.trim();
    if (clean.length < 2) {
      throw new RangeError(\`nickname too short: "\${clean}"\`);
    }
    this.current = clean;
  }
}

const user = new ChatUser("  mirela ");
console.log(\`[\${user.nickname}]\`);
try {
  user.nickname = " x ";
} catch (error) {
  console.log(error instanceof RangeError ? error.message : "failed");
}
console.log(\`[\${user.nickname}]\`);`,
      compilerResult: `No errors.`,
      output: `[mirela]
nickname too short: "x"
[mirela]`,
      note: `After a rejected write the old value is still there. Validate first, assign last.`
    }
  ]
};
