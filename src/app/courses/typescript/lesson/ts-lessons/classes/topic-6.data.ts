import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. How TypeScript compares classes`,
  level: `advanced`,
  paragraphs: [
    `Coming from C# or Java you would expect two classes with different names to be different types. TypeScript compares instances by their structure, like everything else. If the public members line up, an instance of one is accepted where the other is expected, and even a plain object literal is.`,
    `That is convenient in tests, where a small literal can stand in for a heavy class. It can also hide mistakes. A class with no members at all accepts nearly anything, because there is nothing to miss.`,
    `The rule changes as soon as a class has a private or protected member. Then the member must come from the same declaration, which means only that class and its subclasses fit. The private part acts as a fingerprint that no other code can copy, and the Access modifiers lesson shows how to use it on purpose.`
  ],
  analogy: `A coat check that only looks at the colour will give your black coat to anyone who asks for a black coat. One with numbered tokens will not, however similar the coats are.`,
  wrongCode: `class Voucher {
  private secret = "v-1";
  constructor(readonly value: number) {}
}

function redeem(voucher: Voucher): number {
  return voucher.value;
}

redeem({ value: 20 });`,
  compilerError: `index.ts(10,8): error TS2345: Argument of type '{ value: number; }' is not assignable to parameter of type 'Voucher'.
  Property 'secret' is missing in type '{ value: number; }' but required in type 'Voucher'.`,
  code: `class LoyaltyCard {
  constructor(readonly points: number) {}
}
class ParkingPermit {
  constructor(readonly points: number, readonly plate: string) {}
}

function discount(card: LoyaltyCard): number {
  return Math.floor(card.points / 100);
}

console.log(discount(new LoyaltyCard(250)));
console.log(discount(new ParkingPermit(900, "KX-22")));
console.log(discount({ points: 480 }));`,
  compilerResult: `No errors.`,
  output: `2
9
4`,
  note: `A parking permit buying a discount is probably a bug, and the compiler has no objection. Shape is all it looked at.`,
  mistakes: [
    `Assuming a parameter typed as a class is guaranteed to be an instanceof that class. A literal with matching members passes the checker and fails the runtime test.`,
    `Declaring empty classes as markers. An empty class type accepts strings, numbers and every object.`
  ],
  edgeCases: [
    `Static members and constructors take no part in the comparison of instances. Two classes with entirely different constructors can still have compatible instances.`
  ],
  subsections: [
    {
      heading: `6.1 Promising a shape with implements`,
      level: `beginner`,
      paragraphs: [
        `Adding implements after the class name asks the compiler to verify that instances satisfy an interface. The check happens at the class, so the error appears in the file where the member is missing, instead of in some distant call.`,
        `It is a check and nothing more. It does not copy members into the class, does not give parameters their types, and disappears from the output.`
      ],
      analogy: `Ticking "I have read the safety rules" on a form does not teach you the rules. It lets the instructor send you home at the gate instead of halfway up the wall.`,
      wrongCode: `interface Exportable {
  toCsv(): string;
}

class RainLog implements Exportable {
  constructor(readonly millimetres: number[]) {}
}`,
      compilerError: `index.ts(5,7): error TS2420: Class 'RainLog' incorrectly implements interface 'Exportable'.
  Property 'toCsv' is missing in type 'RainLog' but required in type 'Exportable'.`,
      code: `interface Exportable {
  toCsv(): string;
}

class RainLog implements Exportable {
  constructor(readonly millimetres: number[]) {}

  toCsv(): string {
    return this.millimetres.join(";");
  }
}

function save(source: Exportable): string {
  return \`saved: \${source.toCsv()}\`;
}

console.log(save(new RainLog([0, 4.5, 12])));`,
      compilerResult: `No errors.`,
      output: `saved: 0;4.5;12`,
      note: `You may list several interfaces separated by commas, while extends takes exactly one class.`
    },
    {
      heading: `6.2 Replacing a class with a literal in tests`,
      level: `advanced`,
      paragraphs: [
        `Structural comparison means a fake needs only the public members. When the original has private state, a literal no longer fits, and people start writing casts. A cleaner route is to let the function depend on the part it uses.`,
        `Pick helps here. It takes the public members you name and leaves the private ones behind, so the resulting type can be satisfied by a small object again.`
      ],
      analogy: `To rehearse a scene with a telephone you need something to hold to your ear. The prop does not have to contain a working circuit board.`,
      wrongCode: `class WeatherStation {
  private socket = "ws://roof";
  read(): number {
    return this.socket.length;
  }
}

function forecast(station: WeatherStation): string {
  return station.read() > 25 ? "hot" : "mild";
}

forecast({ read: () => 31 });`,
      compilerError: `index.ts(12,10): error TS2345: Argument of type '{ read: () => number; }' is not assignable to parameter of type 'WeatherStation'.
  Property 'socket' is missing in type '{ read: () => number; }' but required in type 'WeatherStation'.`,
      code: `class WeatherStation {
  private socket = "ws://roof";
  read(): number {
    return this.socket.length;
  }
}

function forecast(station: Pick<WeatherStation, "read">): string {
  return station.read() > 25 ? "hot" : "mild";
}

console.log(forecast(new WeatherStation()));
console.log(forecast({ read: () => 31 }));`,
      compilerResult: `No errors.`,
      output: `mild
hot`,
      note: `Private names never appear in keyof, which is why Pick and other mapped types drop them.`
    }
  ]
};
