import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Who wins: written, inferred or default`,
  level: `intermediate`,
  paragraphs: [
    `For a function call there are up to five sources for a type argument. The compiler asks them in this order: an argument you wrote, evidence from the values you passed, evidence from the expected type, the default, the constraint. If none of them has an answer, the result is unknown.`,
    `So a default in a function is the second last resort, not a preference. As soon as a value mentions the type parameter, the default is out of the game. Many people expect that it at least has a say in the matter, for example by widening a literal. It does not.`,
    `In annotations the order is much shorter, since nothing is inferred there: written argument, otherwise the default, otherwise an error.`
  ],
  analogy: `The understudy knows the whole part. She goes on stage only if the lead does not appear, and if the lead does appear she has no influence on how the song is sung.`,
  wrongCode: `function chapterMark<Label = string>(label?: Label): { label: Label | "untitled" } {
  return { label: label ?? "untitled" };
}

const mark = chapterMark(3);
mark.label.trim();`,
  compilerError: `index.ts(6,12): error TS2339: Property 'trim' does not exist on type 'number | "untitled"'.
  Property 'trim' does not exist on type 'number'.`,
  code: `function chapterMark<Label = string>(label?: Label): { label: Label | "untitled" } {
  return { label: label ?? "untitled" };
}

const numbered = chapterMark(3);
const open = chapterMark();
open.label = "Interview";

console.log(numbered.label === "untitled" ? 0 : numbered.label + 1);
console.log(open.label.trim().length);`,
  compilerResult: `No errors.`,
  output: `4
9`,
  note: `open.label is string, thanks to the default. numbered.label is number | "untitled", because of the 3.`,
  mistakes: [
    `Using the default as a means of restricting. If only strings make sense, write extends string.`,
    `Testing a helper only without arguments. The interesting types appear when a value is passed.`
  ],
  edgeCases: [
    `Passing undefined explicitly is not the same as leaving the argument out. chapterMark(undefined) infers undefined for Label, and the default is not used.`
  ],
  subsections: [
    {
      heading: `3.1 The expected type comes before the default`,
      level: `intermediate`,
      paragraphs: [
        `If the result is assigned to an annotated variable, this annotation is taken as evidence. It outranks the default. In the example the function gives you strings by default, but an annotated target can request something else without any angle brackets.`,
        `For functions whose type parameter occurs only in the return type this remains a mere claim. So use the pattern only for containers that really are empty at the beginning.`
      ],
      analogy: `The bakery hands out white rolls unless told otherwise. If you hold out a bag printed "wholemeal", the assistant takes the hint.`,
      wrongCode: `function emptyShelf<Item = string>(): Set<Item> {
  return new Set<Item>();
}

const guests = emptyShelf();
guests.add(12);`,
      compilerError: `index.ts(6,12): error TS2345: Argument of type 'number' is not assignable to parameter of type 'string'.`,
      code: `function emptyShelf<Item = string>(): Set<Item> {
  return new Set<Item>();
}

const guests = emptyShelf();
guests.add("Ilse").add("Omar").add("Ilse");

const episodeIds: Set<number> = emptyShelf();
episodeIds.add(12).add(13);

console.log(guests.size, [...guests][1]);
console.log(Math.max(...episodeIds));`,
      compilerResult: `No errors.`,
      output: `2 Omar
13`,
      note: `The error for guests.add(12) mentions string, although string appears nowhere near the call. If a type seems to come out of thin air, look for a default at the declaration.`
    },
    {
      heading: `3.2 One written argument switches off inference`,
      level: `advanced`,
      paragraphs: [
        `Now for the trap that costs the most time. If a function has two parameters, the second with a default, you may write only the first. The second is then not inferred from the values. It gets the default, whatever you passed.`,
        `Without a default the compiler would have refused with TS2558 and asked for both. With a default the call compiles or fails with an error about a value, and the reason is hard to see.`
      ],
      analogy: `If you fill in one line of the order form by hand, the assistant puts the camera away and copies the remaining lines from the template. She does not look at your basket again.`,
      wrongCode: `function tagged<Tag extends string, Value = string>(tag: Tag, value: Value): { tag: Tag; value: Value } {
  return { tag, value };
}

tagged<"seconds">("seconds", 95);`,
      compilerError: `index.ts(5,30): error TS2345: Argument of type 'number' is not assignable to parameter of type 'string'.`,
      code: `function tagged<Tag extends string, Value = string>(tag: Tag, value: Value): { tag: Tag; value: Value } {
  return { tag, value };
}

const inferred = tagged("seconds", 95);
const complete = tagged<"seconds" | "minutes", number>("seconds", 95);

console.log(inferred.value + 5);
console.log(complete.tag, complete.value / 5);`,
      compilerResult: `No errors.`,
      output: `100
seconds 19`,
      note: `Write all arguments or none. A default on a parameter that is meant to be inferred is therefore usually a mistake in the signature.`
    }
  ]
};
