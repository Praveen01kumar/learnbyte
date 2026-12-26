import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Order as a feature`,
  level: `intermediate`,
  paragraphs: [
    `Strings can be compared, but "high" < "low" is alphabetical nonsense. Numbers give you a real order. If the members form a scale, such as severity, clearance or skill, a numeric enum lets you write level >= Clearance.Staff and mean it.`,
    `The checker allows <, >, <= and >= between members and numbers. It is stricter with equality: comparing an enum variable to a literal that is not in the set gives TS2367, because the comparison can never be true.`,
    `Make the intention visible. Order the members from low to high, and give explicit values if there is any chance that somebody will sort them by name.`
  ],
  analogy: `Belts in martial arts have an order everybody knows. "Brown or higher" is a rule you can put on the door of a class. "Blue or alphabetically later" is not.`,
  wrongCode: `enum Clearance {
  Visitor = 1,
  Staff = 2,
  Director = 3,
}

function canOpenVault(level: Clearance): boolean {
  return level === 4;
}`,
  compilerError: `index.ts(8,10): error TS2367: This comparison appears to be unintentional because the types 'Clearance' and '4' have no overlap.`,
  code: `enum Clearance {
  Visitor = 1,
  Staff = 2,
  Director = 3,
}

function canEnter(level: Clearance, required: Clearance): boolean {
  return level >= required;
}

console.log(canEnter(Clearance.Director, Clearance.Staff));
console.log(canEnter(Clearance.Visitor, Clearance.Staff));`,
  compilerResult: `No errors.`,
  output: `true
false`,
  note: `Keep the comparison in one function with a name. level >= required scattered over thirty files is hard to change when a special role appears.`,
  mistakes: [
    `Relying on order in an enum whose members have no natural order, such as colours. The next developer sorts them and breaks a rule nobody knew existed.`,
    `Comparing members of two different enums with < because both are numbers. The compiler lets it through and the result means nothing.`
  ],
  edgeCases: [
    `Equality checks between two members the compiler already knows to be different are rejected as well, since the result is fixed.`
  ],
  subsections: [
    {
      heading: `3.1 Sorting and picking the maximum`,
      level: `intermediate`,
      paragraphs: [
        `Members work directly in arithmetic expressions, so the usual comparator a - b sorts them. Math.max works too, but it returns a plain number. You can assign that back because number is accepted, or keep the type by using reduce.`,
        `With reduce the result never leaves the enum. That is the cleaner option when the value is used further on.`
      ],
      analogy: `In an emergency room the patients are not seen by name. The nurse looks at the triage colour, which hides a number, and calls the most urgent one.`,
      wrongCode: `enum Triage {
  Routine = 1,
  Urgent = 2,
  Critical = 3,
}

const waiting = [Triage.Routine, Triage.Critical];
const worst: string = Math.max(...waiting);`,
      compilerError: `index.ts(8,7): error TS2322: Type 'number' is not assignable to type 'string'.`,
      code: `enum Triage {
  Routine = 1,
  Urgent = 2,
  Critical = 3,
}

const patients = [
  { bed: "B4", level: Triage.Routine },
  { bed: "B1", level: Triage.Critical },
  { bed: "B7", level: Triage.Urgent },
];

const queue = [...patients].sort((a, b) => b.level - a.level);
const worst = patients.reduce((top, { level }) => (level > top ? level : top), Triage.Routine);

console.log(queue.map((patient) => patient.bed).join(" "));
console.log(Triage[worst]);`,
      compilerResult: `No errors.`,
      output: `B1 B7 B4
Critical`,
      note: `Copy the array before sorting. sort changes the array it is called on.`
    },
    {
      heading: `3.2 Thresholds for measured values`,
      level: `intermediate`,
      paragraphs: [
        `Another use for the number is as a boundary. Here the member value is the lowest measurement that still belongs to the class, and a function walks from the highest down until one fits.`,
        `The enum then does two jobs, a name and a limit. It is compact, and it stays readable as long as the values really are limits. If you ever need two limits per class, move to an array of objects.`
      ],
      analogy: `Hail warnings come in classes. A stone of 2 centimetres is in the class that starts at 2, and it stays there until it reaches the next line on the chart.`,
      wrongCode: `enum Wind {
  Calm = 0,
  Breeze = 12,
  Storm = 75,
}

function classify(kmh: number): Wind {
  if (kmh >= Wind.Storm) return Wind.Storm;
  if (kmh >= Wind.Breeze) return "Breeze";
  return Wind.Calm;
}`,
      compilerError: `index.ts(9,27): error TS2322: Type '"Breeze"' is not assignable to type 'Wind'.`,
      code: `enum Wind {
  Calm = 0,
  Breeze = 12,
  Storm = 75,
}

function classify(kmh: number): Wind {
  if (kmh >= Wind.Storm) return Wind.Storm;
  if (kmh >= Wind.Breeze) return Wind.Breeze;
  return Wind.Calm;
}

for (const kmh of [4, 12, 90]) {
  console.log(kmh, Wind[classify(kmh)]);
}`,
      compilerResult: `No errors.`,
      output: `4 Calm
12 Breeze
90 Storm`,
      note: `Test the exact boundary, 12 in this case. Off-by-one mistakes between > and >= live there.`
    }
  ]
};
