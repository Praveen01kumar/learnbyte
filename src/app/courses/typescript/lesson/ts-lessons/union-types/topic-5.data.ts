import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Writing functions that accept a union`,
  level: `intermediate`,
  paragraphs: [
    `A union in a parameter is a service to the caller, and the function pays for it. The cost stays low if you turn the input into a single form at the start. After that line the union is history and the remaining code is simple.`,
    `Return types deserve the opposite treatment. A union as a result forces every caller to check, so return the narrowest type you can. If the kind of result depends on the kind of argument, overloads or generics can express that.`,
    `This gives you a rule of thumb: be generous in what you accept and precise in what you return.`
  ],
  analogy: `A good hotel accepts bookings by phone, mail or in person. Internally all of them end up in the same book. A guest who asks for the room number gets a number and not a choice of three formats.`,
  wrongCode: `type Duration = number | \`\${number}m\` | \`\${number}h\`;

function toMinutes(duration: Duration): number {
  return Number.parseInt(duration, 10);
}`,
  compilerError: `index.ts(4,26): error TS2345: Argument of type 'Duration' is not assignable to parameter of type 'string'.
  Type 'number' is not assignable to type 'string'.`,
  code: `type Duration = number | \`\${number}m\` | \`\${number}h\`;

function toMinutes(duration: Duration): number {
  if (typeof duration === "number") {
    return duration;
  }
  const amount = Number.parseFloat(duration);
  return duration.endsWith("h") ? amount * 60 : amount;
}

function planClass(name: string, duration: Duration, pause: Duration = "5m"): string {
  return \`\${name}: \${toMinutes(duration) + toMinutes(pause)} min\`;
}

console.log(planClass("Rowing", "1.5h"));
console.log(planClass("Yoga", 50, "10m"));`,
  compilerResult: `No errors.`,
  output: `Rowing: 95 min
Yoga: 60 min`,
  note: `Only toMinutes knows that three notations exist. A fourth one would change this function and nothing else.`,
  mistakes: [
    `Passing the raw union through five functions, each of which narrows it again.`,
    `Returning T | null | undefined | false. Pick one way of saying "no result".`
  ],
  edgeCases: [
    `An optional parameter with a default removes undefined inside the function. The caller sees Duration | undefined, the body sees Duration.`
  ],
  subsections: [
    {
      heading: `5.1 A table instead of a chain of ifs`,
      level: `beginner`,
      paragraphs: [
        `If each member of a literal union leads to a value, use an object as a table. Record<Unit, number> demands an entry for every member and permits no others. Adding a member to the union gives you an error at each table that is not complete.`,
        `It also reads better than nested conditional expressions, and it can be moved into a configuration later.`
      ],
      analogy: `The exchange office has a board with one line per currency. Nobody there recites "if it is dollars, then". They look at the line.`,
      wrongCode: `type Belt = "white" | "yellow" | "green";

const lessonsNeeded: Record<Belt, number> = {
  white: 0,
  yellow: 24,
};`,
      compilerError: `index.ts(3,7): error TS2741: Property 'green' is missing in type '{ white: number; yellow: number; }' but required in type 'Record<Belt, number>'.`,
      code: `type Belt = "white" | "yellow" | "green";

const lessonsNeeded: Record<Belt, number> = {
  white: 0,
  yellow: 24,
  green: 60,
};

function missing(belt: Belt, attended: number): string {
  const rest = Math.max(lessonsNeeded[belt] - attended, 0);
  return rest === 0 ? \`ready for \${belt}\` : \`\${rest} lessons until \${belt}\`;
}

console.log(missing("yellow", 30));
console.log(missing("green", 41));`,
      compilerResult: `No errors.`,
      output: `ready for yellow
19 lessons until green`,
      note: `Inside the lookup no narrowing is needed. The type of lessonsNeeded[belt] is number for every member.`
    },
    {
      heading: `5.2 Arguments that belong together`,
      level: `advanced`,
      paragraphs: [
        `When the second argument depends on the first, separate unions for the two parameters allow wrong pairs. A union of tuples as the rest parameter lists the valid argument lists. Callers see it as a set of signatures in the editor.`,
        `If you destructure the tuple in the parameter list, narrowing the first element narrows the second as well. That has worked since TypeScript 4.6.`
      ],
      analogy: `At a sandwich bar "toasted" goes with a choice of cheese, and "cold" goes with nothing. Writing the two decisions on independent lists gives you customers with cold melted cheese.`,
      wrongCode: `type SetArgs = ["volume", number] | ["mute", boolean];

function setAudio(...args: SetArgs): void {
  console.log(args[0], args[1]);
}

setAudio("mute", 40);`,
      compilerError: `index.ts(7,10): error TS2345: Argument of type '["mute", 40]' is not assignable to parameter of type 'SetArgs'.
  Type '["mute", 40]' is not assignable to type '["volume", number]'.
    Type at position 0 in source is not compatible with type at position 0 in target.
      Type '"mute"' is not assignable to type '"volume"'.`,
      code: `type SetArgs = ["volume", number] | ["mute", boolean] | ["reset"];

function setAudio(...[action, value]: SetArgs): string {
  if (action === "volume") {
    return \`volume at \${value.toFixed(0)}%\`;
  }
  if (action === "mute") {
    return value ? "silent" : "sound on";
  }
  return "defaults restored";
}

console.log(setAudio("volume", 40));
console.log(setAudio("mute", true));
console.log(setAudio("reset"));`,
      compilerResult: `No errors.`,
      output: `volume at 40%
silent
defaults restored`,
      note: `Overloads give a similar experience to callers. The tuple union has the advantage that the body is checked against the same definition.`
    }
  ]
};
