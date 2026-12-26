import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Turning the flag on without stopping the team`,
  level: `intermediate`,
  paragraphs: [
    `A big switch in one go works for small projects. Try it first: set the flag, run tsc --noEmit and look at the number. Below a couple of hundred errors, one person can finish it in days, and that is by far the cheapest route.`,
    `For larger code bases, add a second config that extends the main one, turns the flag on and lists only the files that are already clean. CI runs both. The main config keeps the product building, and the strict one makes sure converted files stay converted. The list grows until it covers the project, and then you delete it and flip the flag in the main config.`,
    `One detail decides the order of work. When you list a file, the compiler also checks every file it imports. So begin with the leaves: utilities, constants and models that import nothing. A page component at the top of the tree pulls in half the project and all its errors.`
  ],
  analogy: `Repainting an occupied office goes room by room, starting with those that nobody walks through. Begin with the corridor and everyone carries wet paint around the building.`,
  tsconfig: `{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "strictNullChecks": true,
    "noEmit": true
  },
  "files": [
    "src/util/money.ts",
    "src/util/dates.ts",
    "src/models/customer.ts"
  ]
}`,
  shell: `npx tsc --noEmit
npx tsc -p tsconfig.strict-null.json`,
  wrongCode: `const rates = new Map([["standard", 0.21], ["reduced", 0.09]]);

export function taxFor(category: string, net: number): number {
  return rates.get(category) * net;
}`,
  compilerError: `index.ts(4,10): error TS2532: Object is possibly 'undefined'.`,
  code: `const rates = new Map([["standard", 0.21], ["reduced", 0.09]]);

export function taxFor(category: string, net: number): number {
  const rate = rates.get(category);
  if (rate === undefined) {
    throw new RangeError(\`Unknown tax category "\${category}"\`);
  }
  return Math.round(rate * net * 100) / 100;
}

console.log(taxFor("standard", 200), taxFor("reduced", 19.9));
try {
  taxFor("zero", 10);
} catch (error) {
  console.log(error instanceof RangeError ? error.message : "failed");
}`,
  compilerResult: `No errors.`,
  output: `42 1.79
Unknown tax category "zero"`,
  note: `A leaf module such as this one is the perfect first entry on the list: no imports, clear rules, and many callers who profit.`,
  mistakes: [
    `Starting with the biggest and most visible file. It drags in all its imports and the first pull request never ends.`,
    `Mixing the migration with refactoring. Reviewers cannot tell a null fix from a change in behaviour.`
  ],
  edgeCases: [
    `The strict config only reports files on the list and what they import. New files are not covered unless someone adds them, so make that part of the review checklist.`
  ],
  subsections: [
    {
      heading: `5.1 Flags that depend on this one`,
      level: `beginner`,
      paragraphs: [
        `Some strict options make no sense by themselves. strictPropertyInitialization checks that class fields receive a value, which needs the compiler to know undefined as a type of its own. Switch it on without strictNullChecks and tsc refuses the configuration with TS5052.`,
        `The check for variables used before assignment, TS2454, is tied to the flag in the same way, though less openly. In the loose mode it simply does not happen.`
      ],
      analogy: `A lock on the garden gate is pointless while the fence is missing. The shop that sells you the lock would be right to ask about the fence.`,
      tsconfig: `{
  "compilerOptions": {
    "strict": false,
    "strictPropertyInitialization": true
  }
}`,
      wrongCode: `class Greenhouse {
  temperature: number = 18;
}

console.log(new Greenhouse().temperature);`,
      compilerError: `error TS5052: Option 'strictPropertyInitialization' cannot be specified without specifying option 'strictNullChecks'.`,
      code: `function rainfallNote(millimetres: number): string {
  let note: string;
  if (millimetres > 20) {
    note = "close the roof";
  } else {
    note = "leave it open";
  }
  return note;
}

console.log(rainfallNote(34));
console.log(rainfallNote(2));`,
      compilerResult: `No errors. Every path assigns note before it is read, so TS2454 is not reported.`,
      output: `close the roof
leave it open`,
      note: `Plan the order: strictNullChecks first, strictPropertyInitialization after it. Afterwards replace both with strict: true.`
    },
    {
      heading: `5.2 Temporary marks you can count`,
      level: `intermediate`,
      paragraphs: [
        `Some errors cannot be solved in the current pull request. The value is always there in practice, the proof needs a redesign, and you have forty more errors to go. A postfix ! gets you past, provided you treat it as debt and not as a fix.`,
        `Agree on one searchable form, for instance a comment with a fixed tag next to it. Then you can count the marks each week. An unmarked ! will still be there in five years, because nobody can distinguish it from a considered one.`
      ],
      analogy: `Builders spray a bright cross on each spot that has to be done again. Without the paint, a temporary board becomes part of the house.`,
      wrongCode: `interface Ferry {
  name: string;
  captain?: { name: string };
}

function roster(ferry: Ferry): string {
  return \`\${ferry.name}: \${ferry.captain.name}\`;
}`,
      compilerError: `index.ts(7,28): error TS18048: 'ferry.captain' is possibly 'undefined'.`,
      code: `interface Ferry {
  name: string;
  captain?: { name: string };
}

function roster(ferry: Ferry): string {
  // STRICT-NULL: schedule guarantees a captain, move into the type later
  return \`\${ferry.name}: \${ferry.captain!.name}\`;
}

const source = ["a.ts: // STRICT-NULL: ...", "b.ts: return total", "c.ts: // STRICT-NULL: ..."];
const debt = source.filter((line) => line.includes("STRICT-NULL")).length;

console.log(roster({ name: "Selma", captain: { name: "Joris" } }));
console.log(\`\${debt} marks left\`);`,
      compilerResult: `No errors.`,
      output: `Selma: Joris
2 marks left`,
      note: `A ! is no worse at runtime than the loose code was. It is visible now, which the old version was not.`
    }
  ]
};
