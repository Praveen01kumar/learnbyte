import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Where narrowing stops working`,
  level: `advanced`,
  paragraphs: [
    `Every guard gives you a fact about a value at one moment. The checker keeps that fact only while nothing can have changed it. Knowing when it lets go saves a lot of head scratching, since the error seems to contradict the check two lines above.`,
    `Callbacks are the main case. A function you pass to setTimeout or map may run later, and a let variable can have been reassigned in the meantime. TypeScript 5.0 therefore ignores the narrowing inside the callback. A const has no such problem, because it cannot change.`
  ],
  analogy: `You check that the last train is at platform 3 and then go for a coffee. By the time you come back the fact is old. If platforms never changed, you could have stayed for cake.`,
  wrongCode: `function remind(guest: string | undefined): () => string {
  let name = guest;
  if (name === undefined) {
    return () => "nobody to remind";
  }
  setTimeout(() => (name = undefined), 0);
  return () => "reminder for " + name.toUpperCase();
}`,
  compilerError: `index.ts(7,34): error TS18048: 'name' is possibly 'undefined'.`,
  code: `function remind(guest: string | undefined): () => string {
  if (guest === undefined) {
    return () => "nobody to remind";
  }
  const name = guest;
  return () => "reminder for " + name.toUpperCase();
}

console.log(remind("Oksana")());
console.log(remind(undefined)());`,
  compilerResult: `No errors. name is declared as a const after the check, so its type is string from the start and stays that way in the closure.`,
  output: `reminder for OKSANA
nobody to remind`,
  note: `TypeScript 5.4 keeps narrowing in closures after the last assignment. That is course only, not usable in this site's code. Copying to a const works in every version.`,
  mistakes: [
    `Adding an exclamation mark after the variable in the callback. It silences the message, and the crash the message predicted is still possible.`,
    `Checking a property, then calling a method that changes it. The compiler does not notice, so the guard is stale without any warning.`
  ],
  edgeCases: [
    `Narrowing survives function calls for properties such as order.coupon. That is convenient and slightly unsound, since the called function could have cleared the property.`
  ],
  subsections: [
    {
      heading: `6.1 Checks stored in a constant`,
      level: `intermediate`,
      paragraphs: [
        `Long conditions become easier to read when you give them a name. Since TypeScript 4.4 the compiler can follow such a name: put the condition in a const and use the const in the if, and narrowing still works.`,
        `There are conditions attached. The flag must be a const without a type annotation, and the variable it talks about must be a const, a readonly property, or a parameter that is never reassigned. Up to five levels of such names are followed.`
      ],
      analogy: `Writing "adult: yes" on a wristband at the festival gate means the bar does not have to ask for the passport again. It only works because nobody swaps wristbands during the evening.`,
      wrongCode: `function ticketLine(seat: string | null): string {
  const hasSeat: boolean = seat !== null;
  return hasSeat ? "seat " + seat.toUpperCase() : "standing";
}`,
      compilerError: `index.ts(3,30): error TS18047: 'seat' is possibly 'null'.`,
      code: `function ticketLine(seat: string | null, balcony: boolean): string {
  const hasSeat = seat !== null;
  const goesUpstairs = hasSeat && balcony;
  if (goesUpstairs) {
    return "stairs, seat " + seat.toUpperCase();
  }
  return hasSeat ? "seat " + seat.toUpperCase() : "standing";
}

console.log(ticketLine("c4", true));
console.log(ticketLine("a1", false));
console.log(ticketLine(null, true));`,
      compilerResult: `No errors.`,
      output: `stairs, seat C4
seat A1
standing`,
      note: `The harmless looking annotation : boolean in the wrong version is what breaks it. Let the flag be inferred.`
    },
    {
      heading: `6.2 Properties reached through a variable key`,
      level: `advanced`,
      paragraphs: [
        `Reading settings[key] twice looks like reading the same thing twice. The compiler does not assume so when key is an ordinary variable. In 5.0 the check applies to that one expression and the second read starts from the full type again.`,
        `Copy the value into a const, test the const, use the const. It is faster to read, does one lookup instead of two, and narrows without fuss.`
      ],
      analogy: `Calling the information desk twice may give you two answers. Write the first answer on a piece of paper and you can look at the paper as often as you like.`,
      wrongCode: `const extras: Record<string, string | undefined> = { towel: "blue" };

function extraLabel(key: string): string {
  if (extras[key] !== undefined) {
    return extras[key].toUpperCase();
  }
  return "none";
}`,
      compilerError: `index.ts(5,12): error TS2532: Object is possibly 'undefined'.`,
      code: `const extras: Record<string, string | undefined> = { towel: "blue" };

function extraLabel(key: string): string {
  const extra = extras[key];
  return extra === undefined ? "none" : extra.toUpperCase();
}

console.log(extraLabel("towel"));
console.log(extraLabel("slippers"));`,
      compilerResult: `No errors.`,
      output: `BLUE
none`,
      note: `TypeScript 5.5 narrows this case when both the object and the key are constant. The copy is still the clearer style.`
    }
  ]
};
