import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Types that turn misleading`,
  level: `advanced`,
  paragraphs: [
    `Missing warnings are one cost. Another is that the loose mode changes the answers the type system gives elsewhere. Types are computed from other types, and if undefined disappears at the first step, everything built on it is off.`,
    `Conditional types are a clear case. The question "does undefined extend string?" is answered with yes when the flag is off. Libraries use such questions to find optional keys or to clean up unions. Their clever types were written and tested in strict mode, and in your loose project they may resolve to something else, sometimes with an error message that makes no sense at all.`,
    `Because of this, many library authors support only strict mode. If a well known package produces baffling type errors in an old project, check the flag before you open an issue.`
  ],
  analogy: `A recipe calculated for sea level and cooked on a mountain. Every step is followed correctly, the water boils at a different temperature, and the rice is still hard.`,
  wrongCode: `type AcceptsNothing<T> = undefined extends T ? "optional" : "required";

const surname: AcceptsNothing<string> = "required";`,
  compilerError: `index.ts(3,7): error TS2322: Type '"required"' is not assignable to type '"optional"'.`,
  code: `type AcceptsNothing<T> = undefined extends T ? "optional" : "required";

const surname: AcceptsNothing<string> = "required";
const nickname: AcceptsNothing<string | undefined> = "optional";

console.log(\`surname is \${surname}, nickname is \${nickname}\`);`,
  compilerResult: `No errors. The same first line that fails in the loose mode is correct here.`,
  output: `surname is required, nickname is optional`,
  note: `The wrong block and the code block share their first two statements. A type that gives different answers per project is hard to trust, and hard to debug.`,
  mistakes: [
    `Reporting a bug against a library before checking whether your own project is in strict mode.`,
    `Copying type helpers from strict projects into a loose one and expecting the same results.`
  ],
  edgeCases: [
    `NonNullable<T> has nothing to remove when the flag is off, because every type admits null anyway.`
  ],
  subsections: [
    {
      heading: `3.1 A result type that will not narrow`,
      level: `intermediate`,
      paragraphs: [
        `Here is a case where the loose mode rejects correct code. A union with ok: true and ok: false is a popular way to return a result or an error. Test it with !result.ok and strict mode narrows properly. With the flag off you get an error on the next line.`,
        `The reason follows from the first topic. In the loose mode the type true also admits undefined and null, both of which are falsy. So the branch for !result.ok could, in theory, contain the success variant. The checker cannot rule it out and keeps both.`
      ],
      analogy: `If "yes" may also mean a blank answer, then sorting the ballots into "yes" and "not yes" no longer tells you who voted no.`,
      wrongCode: `type ScanResult = { ok: true; barcode: string } | { ok: false; problem: string };

function describeScan(result: ScanResult): string {
  if (!result.ok) {
    return result.problem;
  }
  return result.barcode;
}`,
      compilerError: `index.ts(5,19): error TS2339: Property 'problem' does not exist on type 'ScanResult'.
  Property 'problem' does not exist on type '{ ok: true; barcode: string; }'.`,
      code: `type ScanResult = { ok: true; barcode: string } | { ok: false; problem: string };

function describeScan(result: ScanResult): string {
  if (result.ok === false) {
    return \`scan failed: \${result.problem}\`;
  }
  return \`item \${result.barcode}\`;
}

console.log(describeScan({ ok: true, barcode: "400-17" }));
console.log(describeScan({ ok: false, problem: "too dark" }));`,
      compilerResult: `No errors. This block is compiled with strictNullChecks off, and the explicit comparison narrows.`,
      output: `item 400-17
scan failed: too dark`,
      note: `Comparing with === false works in both modes. Use it while the project is still loose and you will not have to touch these lines during the migration.`
    },
    {
      heading: `3.2 Declaration files that export the lie`,
      level: `advanced`,
      paragraphs: [
        `When you build a library, tsc writes .d.ts files. Return types you did not annotate are inferred, and inference in the loose mode drops undefined. A function that ends in list.find(...) is then published as returning a plain element. Consumers in strict mode get a clean compile and a crash.`,
        `This is the worst sort of leak, since the victims did everything right. The example shows the files such a package would ship.`
      ],
      analogy: `A supplier with no allergy checks stamps "nut free" on every box because no one told them otherwise. The careful bakery that buys from them reads the stamp and believes it.`,
      wrongCode: `// file: crew-list.js
const crew = [{ name: "Oona", role: "cook" }];
export function findByRole(role) {
  return crew.find((member) => member.role === role);
}
// file: crew-list.d.ts
export declare function findByRole(role: string): { name: string; role: string };
// file: index.ts
import { findByRole } from "./crew-list.js";

console.log(findByRole("cook").name);
console.log(findByRole("pilot").name);`,
      compilerError: `No compiler error. At runtime:
Oona
TypeError: Cannot read properties of undefined (reading 'name')`,
      code: `interface CrewMember {
  name: string;
  role: string;
}

const crew: CrewMember[] = [{ name: "Oona", role: "cook" }];

export function findByRole(role: string): CrewMember | undefined {
  return crew.find((member) => member.role === role);
}

console.log(findByRole("cook")?.name ?? "position open");
console.log(findByRole("pilot")?.name ?? "position open");`,
      compilerResult: `No errors.`,
      output: `Oona
position open`,
      note: `An explicit | undefined in a return type is copied into the .d.ts file even when the flag is off. Annotate exported functions first if you publish from a loose code base.`
    }
  ]
};
