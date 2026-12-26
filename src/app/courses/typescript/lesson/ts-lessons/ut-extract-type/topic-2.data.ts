import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. The conditional type behind Extract`,
  level: `intermediate`,
  paragraphs: [
    `The library definition is type Extract<T, U> = T extends U ? T : never. Read it like the ternary operator in JavaScript: if T fits U then T, otherwise never. The word extends has nothing to do with classes here. It asks the assignability question.`,
    `A ternary gives one answer, though, and Extract gives a filtered union. The missing piece is distribution. When the type before extends is a bare type parameter and you pass a union for it, TypeScript runs the condition once per member and joins the answers into a union.`,
    `never is the ideal answer for "drop this one". It is the type with no values, and adding it to a union changes nothing, just as adding zero changes no sum. A member that fails the test therefore leaves no trace in the result.`
  ],
  analogy: `A teacher asks "who has been to the sea?" She puts the question to each child, not to the class as one being. The children who say no simply stay seated, and nobody writes down a blank for them.`,
  diagram: `Extract<"tram" | "bus" | 7, string>

"tram" extends string ? "tram" : never   -->  "tram"
"bus"  extends string ? "bus"  : never   -->  "bus"
7      extends string ? 7      : never   -->  never
                                     union:   "tram" | "bus"`,
  wrongCode: `type MyExtract<T, U> = T extends U ? T : never;

type Line = "tram" | "bus" | 7 | 11;
type NamedLine = MyExtract<Line, string>;

const night: NamedLine = 7;`,
  compilerError: `index.ts(6,7): error TS2322: Type '7' is not assignable to type 'NamedLine'.`,
  code: `type MyExtract<T, U> = T extends U ? T : never;

type Line = "tram" | "bus" | 7 | 11;
type NamedLine = MyExtract<Line, string>;
type NumberedLine = Extract<Line, number>;

const stops: Record<NamedLine, number> = { tram: 18, bus: 31 };
const night: NumberedLine = 11;

console.log(stops.tram + stops.bus);
console.log(\`night line \${night}\`);`,
  compilerResult: `No errors.`,
  output: `49
night line 11`,
  note: `Swap the last two parts, T extends U ? never : T, and you have the opposite utility, Exclude.`,
  mistakes: [
    `Thinking of never as null or undefined. It is not a value. It means that no value is possible.`,
    `Writing the condition directly on a union instead of on a type parameter. Without a parameter there is no distribution.`
  ],
  edgeCases: [
    `Passing never as the first argument gives never. There are no members to ask, so the condition is not evaluated even once.`
  ],
  subsections: [
    {
      heading: `2.1 Distribution needs a bare type parameter`,
      level: `intermediate`,
      paragraphs: [
        `Watch what happens when the union is written in place. The condition is then evaluated once, for the union as a whole, and the answer is all or nothing. The same words inside a generic alias produce a filter.`,
        `Bare means that the parameter stands alone before extends. If it is wrapped, for instance in square brackets, the per-member behaviour is off. You will meet that trick deliberately used in the lesson on Exclude.`
      ],
      analogy: `"Is everybody here over eighteen?" gets one answer for the group. "Anyone over eighteen, please step forward" gets an answer per person. The question sounds similar and the result does not.`,
      wrongCode: `type Reply = "yes" | "no" | 0;
type Texts = Reply extends string ? Reply : never;

const answer: Texts = "yes";`,
      compilerError: `index.ts(4,7): error TS2322: Type 'string' is not assignable to type 'never'.`,
      code: `type Reply = "yes" | "no" | 0;

type KeepText<T> = T extends string ? T : never;
type Texts = KeepText<Reply>;

const answer: Texts = "yes";
const opposite: Record<Texts, Texts> = { yes: "no", no: "yes" };

console.log(opposite[answer]);`,
      compilerResult: `No errors.`,
      output: `no`,
      note: `Moving a condition into a small generic alias is a common fix when a conditional type unexpectedly gives never.`
    },
    {
      heading: `2.2 Taking part of the match with infer`,
      level: `advanced`,
      paragraphs: [
        `Extract returns the whole member. Sometimes you need only a piece of it, for example the unit inside a measurement type. Because you know the conditional form now, you can write the variation yourself: keep the shape of the test and return something other than T.`,
        `The keyword infer introduces a name for the part that matched. Everything else, including the disappearance of failed members, stays as in Extract.`
      ],
      analogy: `One helper collects all letters addressed to accounting. Another opens them and hands over just the invoices. Same letters selected, different thing delivered.`,
      wrongCode: `type Delivery = { via: "bike"; riders: string[] } | { via: "van"; plate: string } | "pickup";

type Via<T> = T extends { via: infer V } ? V : never;

const chosen: Via<Delivery> = "pickup";`,
      compilerError: `index.ts(5,7): error TS2322: Type '"pickup"' is not assignable to type '"bike" | "van"'.`,
      code: `type Delivery = { via: "bike"; riders: string[] } | { via: "van"; plate: string } | "pickup";

type Via<T> = T extends { via: infer V } ? V : never;
type Transported = Extract<Delivery, { via: string }>;

const costs: Record<Via<Delivery>, number> = { bike: 4, van: 9 };

function cost(delivery: Transported): number {
  return costs[delivery.via];
}

console.log(cost({ via: "van", plate: "TR-55" }), cost({ via: "bike", riders: ["Ola"] }));`,
      compilerResult: `No errors.`,
      output: `9 4`,
      note: `When all members have the property, Transported["via"] is shorter and does the same. Use infer when some members lack it, or when the part sits deeper.`
    }
  ]
};
