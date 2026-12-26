import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. A type system with a hole in every type`,
  level: `beginner`,
  paragraphs: [
    `Turn the flag off and the compiler treats null and undefined as members of all types. number then means "a number, or null, or undefined", string means the same with strings, and so on for every interface you wrote. There is no way to say "a number and really a number", because that type cannot be expressed any more.`,
    `The absence of a flag in the config can be just as bad as an explicit false. strictNullChecks is only on if strict is true or if you turn it on by name. A tsconfig without either one gives you the loose behaviour with no message to say so. If strict is true and someone added strictNullChecks: false below it, the specific option wins.`,
    `This is a compile time matter only. The emitted JavaScript is the same with the flag on or off, and so is what happens when it runs. You lose the warning, not the crash.`
  ],
  analogy: `Imagine a map on which every road carries the small print "or there may be a river here". The print is on all roads, so it helps with none, and after a week you no longer read it.`,
  tsconfig: `{
  "compilerOptions": {
    "strict": true,
    "strictNullChecks": false
  }
}`,
  wrongCode: `interface Exhibit {
  title: string;
  room: number;
}

const loan: Exhibit = { title: null, room: undefined };
console.log("room", loan.room);
console.log(loan.title.toUpperCase());`,
  compilerError: `No compiler error. At runtime:
room undefined
TypeError: Cannot read properties of null (reading 'toUpperCase')`,
  code: `interface Exhibit {
  title: string;
  room: number | null;
}

const loan: Exhibit = { title: "Clay lamp", room: null };

console.log(loan.title.toUpperCase());
console.log(loan.room === null ? "still in storage" : \`room \${loan.room}\`);`,
  compilerResult: `No errors. With the flag on, the missing room is part of the type and has to be handled.`,
  output: `CLAY LAMP
still in storage`,
  note: `Not sure which mode a project runs in? tsc --showConfig prints the options written in the config after resolving extends. Look for strict and strictNullChecks, and remember that neither being listed means off.`,
  mistakes: [
    `Assuming strict is on because the project uses TypeScript. Open the tsconfig, including the one it extends.`,
    `Reading number in a loose code base as a guarantee. It is closer to a hope.`
  ],
  edgeCases: [
    `A property access directly on the literal null or undefined is reported in both modes, with TS18050. It is the variables that hide the problem.`
  ],
  subsections: [
    {
      heading: `1.1 Unions that quietly collapse`,
      level: `beginner`,
      paragraphs: [
        `Suppose a careful colleague writes string | undefined on a return type. With the flag off, that annotation has no effect on checking. You can use the result as a plain string, and for an inferred type the editor will often show string, with undefined nowhere in sight.`,
        `So the information may be sitting in the source, correct and up to date, and no reader gets a warning from it. There is a bright side, which matters later: such annotations start working on the day you flip the flag.`
      ],
      analogy: `A smoke alarm with the battery taken out still hangs on the ceiling. Guests see it and feel safe. Put the battery back and it does its job again, no new wiring needed.`,
      wrongCode: `function frequencyOf(station: string): number | undefined {
  return station === "Harbour FM" ? 98.4 : undefined;
}

const frequency: number = frequencyOf("Night Radio");
console.log(frequency.toFixed(1));`,
      compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'toFixed')`,
      code: `function frequencyOf(station: string): number | undefined {
  return station === "Harbour FM" ? 98.4 : undefined;
}

for (const station of ["Harbour FM", "Night Radio"]) {
  const frequency = frequencyOf(station);
  console.log(station, frequency === undefined ? "off air" : frequency.toFixed(1));
}`,
      compilerResult: `No errors.`,
      output: `Harbour FM 98.4
Night Radio off air`,
      note: `The function is identical in both blocks. Only the setting decides whether anyone learns from its return type.`
    },
    {
      heading: `1.2 null turns into any`,
      level: `intermediate`,
      paragraphs: [
        `Inference suffers as well. With the flag on, an object property initialised with null has the type null. With it off, there is no useful type to give, so it widens to any. The property then accepts everything and checks nothing, and any spreads to whatever reads it.`,
        `If noImplicitAny is on, you are at least told: TS7018 points at the property. Projects without strictNullChecks often lack noImplicitAny too, and then the any arrives without a sound.`
      ],
      analogy: `Leave the "contents" line on a storage box blank and the next person will put anything in it. A year later nobody dares to open it.`,
      wrongCode: `const cockpit = {
  selectedGauge: null,
  alerts: [],
};`,
      compilerError: `index.ts(2,3): error TS7018: Object literal's property 'selectedGauge' implicitly has an 'any' type.
index.ts(3,3): error TS7018: Object literal's property 'alerts' implicitly has an 'any[]' type.`,
      code: `interface Cockpit {
  selectedGauge: string | null;
  alerts: string[];
}

const cockpit: Cockpit = { selectedGauge: null, alerts: [] };

cockpit.selectedGauge = "oil pressure";
cockpit.alerts.push("door open");
console.log(cockpit.selectedGauge, cockpit.alerts.length);`,
      compilerResult: `No errors.`,
      output: `oil pressure 1`,
      note: `Give state objects an explicit type while the flag is still off. The same edit removes the implicit any today and a migration error tomorrow.`
    }
  ]
};
