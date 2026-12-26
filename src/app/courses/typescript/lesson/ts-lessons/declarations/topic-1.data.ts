import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Anatomy of a function declaration`,
  level: `beginner`,
  paragraphs: [
    `A declaration is a statement. It starts with function, continues with a name, a parameter list, an optional return type after a colon, and ends with a body in braces. No semicolon follows, because nothing is being assigned.`,
    `The name does two jobs. It creates a binding in the surrounding scope, and it becomes the function's own name property, which you will find in stack traces. That second part sounds trivial until you stare at a production error with five lines of "anonymous".`,
    `For the compiler, the statement creates one symbol with one signature. Hover over the name anywhere in the project and you see that signature, together with a JSDoc comment if you wrote one above it.`
  ],
  analogy: `A sign on a workshop door says who works there, what to bring and what you will leave with. The noise behind the door is the body.`,
  diagram: `function  parkingFee ( minutes: number, resident: boolean ) : number   { ... }
   |          |              |                                  |         |
keyword     name         parameters                       return type   body`,
  wrongCode: `function parkingFee(minutes: number, resident: boolean): number {
  const hours = Math.ceil(minutes / 60);
  return resident ? 0 : "€" + hours * 2;
}`,
  compilerError: `index.ts(3,3): error TS2322: Type 'string | 0' is not assignable to type 'number'.
  Type 'string' is not assignable to type 'number'.`,
  code: `/** Fee in euros. Each started hour counts as a full one. */
function parkingFee(minutes: number, resident: boolean): number {
  const hours = Math.ceil(minutes / 60);
  return resident ? 0 : hours * 2;
}

console.log(parkingFee(61, false));
console.log(parkingFee(240, true));
console.log(parkingFee.name, "takes", parkingFee.length, "arguments");`,
  compilerResult: `No errors.`,
  output: `4
0
parkingFee takes 2 arguments`,
  note: `Put the unit in the comment or the name. The type says number, and only you know whether it is euros or cents.`,
  mistakes: [
    `Naming a function after how it works, like loopAndCheck. The caller cares about the outcome, so parkingFee beats calculateWithLoop.`,
    `Writing a function that calculates and prints. Return the value and let the caller print, and the function can be tested.`
  ],
  edgeCases: [
    `The length property counts parameters up to the first one with a default value or a rest element. It is a curiosity more than a tool.`
  ],
  subsections: [
    {
      heading: `1.1 Declarations belong to their scope`,
      level: `beginner`,
      paragraphs: [
        `A declaration at the top of a module is visible in that module. Write export in front and other files can import it. A declaration inside another function is visible only there, which is a good home for a helper that makes no sense elsewhere.`,
        `An inner function can read the variables of the outer one. That saves parameters, and it also hides a dependency, so keep such helpers short.`
      ],
      analogy: `The pastry chef keeps a small knife in her own station. Nobody else needs it, and nobody asks where it went.`,
      wrongCode: `function receipt(items: { label: string; cents: number }[]): string {
  function money(cents: number): string {
    return (cents / 100).toFixed(2);
  }
  return items.map((item) => \`\${item.label} \${money(item.cents)}\`).join("\\n");
}

console.log(money(450));`,
      compilerError: `index.ts(8,13): error TS2304: Cannot find name 'money'.`,
      code: `// file: receipt.ts
export function receipt(items: { label: string; cents: number }[]): string {
  const width = Math.max(...items.map((item) => item.label.length));

  function line(label: string, cents: number): string {
    return \`\${label.padEnd(width)} \${(cents / 100).toFixed(2)}\`;
  }

  return items.map((item) => line(item.label, item.cents)).join("\\n");
}
// file: index.ts
import { receipt } from "./receipt.js";

console.log(receipt([{ label: "Soup", cents: 650 }, { label: "Rye bread", cents: 180 }]));`,
      compilerResult: `No errors.`,
      output: `Soup      6.50
Rye bread 1.80`,
      note: `When the inner helper grows beyond ten lines, move it to module level and pass what it needs. It becomes testable by itself.`
    },
    {
      heading: `1.2 One name, one function`,
      level: `beginner`,
      paragraphs: [
        `JavaScript scripts used to allow two declarations with the same name, and the later one silently won. In a big file that meant your new helper replaced an old one somewhere else. TypeScript reports every copy as TS2393, a duplicate function implementation.`,
        `People coming from Java or C# run into this because they try to overload a method by writing it twice with different parameters. TypeScript has overloads too, with a different syntax. You will see it further down.`
      ],
      analogy: `Two houses with number 14 in the same street. The post office will deliver somewhere, just not reliably to you.`,
      wrongCode: `function badge(name: string): string {
  return \`[\${name}]\`;
}

function badge(name: string, team: string): string {
  return \`[\${name} / \${team}]\`;
}`,
      compilerError: `index.ts(1,10): error TS2393: Duplicate function implementation.
index.ts(5,10): error TS2393: Duplicate function implementation.`,
      code: `function badge(name: string): string {
  return \`[\${name}]\`;
}

function teamBadge(name: string, team: string): string {
  return \`[\${name} / \${team}]\`;
}

console.log(badge("Ilse"));
console.log(teamBadge("Ilse", "Logistics"));`,
      compilerResult: `No errors.`,
      output: `[Ilse]
[Ilse / Logistics]`,
      note: `Two honest names are often better than an overload. The reader knows which one is meant without looking at the arguments.`
    }
  ]
};
