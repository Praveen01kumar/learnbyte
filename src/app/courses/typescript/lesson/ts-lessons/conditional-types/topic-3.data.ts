import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Distribution over unions`,
  level: `intermediate`,
  paragraphs: [
    `Give a union to a conditional type and, under one condition, it does not ask the question once. It asks once per member and glues the answers together with |. The condition is that the checked type, the part left of extends, is a naked type parameter: just T, not T[] or { value: T }.`,
    `This has a visible effect on shapes. ListOf<string | number> becomes string[] | number[], two separate list types, and not a list with mixed contents. Which of the two you want depends on the problem, so it pays to know which one you are writing.`,
    `Distribution happens at the moment the type argument is filled in. Writing the union directly on the left side without a parameter does not trigger it.`
  ],
  analogy: `A form asks "are you a member?" and a family of four hands it in. The clerk gives it back and wants four forms.`,
  wrongCode: `type ListOf<T> = T extends string | number ? T[] : never;

const lockerCodes: ListOf<string | number> = ["A7", 12];`,
  compilerError: `index.ts(3,7): error TS2322: Type '(string | number)[]' is not assignable to type 'string[] | number[]'.
  Type '(string | number)[]' is not assignable to type 'string[]'.
    Type 'string | number' is not assignable to type 'string'.
      Type 'number' is not assignable to type 'string'.`,
  code: `type ListOf<T> = T extends string | number ? T[] : never;
type MixedListOf<T> = [T] extends [string | number] ? T[] : never;

const byName: ListOf<string | number> = ["A7", "B2"];
const byNumber: ListOf<string | number> = [12, 14];
const mixed: MixedListOf<string | number> = ["A7", 12];

console.log(byName.length + byNumber.length + mixed.length);`,
  compilerResult: `No errors.`,
  output: `6`,
  note: `Any time a result looks like X | Y where you expected one answer, ask whether you fed in a union.`,
  mistakes: [
    `Testing a helper with single types only. The union case behaves differently and shows up later in real use.`,
    `Wrapping in brackets by reflex. Filters depend on distribution, and brackets break them.`
  ],
  edgeCases: [
    `Object types with a union inside do not distribute. { status: "open" | "closed" } is one object type, not a union of two.`
  ],
  subsections: [
    {
      heading: `3.1 Filter a union by answering never`,
      level: `intermediate`,
      paragraphs: [
        `A union has no room for never. If the condition answers never for a member, that member disappears from the joined result. So a filter is a conditional type that returns T for the members you keep and never for the rest.`,
        `The standard library has Extract and Exclude for the simple cases. Your own version is useful when the test is a pattern, as in the example, or when a named alias tells the reader what the filter means.`
      ],
      analogy: `Pass a bowl of mixed nuts around a table where everyone takes out the hazelnuts. Nobody replaces them with an empty shell, they are just gone.`,
      wrongCode: `type CameraEvent = "photo:taken" | "photo:deleted" | "lens:changed" | "battery:low";
type PhotoEvent<E> = E extends \`photo:\${string}\` ? E : never;

const last: PhotoEvent<CameraEvent> = "battery:low";`,
      compilerError: `index.ts(4,7): error TS2322: Type '"battery:low"' is not assignable to type '"photo:taken" | "photo:deleted"'.`,
      code: `type CameraEvent = "photo:taken" | "photo:deleted" | "lens:changed" | "battery:low";
type PhotoEvent<E> = E extends \`photo:\${string}\` ? E : never;

function isPhotoEvent(event: CameraEvent): event is PhotoEvent<CameraEvent> {
  return event.startsWith("photo:");
}

const history: CameraEvent[] = ["lens:changed", "photo:taken", "battery:low", "photo:deleted"];
const photos: PhotoEvent<CameraEvent>[] = history.filter(isPhotoEvent);
console.log(photos);`,
      compilerResult: `No errors.`,
      output: `[ 'photo:taken', 'photo:deleted' ]`,
      note: `Type filter and runtime filter are two separate things that must agree. Put them side by side, as here, so a change to one reminds you of the other.`
    },
    {
      heading: `3.2 Ask about the union as a whole`,
      level: `advanced`,
      paragraphs: [
        `Sometimes the question is about the set, for example whether every allowed value is a string. Distribution would answer per member. Wrap both sides in a one-element tuple and the parameter is no longer naked, so the compiler compares [A | B] with [C] in one step.`,
        `The bracket trick is a convention, not special syntax. Any wrapper works, and the tuple is popular because it is short.`
      ],
      analogy: `"Can this group sit at the round table?" is a different question from asking each guest whether they would fit on a chair.`,
      wrongCode: `type Storage<T> = T extends string ? "text column" : "json column";

const answers: Storage<string | number> = "mixed";`,
      compilerError: `index.ts(3,7): error TS2322: Type '"mixed"' is not assignable to type '"text column" | "json column"'.`,
      code: `type StoragePerMember<T> = T extends string ? "text column" : "json column";
type StorageForAll<T> = [T] extends [string] ? "text column" : "json column";

const either: StoragePerMember<string | number>[] = ["text column", "json column"];
const whole: StorageForAll<string | number> = "json column";
const onlyText: StorageForAll<"red" | "blue"> = "text column";

console.log(either.length, whole, onlyText);`,
      compilerResult: `No errors.`,
      output: `2 json column text column`,
      note: `A tell-tale sign in the wrong version: the error lists both branches as acceptable answers, which means the condition was answered more than once.`
    }
  ]
};
