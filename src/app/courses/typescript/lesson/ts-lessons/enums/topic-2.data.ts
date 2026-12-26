import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Giving members their values`,
  level: `beginner`,
  paragraphs: [
    `Without instructions, the first member gets 0 and every following one gets the previous value plus one. You can also set values by hand, either numbers or strings. Both kinds behave the same at the point of use. They differ in what ends up in your logs, your database and your network traffic.`,
    `Numbers are compact and ordered, and they fill in themselves. Strings must be spelled out one by one, but a string in a log line explains itself. For new code most teams pick strings unless there is a reason for numbers, for example a protocol that already defines them.`,
    `Whatever you choose, treat the values as part of a contract as soon as they leave the process. A stored 2 does not know that somebody inserted a new member above it last week.`
  ],
  analogy: `Coat checks hand out numbered tokens, which works as long as nobody renumbers the hooks. A token with your name on it survives a new hook layout.`,
  wrongCode: `enum Freight {
  Air = "air",
  Sea = "sea",
  Rail,
}`,
  compilerError: `index.ts(4,3): error TS1061: Enum member must have initializer.`,
  code: `enum Platform {
  North,
  South,
  Freight = 10,
  Depot,
}

enum Carrier {
  Air = "air",
  Sea = "sea",
}

console.log(Platform.North, Platform.South, Platform.Freight, Platform.Depot);
console.log(Carrier.Air, Carrier.Sea);`,
  compilerResult: `No errors. Depot follows Freight, so it becomes 11.`,
  output: `0 1 10 11
air sea`,
  note: `After a string member the compiler cannot count on, so the next member needs its own value. That is what TS1061 is telling you.`,
  mistakes: [
    `Storing automatic numbers in a database and later sorting the members alphabetically. Every stored row changes its meaning without any error.`,
    `Choosing string values and then comparing with the text directly all over the code. You lose rename support and the single place to change.`
  ],
  edgeCases: [
    `The first member is 0 by default, which is falsy. A check like if (status) treats the first member as missing.`
  ],
  subsections: [
    {
      heading: `2.1 The falsy first member`,
      level: `beginner`,
      paragraphs: [
        `This one bites people in the first week. The first automatic member is 0, and 0 is falsy, so a test written to mean "has a priority been set" quietly fails for the lowest priority. The compiler has no complaint, because testing a number for truthiness is legal.`,
        `Compare with undefined instead, or start counting at 1. Either fix is fine. Be consistent about it within a project.`
      ],
      analogy: `A thermometer that shows 0 degrees is working. Someone who throws it out because "it says nothing" has confused zero with no reading.`,
      wrongCode: `enum Urgency {
  Low,
  Normal,
  High,
}

function label(urgency?: Urgency): string {
  return urgency ? \`urgency \${urgency}\` : "not triaged";
}

console.log(label(Urgency.Low));
console.log(label(Urgency.High));`,
      compilerError: `No compiler error. At runtime:
not triaged
urgency 2`,
      code: `enum Urgency {
  Low = 1,
  Normal,
  High,
}

function label(urgency?: Urgency): string {
  return urgency === undefined ? "not triaged" : \`urgency \${urgency}\`;
}

console.log(label(Urgency.Low));
console.log(label());`,
      compilerResult: `No errors.`,
      output: `urgency 1
not triaged`,
      note: `Starting at 1 and testing for undefined are both used here. Do both and a careless check somewhere else in the code does no harm.`
    },
    {
      heading: `2.2 Mixing numbers and strings in one enum`,
      level: `intermediate`,
      paragraphs: [
        `Nothing stops you from putting a numeric and a string member side by side. The handbook calls this a heterogeneous enum. In practice there is rarely a good reason. Code that consumes the value has to deal with both kinds, sorting stops making sense, and iterating over the object needs special treatment for one half of the members.`,
        `The usual way to end up here is history: a numeric enum gets an extra member years later, and the newcomer happens to be text. Convert the whole enum when that happens, or keep the odd value outside and use a union.`
      ],
      analogy: `A filing cabinet with drawers labelled 1, 2, 3 and "Misc" works until you ask someone to walk through the drawers in order.`,
      wrongCode: `enum Reading {
  None = 0,
  Faulty = "faulty",
}

function double(reading: Reading): number {
  return reading * 2;
}`,
      compilerError: `index.ts(7,10): error TS2362: The left-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.`,
      code: `enum SensorLevel {
  Dry = 0,
  Damp = 1,
  Wet = 2,
}

type SensorResult = SensorLevel | "faulty";

function describeSensor(result: SensorResult): string {
  return result === "faulty" ? "replace sensor" : \`level \${result}\`;
}

console.log(describeSensor(SensorLevel.Wet));
console.log(describeSensor("faulty"));`,
      compilerResult: `No errors.`,
      output: `level 2
replace sensor`,
      note: `An enum can be part of a union. That is often the clean way to add a special case without touching the enum.`
    }
  ]
};
