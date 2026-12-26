import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. When Extract gives you never or too much`,
  level: `advanced`,
  paragraphs: [
    `Extract does not check that your second argument makes sense. Any type is allowed there, and a pattern that matches nothing yields never. A parameter of type never accepts no argument, an array of never accepts only the empty array, and the error appears wherever somebody first tries to use it.`,
    `Three causes account for most cases. The pattern contains a typo or an outdated tag. The member is wider than the pattern, for example a tag typed as string. Or one variant covers several tags at once, so that it does not fit a pattern with just one of them.`,
    `The last one is subtle. A variant tagged "png" | "jpg" is not assignable to a pattern tagged "png", because it might be a jpg. Extract tests whole members and never splits them.`
  ],
  analogy: `You ask a shop for a pan with a glass lid. They have a set described as "lid of glass or steel". The clerk says no, because the box he would hand you might contain the steel one.`,
  wrongCode: `type Upload =
  | { format: "png" | "jpg"; width: number }
  | { format: "pdf"; pages: number };

type PngUpload = Extract<Upload, { format: "png" }>;

const icon: PngUpload = { format: "png", width: 64 };`,
  compilerError: `index.ts(7,7): error TS2322: Type '{ format: string; width: number; }' is not assignable to type 'never'.`,
  code: `type Upload =
  | { format: "png" | "jpg"; width: number }
  | { format: "pdf"; pages: number };

type PictureUpload = Extract<Upload, { format: "png" | "jpg" }>;
type PngUpload = PictureUpload & { format: "png" };

const icon: PngUpload = { format: "png", width: 64 };

function thumbnail(picture: PictureUpload): string {
  return \`\${picture.format} at \${Math.min(picture.width, 128)}px\`;
}

console.log(thumbnail(icon), "/", thumbnail({ format: "jpg", width: 900 }));`,
  compilerResult: `No errors.`,
  output: `png at 64px / jpg at 128px`,
  note: `Extract first, intersect second. The pattern has to be at least as wide as the member, and the intersection then narrows the tag.`,
  mistakes: [
    `Reacting to a never by adding an assertion at the call. The type is telling you that the pattern is wrong.`,
    `Extracting from a union whose tag is typed as string. No literal pattern can match such a member.`
  ],
  edgeCases: [
    `Extract on a very large union, say hundreds of generated message types, is evaluated member by member. One use is cheap. Nesting it inside other mapped types multiplies the work.`
  ],
  subsections: [
    {
      heading: `6.1 A strict version that rejects typos`,
      level: `advanced`,
      paragraphs: [
        `For plain literals you can have the compiler verify the second argument. Constrain it with extends T, so that only members of the source union are accepted. The behaviour of a correct call does not change.`,
        `It suits unions of strings and numbers. For object patterns the constraint is too tight, because a pattern such as { kind: "leak" } lacks the other fields. Use the tag-based helper from earlier there.`
      ],
      analogy: `Two ways to order from a menu: call out anything and see whether food arrives, or tick a printed line. With the second, an impossible order cannot leave the table.`,
      wrongCode: `type StrictExtract<T, U extends T> = Extract<T, U>;

type Weekday = "mon" | "tue" | "wed" | "thu" | "fri";

type Silent = Extract<Weekday, "mon" | "tues">;
type Checked = StrictExtract<Weekday, "mon" | "tues">;`,
      compilerError: `index.ts(6,39): error TS2344: Type '"mon" | "tues"' does not satisfy the constraint 'Weekday'.
  Type '"tues"' is not assignable to type 'Weekday'. Did you mean '"tue"'?`,
      code: `type StrictExtract<T, U extends T> = Extract<T, U>;

type Weekday = "mon" | "tue" | "wed" | "thu" | "fri";
type MarketDay = StrictExtract<Weekday, "tue" | "fri">;

const stalls: Record<MarketDay, number> = { tue: 14, fri: 32 };

for (const [day, count] of Object.entries(stalls)) {
  console.log(day, count);
}`,
      compilerResult: `No errors.`,
      output: `tue 14
fri 32`,
      note: `Silent is just "mon" and nothing warns you that "tues" was ignored. Partial matches are harder to notice than a complete never.`
    },
    {
      heading: `6.2 Extract inside a generic function`,
      level: `advanced`,
      paragraphs: [
        `While K is still open, Extract<Message, { kind: K }> cannot be calculated. TypeScript postpones it, and until then it knows little about the result. You can pass such a value on, but you cannot build one from an object literal.`,
        `That is why factory functions with this return type refuse to compile. Take the payload as a typed parameter instead, or let the caller pass the finished member, which is then checked at the call where K is known.`
      ],
      analogy: `A form reads "enclose the document that belongs to your case type". The post room cannot prepare the envelope in advance, since it does not know the case. The applicant can, because she knows hers.`,
      wrongCode: `type Message =
  | { kind: "text"; body: string }
  | { kind: "location"; lat: number };

function make<K extends Message["kind"]>(kind: K): Extract<Message, { kind: K }> {
  return { kind: "text", body: "" };
}`,
      compilerError: `index.ts(6,3): error TS2322: Type '{ kind: "text"; body: string; }' is not assignable to type 'Extract<{ kind: "text"; body: string; }, { kind: K; }> | Extract<{ kind: "location"; lat: number; }, { kind: K; }>'.
  Type '{ kind: "text"; body: string; }' is not assignable to type 'Extract<{ kind: "location"; lat: number; }, { kind: K; }>'.`,
      code: `type Message =
  | { kind: "text"; body: string }
  | { kind: "location"; lat: number };

type MessageOf<K extends Message["kind"]> = Extract<Message, { kind: K }>;

const samples: { [K in Message["kind"]]: MessageOf<K> } = {
  text: { kind: "text", body: "on my way" },
  location: { kind: "location", lat: 59.9 },
};

function sample<K extends Message["kind"]>(kind: K): MessageOf<K> {
  return samples[kind];
}

console.log(sample("text").body);
console.log(sample("location").lat.toFixed(2));`,
      compilerResult: `No errors.`,
      output: `on my way
59.90`,
      note: `A lookup in a mapped object is the friend of generic code. The checker can relate samples[kind] to MessageOf<K> without knowing K.`
    }
  ]
};
