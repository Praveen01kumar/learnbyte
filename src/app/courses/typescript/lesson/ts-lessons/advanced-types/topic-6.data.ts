import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Recursion, limits and knowing when to stop`,
  level: `advanced`,
  paragraphs: [
    `A type alias may refer to itself, which is how you describe or transform data of unknown depth. A mapped type that applies itself to nested objects handles a settings tree with two levels as well as one with six.`,
    `Every step costs the compiler work. Instantiations are cached, but a deep recursion over a big union can still make the editor lag, and there are hard limits. Reach one and you see TS2589, "Type instantiation is excessively deep and possibly infinite". Treat that as advice: the type is doing too much.`,
    `Error messages are the other cost. A caller who makes a mistake sees the expanded machinery instead of the short name you had in mind. If a type saves three lines and produces twenty lines of error, write out the three lines.`
  ],
  analogy: `Russian dolls are fun to open until doll number forty. After that you want somebody to tell you what is in the middle.`,
  wrongCode: `type Frozen<T> = T extends object ? { readonly [K in keyof T]: Frozen<T[K]> } : T;

interface Exhibit {
  title: string;
  lender: { museum: string; insuredFor: number };
}

const exhibit: Frozen<Exhibit> = { title: "Bronze bell", lender: { museum: "Turku", insuredFor: 9000 } };
exhibit.lender.insuredFor = 1;`,
  compilerError: `index.ts(9,16): error TS2540: Cannot assign to 'insuredFor' because it is a read-only property.`,
  code: `type Frozen<T> = T extends object ? { readonly [K in keyof T]: Frozen<T[K]> } : T;

interface Exhibit {
  title: string;
  lender: { museum: string; insuredFor: number };
}

const exhibit: Frozen<Exhibit> = {
  title: "Bronze bell",
  lender: { museum: "Turku", insuredFor: 9000 },
};

const revalued: Exhibit = { ...exhibit, lender: { ...exhibit.lender, insuredFor: 9500 } };
console.log(exhibit.lender.insuredFor, revalued.lender.insuredFor);`,
  compilerResult: `No errors.`,
  output: `9000 9500`,
  note: `Functions are objects too, so this short version would strip the call signature from a method. Real-world versions add a case for functions before the object case.`,
  mistakes: [
    `Writing a recursive type for data that has a fixed, known depth. Two plain interfaces are easier for everybody.`,
    `Raising the complexity to avoid a single assertion inside one tested function. The assertion is the cheaper deal.`
  ],
  edgeCases: [
    `Tail-recursive conditional types get a much higher limit since 4.5. The recursive call must be the entire branch, with nothing wrapped around it.`
  ],
  subsections: [
    {
      heading: `6.1 Dot paths through a nested object`,
      level: `advanced`,
      paragraphs: [
        `Paths like "mail.port" are a popular use of recursion because they join four operators: keyof for the keys, a mapped type to visit them, a conditional to see whether to go deeper, and a template literal to glue the parts together. The indexed access at the end turns it all into one union.`,
        `It works well for configuration objects of modest size. Pointed at a large, circular or recursive model it becomes slow or fails, so keep it at the edges where the data is small.`
      ],
      analogy: `Directions like "second floor, left corridor, room 9" only make sense if each part exists inside the previous one.`,
      wrongCode: `type DotPath<T> = {
  [K in keyof T & string]: T[K] extends object ? \`\${K}.\${DotPath<T[K]>}\` : K;
}[keyof T & string];

interface ServerConfig {
  name: string;
  mail: { host: string; port: number };
}

const setting: DotPath<ServerConfig> = "mail.prot";`,
      compilerError: `index.ts(10,7): error TS2820: Type '"mail.prot"' is not assignable to type 'DotPath<ServerConfig>'. Did you mean '"mail.port"'?`,
      code: `type DotPath<T> = {
  [K in keyof T & string]: T[K] extends object ? \`\${K}.\${DotPath<T[K]>}\` : K;
}[keyof T & string];

interface ServerConfig {
  name: string;
  mail: { host: string; port: number };
}

const labels: Record<DotPath<ServerConfig>, string> = {
  name: "Server name",
  "mail.host": "Outgoing mail server",
  "mail.port": "Port",
};

for (const [path, label] of Object.entries(labels)) {
  console.log(\`\${path.padEnd(10)} \${label}\`);
}`,
      compilerResult: `No errors.`,
      output: `name       Server name
mail.host  Outgoing mail server
mail.port  Port`,
      note: `Record forces labels to cover every path. Add a setting to ServerConfig and the compiler asks for its label.`
    },
    {
      heading: `6.2 Hit the depth limit once, on purpose`,
      level: `advanced`,
      paragraphs: [
        `Type-level loops are written as recursion, and the easiest way to understand the limit is to run into it. The helper below grows a tuple one element at a time until its length equals N. For small numbers it is instant. For a number in the thousands the compiler gives up.`,
        `The answer is almost never a cleverer type. Check the number at runtime and give the parameter the type number.`
      ],
      analogy: `Counting the seats of a small cinema by walking along the rows is fine. For a stadium you would look at the building plan.`,
      wrongCode: `type Slots<N extends number, Acc extends string[] = []> =
  Acc["length"] extends N ? Acc : Slots<N, [...Acc, string]>;

declare const stadium: Slots<5000>;`,
      compilerError: `index.ts(4,24): error TS2589: Type instantiation is excessively deep and possibly infinite.`,
      code: `type Slots<N extends number, Acc extends string[] = []> =
  Acc["length"] extends N ? Acc : Slots<N, [...Acc, string]>;

const minibus: Slots<4> = ["Wim", "Aya", "Jo", "Petra"];

function stadiumSeats(count: number): string[] {
  if (!Number.isInteger(count) || count < 1) {
    throw new RangeError(\`bad seat count \${count}\`);
  }
  return Array.from({ length: count }, (_, index) => \`seat \${index + 1}\`);
}

console.log(minibus.length, stadiumSeats(5000).at(-1));`,
      compilerResult: `No errors.`,
      output: `4 seat 5000`,
      note: `To find out which file makes tsc slow, run tsc --extendedDiagnostics and look at the instantiation count. A single type can account for most of it.`
    }
  ]
};
