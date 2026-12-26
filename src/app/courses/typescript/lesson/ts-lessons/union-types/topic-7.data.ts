import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `7. Size, simplification and performance`,
  level: `advanced`,
  paragraphs: [
    `Unions have a price in the checker. Comparing two unions means looking for a partner for each member, and assigning an object to a union of a hundred object types may mean a hundred comparisons. Literal unions are cheap, because the compiler keeps them in a quick lookup form.`,
    `To save work, the compiler simplifies. Literals disappear beside their wide type. In some situations, for example with the results of several return statements, it also removes an object type that is a subtype of another. That is why an inferred union may have fewer members than you expected.`,
    `There is a hard limit too. A template literal type or an intersection that would create more than 100,000 members stops with an error saying that the union is too complex to represent. Long before that, the editor becomes slow.`
  ],
  analogy: `A key ring with eight keys is handy. With eight hundred you own every key in town and stand in front of your own door until midnight.`,
  wrongCode: `type Digit = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
type PostCode = \`\${Digit}\${Digit}\${Digit}\${Digit}\${Digit}\`;

const code: PostCode = "50667";`,
  compilerError: `index.ts(2,17): error TS2590: Expression produces a union type that is too complex to represent.`,
  code: `type PostCode = string & { readonly __kind: "PostCode" };

function parsePostCode(text: string): PostCode | undefined {
  return /^\\d{5}$/.test(text) ? (text as PostCode) : undefined;
}

for (const text of ["50667", "5066", "5o667"]) {
  console.log(text, parsePostCode(text) === undefined ? "rejected" : "accepted");
}`,
  compilerResult: `No errors.`,
  output: `50667 accepted
5066 rejected
5o667 rejected`,
  note: `Use a union when a person could write out the list. For patterns with thousands of values, check at runtime and mark the result with a brand.`,
  mistakes: [
    `Generating a giant union because it is possible. Error messages list its members, and nobody reads them.`,
    `Listing the hundred object variants of an application in one type if each function only needs four of them.`
  ],
  edgeCases: [
    `A literal tag in every object variant speeds up the checker as well, since it can discard the members with another tag without comparing the rest.`
  ],
  subsections: [
    {
      heading: `7.1 Calling methods on a union`,
      level: `intermediate`,
      paragraphs: [
        `If every member has a method of the same name, you can call it, provided that the signatures are compatible. The compiler builds a combined signature. The parameters are intersected and the return types joined.`,
        `With parameters of conflicting types, such as push on string[] | number[], the combined parameter is never and no call is possible. Narrow the array first, or use the mixed array type.`
      ],
      analogy: `Two coffee machines have a start button in the same place. You can press it without knowing the model. If one takes capsules and the other takes beans, you do have to know before filling it.`,
      wrongCode: `function append(list: string[] | number[], entry: string): void {
  list.push(entry);
}`,
      compilerError: `index.ts(2,13): error TS2345: Argument of type 'string' is not assignable to parameter of type 'never'.`,
      code: `class Buzzer {
  play(times: number): string {
    return "bzz ".repeat(times).trim();
  }
}
class Bell {
  play(times: number, note = "ding"): number {
    return note.length * times;
  }
}

function alarm(device: Buzzer | Bell): string | number {
  return device.play(2);
}

console.log(alarm(new Buzzer()));
console.log(alarm(new Bell()));`,
      compilerResult: `No errors.`,
      output: `bzz bzz
8`,
      note: `If you often call the same method on all members, an interface that they all implement states the intention better than a union.`
    },
    {
      heading: `7.2 Unions and generics`,
      level: `advanced`,
      paragraphs: [
        `Compare two signatures: (a: string | number, b: string | number) and <T extends string | number>(a: T, b: T). The first allows a string and a number together. The second ties the two to the same T, though the compiler may infer a union for T if you ask for it explicitly.`,
        `Use a type parameter when types of the arguments, or of argument and result, are related. If there is no such relationship, the union alone is simpler and shows shorter errors.`
      ],
      analogy: `"Bring two shoes" is satisfied by a boot and a sandal. "Bring a pair" is not. The second sentence contains a relationship between the two.`,
      wrongCode: `function later<T extends string | number>(first: T, second: T): T {
  return first > second ? first : second;
}

console.log(later(9, "10:30"));`,
      compilerError: `index.ts(5,22): error TS2345: Argument of type '"10:30"' is not assignable to parameter of type '9'.`,
      code: `function later<T extends string | number>(first: T, second: T): T {
  return first > second ? first : second;
}

function describe(value: string | number): string {
  return typeof value === "string" ? \`text \${value}\` : \`number \${value}\`;
}

const hour: number = later(9, 14);
const day: string = later("2025-03-01" as string, "2025-02-27");
console.log(hour, day);
console.log(describe(hour), describe(day));`,
      compilerResult: `No errors.`,
      output: `14 2025-03-01
number 14 text 2025-03-01`,
      note: `describe gains nothing from a type parameter, since the input type does not appear in the result.`
    }
  ]
};
