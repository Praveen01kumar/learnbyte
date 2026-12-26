import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Asking an enum for a name`,
  level: `beginner`,
  paragraphs: [
    `A numeric enum exists as an object when the program runs. That object holds every member twice. Under the name you find the number, and under the number you find the name. So the same square brackets work in both directions: Gear["Third"] gives 3, and Gear[3] gives "Third".`,
    `The obvious use is output for people. A log line, an error message or a table in the terminal is easier to read with names. In your code you keep working with the member itself, and only at the moment of printing you translate.`,
    `The result is the name exactly as you wrote it in the declaration, capital letters included. It is an identifier from the source code, and that makes it good for developers and less good for customers.`
  ],
  analogy: `A cloakroom has hooks with numbers, and next to every hook the name of the guest. With the ticket you find the coat, and with the coat in your hand you find out whose it is.`,
  wrongCode: `enum Gear {
  Neutral,
  First,
  Second,
  Third,
}

const current: Gear = Gear.Second;
const shown: Gear = Gear[current];`,
  compilerError: `index.ts(9,7): error TS2322: Type 'string' is not assignable to type 'Gear'.`,
  code: `enum Gear {
  Neutral,
  First,
  Second,
  Third,
}

const current: Gear = Gear.Second;

console.log(current);
console.log(Gear[current]);
console.log(Gear[3], Gear["Third"]);`,
  compilerResult: `No errors.`,
  output: `2
Second
Third 3`,
  note: `The brackets give you text, not a member. That is why the wrong version complains about string.`,
  mistakes: [
    `Using Gear.current or Gear["current"] and expecting the content of the variable. Without quotes and with brackets is the correct form.`,
    `Showing the member name to end users. The day somebody asks for a second language you will need a label table anyway.`
  ],
  edgeCases: [
    `Property keys of JavaScript objects are strings. Gear[3] and Gear["3"] read the same entry at run time.`
  ],
  subsections: [
    {
      heading: `1.1 One line that writes two entries`,
      level: `beginner`,
      paragraphs: [
        `Look at the emitted code of any numeric enum and you find lines of this kind: Rank[Rank["Cadet"] = 0] = "Cadet". In JavaScript an assignment is an expression and has the assigned value as its result. The inner part stores 0 under "Cadet" and yields 0. The outer part then uses this 0 as the key and stores "Cadet".`,
        `There is no search involved. The reverse lookup is a plain property read, as fast as any other, and it costs one additional property for each member.`
      ],
      analogy: `When you hand in a parcel, the clerk writes your name on the parcel and the parcel number on your receipt in one go. One visit, two records.`,
      wrongCode: `enum Rank {
  Cadet,
  Pilot,
}

Rank[0] = "Trainee";`,
      compilerError: `index.ts(6,1): error TS2542: Index signature in type 'typeof Rank' only permits reading.`,
      code: `enum Rank {
  Cadet,
  Pilot,
}

console.log(Rank);
console.log(Object.keys(Rank).length);`,
      compilerResult: `No errors.`,
      emittedJs: `var Rank;
(function (Rank) {
    Rank[Rank["Cadet"] = 0] = "Cadet";
    Rank[Rank["Pilot"] = 1] = "Pilot";
})(Rank || (Rank = {}));
console.log(Rank);
console.log(Object.keys(Rank).length);`,
      output: `{ '0': 'Cadet', '1': 'Pilot', Cadet: 0, Pilot: 1 }
4`,
      note: `The object has four keys for two members. Remember this number when we get to iteration.`
    },
    {
      heading: `1.2 A name for the log, a number for the machine`,
      level: `beginner`,
      paragraphs: [
        `A typical place for the reverse lookup is a function that formats messages. It receives the member, so the caller cannot pass nonsense, and it prints name and number together. The number is what appears in the database or the protocol, the name is what your colleague understands.`,
        `Printing both has saved many support sessions. When enum versions differ between two services, a line such as Refused (4) shows at a glance who is out of step.`
      ],
      analogy: `Museum labels show the title of a painting and its inventory number. Visitors read the one, the staff reads the other, and nobody has to translate.`,
      wrongCode: `enum Valve {
  Shut,
  Open,
}

function describeValve(valve: Valve): string {
  return Valve.valve;
}`,
      compilerError: `index.ts(7,16): error TS2339: Property 'valve' does not exist on type 'typeof Valve'.`,
      code: `enum Valve {
  Shut,
  Open,
}

function describeValve(tank: string, valve: Valve): string {
  return \`\${tank}: \${Valve[valve]} (\${valve})\`;
}

console.log(describeValve("tank 4", Valve.Open));
console.log(describeValve("tank 9", Valve.Shut));`,
      compilerResult: `No errors.`,
      output: `tank 4: Open (1)
tank 9: Shut (0)`,
      note: `The names are string literals in the output, so a minifier that shortens variable names leaves them alone.`
    }
  ]
};
