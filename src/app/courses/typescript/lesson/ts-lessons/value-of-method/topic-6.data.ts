import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Symbol.toPrimitive and design choices`,
  level: `advanced`,
  paragraphs: [
    `Since ES2015 an object can take the whole conversion into its own hands. A method under the key Symbol.toPrimitive receives the hint and is used instead of valueOf and toString. That gives you different answers for "number", "string" and "default" in one place.`,
    `Type the parameter as the union of those three strings. The checker then verifies that your switch covers them all. Date has such a method already, which is why adding a date to text gives you text.`,
    `Is it a good idea in your own classes? Seldom. Implicit conversion hides work, and TypeScript blocks most of the places where it would be convenient. A pair of explicit methods is easier to find and to understand.`
  ],
  analogy: `An interpreter who knows both languages can answer for the visitor straight away. Without one, people first try English, then gestures.`,
  wrongCode: `class PumpReading {
  constructor(private readonly litres: number) {}
  [Symbol.toPrimitive](hint: "number" | "string" | "default"): number | string {
    return hint === "text" ? \`\${this.litres} l\` : this.litres;
  }
}`,
  compilerError: `index.ts(4,12): error TS2367: This comparison appears to be unintentional because the types '"string" | "number" | "default"' and '"text"' have no overlap.`,
  code: `type ConversionHint = "number" | "string" | "default";

class PumpReading {
  constructor(private readonly litres: number) {}
  [Symbol.toPrimitive](hint: ConversionHint): number | string {
    return hint === "string" ? \`\${this.litres.toFixed(1)} l\` : this.litres;
  }
}

const reading = new PumpReading(41.27);
console.log(\`\${reading}\`);
console.log(Number(reading) + 1);
console.log("pumped: " + reading);`,
  compilerResult: `No errors.`,
  output: `41.3 l
42.27
pumped: 41.27`,
  note: `The last line uses the hint default, so you get the plain number even though the result is text.`,
  mistakes: [
    `Implementing all three methods, valueOf, toString and Symbol.toPrimitive, with slightly different rules. Only the last one counts for conversions, and the other two mislead the reader.`,
    `Returning an object from Symbol.toPrimitive. There is no second attempt, the engine throws at once.`
  ],
  edgeCases: [
    `Conversions run code on each comparison. When sorting many thousand objects, extract the numbers once and sort those.`
  ],
  subsections: [
    {
      heading: `6.1 When units get lost`,
      level: `advanced`,
      paragraphs: [
        `valueOf throws away the unit. A Metres object and a Seconds object both turn into plain numbers, and Number(a) + Number(b) adds them happily. Structural typing makes it worse: two classes with the same public shape are interchangeable for the compiler.`,
        `A private field, or a literal tag property, makes the two classes different types. Comparisons between them are then rejected, and methods such as plus accept only their own kind.`
      ],
      analogy: `Thirty degrees outside, thirty people in the room. Once somebody has noted two thirties without a word next to them, the note is useless.`,
      wrongCode: `class Metres {
  readonly unit = "m";
  constructor(readonly amount: number) {}
  plus(other: Metres): Metres {
    return new Metres(this.amount + other.amount);
  }
}

class Seconds {
  readonly unit = "s";
  constructor(readonly amount: number) {}
}

new Metres(100).plus(new Seconds(12));`,
      compilerError: `index.ts(14,22): error TS2345: Argument of type 'Seconds' is not assignable to parameter of type 'Metres'.
  Property 'plus' is missing in type 'Seconds' but required in type 'Metres'.`,
      code: `class Metres {
  readonly unit = "m";
  constructor(readonly amount: number) {}
  plus(other: Metres): Metres {
    return new Metres(this.amount + other.amount);
  }
  valueOf(): number {
    return this.amount;
  }
  toString(): string {
    return \`\${this.amount} \${this.unit}\`;
  }
}

const rope = new Metres(100).plus(new Metres(25.5));
console.log(\`\${rope}\`, rope.valueOf());`,
      compilerResult: `No errors.`,
      output: `125.5 m 125.5`,
      note: `Named operations such as plus keep the unit in the type system. valueOf is the exit from it, so use it at the very end.`
    },
    {
      heading: `6.2 valueOf, a getter or a named method`,
      level: `intermediate`,
      paragraphs: [
        `Three ways lead to the raw number, and they differ in how visible they are. valueOf is a protocol of the language: useful for comparisons, invisible in the calling code. A public readonly field or a getter is plain and searchable. A named method such as inMinutes() can offer several units and leaves no doubt.`,
        `A sensible division: named methods for people, valueOf only as an addition when objects of the class are compared or sorted often.`
      ],
      analogy: `A house can have a doorbell, a sign with the family name and a window through which you can look. Visitors should not have to rely on the window.`,
      code: `class ParkingTime {
  constructor(private readonly seconds: number) {}

  inMinutes(): number {
    return this.seconds / 60;
  }
  inHours(): number {
    return this.seconds / 3600;
  }
  valueOf(): number {
    return this.seconds;
  }
}

const morning = new ParkingTime(5400);
const evening = new ParkingTime(2700);

console.log(morning.inMinutes(), evening.inHours());
console.log(morning > evening ? "morning was longer" : "evening was longer");`,
      compilerResult: `No errors.`,
      output: `90 0.75
morning was longer`,
      note: `Document the unit of valueOf in a comment. The signature says number, and nobody can guess seconds from that.`
    }
  ]
};
