import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `A validated percentage`,
    task: `Write a class Percentage whose constructor accepts a number from 0 to 100 and throws a RangeError for everything else, NaN included. Print a valid value and the message for an invalid one.`,
    hint: `Comparisons with NaN are always false. Phrase the check so that NaN ends up in the failing branch.`,
    solution: `class Percentage {
  readonly value: number;

  constructor(value: number) {
    if (!(value >= 0 && value <= 100)) {
      throw new RangeError(\`\${value} is not a percentage\`);
    }
    this.value = value;
  }
}

console.log(new Percentage(12.5).value);
for (const wrong of [140, Number.NaN]) {
  try {
    new Percentage(wrong);
  } catch (error) {
    console.log(error instanceof RangeError ? error.message : "unexpected");
  }
}`,
    expectedOutput: `12.5
140 is not a percentage
NaN is not a percentage`
  },
  {
    title: `Pass values up`,
    task: `Create a class Course with a title and a number of hours, and a subclass OnlineCourse that adds a url. The url must start with https, and that has to be checked before the parent constructor runs. Print the details of one course and the error for a bad url.`,
    hint: `Statements that do not touch this are allowed before super.`,
    solution: `class Course {
  constructor(readonly title: string, readonly hours: number) {}
}

class OnlineCourse extends Course {
  readonly url: string;

  constructor(title: string, hours: number, url: string) {
    if (!url.startsWith("https://")) {
      throw new Error(\`insecure address for \${title}\`);
    }
    super(title, hours);
    this.url = url;
  }
}

const knots = new OnlineCourse("Sailing knots", 3, "https://example.com/knots");
console.log(knots.title, knots.hours, knots.url);
try {
  new OnlineCourse("Star maps", 5, "http://example.com/stars");
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
    expectedOutput: `Sailing knots 3 https://example.com/knots
insecure address for Star maps`
  },
  {
    title: `A colour with two factories`,
    task: `Build a class RgbColor with a private constructor and the static factories fromHex and gray. fromHex returns undefined for text that is not six hexadecimal digits after a hash. Add a method css that returns the rgb(...) notation.`,
    hint: `Number.parseInt takes a second argument, the number base. Slice the text into pairs.`,
    solution: `class RgbColor {
  private constructor(readonly red: number, readonly green: number, readonly blue: number) {}

  static fromHex(hex: string): RgbColor | undefined {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) {
      return undefined;
    }
    const part = (start: number): number => Number.parseInt(hex.slice(start, start + 2), 16);
    return new RgbColor(part(1), part(3), part(5));
  }

  static gray(level: number): RgbColor {
    return new RgbColor(level, level, level);
  }

  css(): string {
    return \`rgb(\${this.red}, \${this.green}, \${this.blue})\`;
  }
}

console.log(RgbColor.fromHex("#ff8000")?.css());
console.log(RgbColor.fromHex("orange")?.css());
console.log(RgbColor.gray(90).css());`,
    expectedOutput: `rgb(255, 128, 0)
undefined
rgb(90, 90, 90)`
  },
  {
    title: `Inject the dice`,
    task: `Write a class BoardGameTurn that receives a function producing numbers from 1 to 6 and has a move method returning the sum of two throws. Throwing two equal numbers doubles the sum. Demonstrate it with a predictable sequence of throws.`,
    hint: `Build a small function that takes the next number from an array.`,
    solution: `type Dice = () => number;

function scripted(throws: number[]): Dice {
  let index = 0;
  return () => throws[index++ % throws.length];
}

class BoardGameTurn {
  constructor(private readonly dice: Dice) {}

  move(): number {
    const first = this.dice();
    const second = this.dice();
    const sum = first + second;
    return first === second ? sum * 2 : sum;
  }
}

const turn = new BoardGameTurn(scripted([2, 5, 4, 4]));
console.log(turn.move());
console.log(turn.move());`,
    expectedOutput: `7
16`
  }
];
