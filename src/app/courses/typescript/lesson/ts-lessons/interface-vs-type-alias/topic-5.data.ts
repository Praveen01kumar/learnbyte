import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Where the same shape behaves differently`,
  level: `advanced`,
  paragraphs: [
    `So far each difference was visible in the syntax. The next one is not, and it costs people an afternoon the first time. An alias for an object type can be assigned to a type with an index signature. An interface with the very same members cannot.`,
    `Why? Merging. The compiler can see that every property of the alias is a string, and since nobody can add to it, it concludes that the whole thing is a dictionary of strings. For an interface it refuses to draw that conclusion, because another declaration might add a property of a different type later. The rule goes under the name implicit index signature.`,
    `You will meet this when you pass your own typed objects to functions that accept Record<string, string> or similar: query string builders, translation functions, loggers, header helpers.`
  ],
  analogy: `A sealed box with ten apples in it can be sold as "a box of apples". A box with an open lid cannot, because somebody may still drop in a pear.`,
  wrongCode: `interface HikeQuery {
  region: string;
  level: string;
}

function toQueryString(params: Record<string, string>): string {
  return Object.entries(params).map(([key, value]) => \`\${key}=\${value}\`).join("&");
}

const query: HikeQuery = { region: "alps", level: "easy" };
toQueryString(query);`,
  compilerError: `index.ts(11,15): error TS2345: Argument of type 'HikeQuery' is not assignable to parameter of type 'Record<string, string>'.
  Index signature for type 'string' is missing in type 'HikeQuery'.`,
  code: `type HikeQuery = {
  region: string;
  level: string;
};

function toQueryString(params: Record<string, string>): string {
  return Object.entries(params).map(([key, value]) => \`\${key}=\${value}\`).join("&");
}

const query: HikeQuery = { region: "alps", level: "easy" };
console.log(toQueryString(query));`,
  compilerResult: `No errors. One keyword changed, and the call is accepted.`,
  output: `region=alps&level=easy`,
  note: `The message "Index signature for type 'string' is missing" next to an interface name is the fingerprint of this rule.`,
  mistakes: [
    `Adding [key: string]: string to the interface to silence the error. From then on every typo in a property name is accepted.`,
    `Casting at each call site. It works until a property with another type is added, and the cast hides exactly that.`
  ],
  edgeCases: [
    `The rule applies to a target such as Record<string, unknown> as well. A target of type object has no index signature and accepts both forms.`
  ],
  subsections: [
    {
      heading: `5.1 Ways around the missing index signature`,
      level: `advanced`,
      paragraphs: [
        `Changing the keyword is one fix, but the interface may belong to a library. On the caller's side you can spread the object into a new literal: { ...query } has an anonymous type without an open door, and passes.`,
        `On the receiving side the better design is often to avoid the index signature. If the function only reads the entries, make it generic with a mapped constraint, or accept object and let Object.entries do the reading. Your callers will not need to know about any of this.`
      ],
      analogy: `The box with the open lid can be repacked into a sealed one before it is weighed. Or the shop decides that weighing does not require a sealed box in the first place.`,
      wrongCode: `interface CheeseLabels {
  brie: string;
  gouda: string;
}

function longest(labels: { [key: string]: string }): number {
  return Math.max(...Object.values(labels).map((label) => label.length));
}

const labels: CheeseLabels = { brie: "soft and white", gouda: "firm" };
longest(labels);`,
      compilerError: `index.ts(11,9): error TS2345: Argument of type 'CheeseLabels' is not assignable to parameter of type '{ [key: string]: string; }'.
  Index signature for type 'string' is missing in type 'CheeseLabels'.`,
      code: `interface CheeseLabels {
  brie: string;
  gouda: string;
}

function longest(labels: { [key: string]: string }): number {
  return Math.max(...Object.values(labels).map((label) => label.length));
}
function shortest<T extends Record<keyof T, string>>(labels: T): number {
  const lengths = Object.values<string>(labels).map((label) => label.length);
  return Math.min(...lengths);
}

const labels: CheeseLabels = { brie: "soft and white", gouda: "firm" };
console.log(longest({ ...labels }));
console.log(shortest(labels));`,
      compilerResult: `No errors.`,
      output: `14
4`,
      note: `Record<keyof T, string> says "every key that T has holds a string" without claiming anything about other keys. That is what most dictionary parameters really mean.`
    },
    {
      heading: `5.2 Names in error messages and hovers`,
      level: `intermediate`,
      paragraphs: [
        `An interface always appears under its name. An alias for an object type usually does too. Aliases for primitives and results of computed types are less predictable: the compiler often prints what is behind the name, because by the time of the error the label has been left behind.`,
        `For long unions the distinction is noticeable in the editor. Hovering over an interface shows the name and leaves it at that, while hovering over an alias unfolds its definition. Which of those you prefer depends on whether you know the codebase already.`
      ],
      analogy: `On the phone, "Mrs. Adeyemi from accounting" is better than a description of her coat. When you have never met her, the description helps more.`,
      wrongCode: `type Cents = number;
interface Fare {
  zone: number;
}

const single: Cents = "2.80";
const fare: Fare = "zone 3";`,
      compilerError: `index.ts(6,7): error TS2322: Type 'string' is not assignable to type 'number'.
index.ts(7,7): error TS2322: Type 'string' is not assignable to type 'Fare'.`,
      code: `type Cents = number;
interface Fare {
  zone: number;
  price: Cents;
}

const fares: Fare[] = [
  { zone: 1, price: 280 },
  { zone: 3, price: 460 },
];

function priceTag(price: Cents): string {
  return (price / 100).toFixed(2);
}

console.log(fares.map((fare) => \`zone \${fare.zone}: \${priceTag(fare.price)}\`).join(", "));`,
      compilerResult: `No errors.`,
      output: `zone 1: 2.80, zone 3: 4.60`,
      note: `In the wrong version the first message talks about number and never mentions Cents. The second one names Fare. If you want people to see a domain name in errors, put it on an object type.`
    }
  ]
};
