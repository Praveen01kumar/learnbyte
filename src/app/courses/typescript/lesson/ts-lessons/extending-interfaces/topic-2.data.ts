import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Changing an inherited member`,
  level: `intermediate`,
  paragraphs: [
    `A derived interface may declare a member that the base already has. This replaces the inherited declaration, and it is allowed as long as the new type is assignable to the old one. In practice you may make a member more specific, never less.`,
    `The reason is the guarantee from the introduction. Code written against the base reads the member and trusts its declared type. If the base says status is a string, a child whose status is "open" keeps that promise. A child whose status is a number breaks it, and every function that takes the base would be lying.`,
    `A violation is reported as TS2430, "Interface X incorrectly extends interface Y", with the offending member on the next lines. Skip the first line when you read it. The useful information is at the bottom.`
  ],
  analogy: `A restaurant chain promises "a warm main dish". A branch may narrow that to "always curry". It may not decide to serve ice cubes, because people walked in on the strength of the promise.`,
  wrongCode: `interface Ticket {
  id: string;
  status: string;
}
interface LegacyTicket extends Ticket {
  id: number;
}`,
  compilerError: `index.ts(5,11): error TS2430: Interface 'LegacyTicket' incorrectly extends interface 'Ticket'.
  Types of property 'id' are incompatible.
    Type 'number' is not assignable to type 'string'.`,
  code: `interface Ticket {
  id: string;
  status: string;
}
interface OpenTicket extends Ticket {
  status: "open" | "waiting";
  assignedTo: string;
}

function headline(ticket: Ticket): string {
  return \`\${ticket.id} is \${ticket.status}\`;
}

const printerJam: OpenTicket = { id: "T-551", status: "waiting", assignedTo: "Noor" };
console.log(headline(printerJam));
console.log(printerJam.status === "waiting" ? \`ping \${printerJam.assignedTo}\` : "nothing to do");`,
  compilerResult: `No errors.`,
  output: `T-551 is waiting
ping Noor`,
  note: `Narrowing string to a union of literals is the most common useful override. It turns a loose base into something the compiler can check exhaustively.`,
  mistakes: [
    `Widening a member in the child, for example from string to string | null. The base promised a string, so this is TS2430.`,
    `Fixing TS2430 by loosening the base for everybody. One unusual child is a sign that it should not extend that base at all.`
  ],
  edgeCases: [
    `The check has one hole: writes. Through a variable of the base type somebody can set status to any string, and the object behind it is an OpenTicket. TypeScript accepts this.`
  ],
  subsections: [
    {
      heading: `2.1 Required, optional and readonly in the child`,
      level: `intermediate`,
      paragraphs: [
        `Modifiers can be changed too, under the same rule. An optional member may become required, because a value that is always there is fine for code prepared to see it missing. A required member cannot become optional.`,
        `For readonly there is no restriction. A child may drop readonly or add it, and the compiler considers both directions compatible. That is convenient and slightly alarming, as it means readonly gives no protection across an assignment.`
      ],
      analogy: `"Dogs may be on a lead" in the park rules, "dogs must be on a lead" in the playground rules. Whoever follows the strict sign also satisfies the relaxed one.`,
      wrongCode: `interface Shipment {
  code: string;
  weightKg?: number;
}
interface AnonymousShipment extends Shipment {
  code?: string;
}`,
      compilerError: `index.ts(5,11): error TS2430: Interface 'AnonymousShipment' incorrectly extends interface 'Shipment'.
  Types of property 'code' are incompatible.
    Type 'string | undefined' is not assignable to type 'string'.
      Type 'undefined' is not assignable to type 'string'.`,
      code: `interface Shipment {
  readonly code: string;
  weightKg?: number;
}
interface AirShipment extends Shipment {
  weightKg: number;
}

function airPrice(shipment: AirShipment): number {
  return Math.ceil(shipment.weightKg) * 12;
}
function describe(shipment: Shipment): string {
  return \`\${shipment.code}: \${shipment.weightKg ?? "not weighed"}\`;
}

const crate: AirShipment = { code: "AIR-3", weightKg: 4.2 };
console.log(airPrice(crate));
console.log(describe(crate));
console.log(describe({ code: "SEA-1" }));`,
      compilerResult: `No errors.`,
      output: `60
AIR-3: 4.2
SEA-1: not weighed`,
      note: `Making an optional member required in a child is a neat way to model "after this step the value exists". The function that needs the weight asks for AirShipment and skips the undefined check.`
    },
    {
      heading: `2.2 Redeclaring methods`,
      level: `advanced`,
      paragraphs: [
        `Methods follow the same assignability rule, applied to function types. The child's version may return something more specific. It may also accept more kinds of arguments than the parent's, since every call that was legal before still is.`,
        `Parameters are where theory and practice part ways. If the parent uses method shorthand, the comparison is lenient, and a child whose method accepts less than the parent's passes. If the parent declares a property with a function type, the strict comparison applies.`
      ],
      analogy: `A substitute pharmacist must accept every prescription the regular one accepts. One who only takes prescriptions for eye drops is not a substitute, however well he knows eye drops.`,
      wrongCode: `interface Importer {
  load: (source: string | URL) => string[];
}
interface FileImporter extends Importer {
  load: (source: string) => string[];
}`,
      compilerError: `index.ts(4,11): error TS2430: Interface 'FileImporter' incorrectly extends interface 'Importer'.
  Types of property 'load' are incompatible.
    Type '(source: string) => string[]' is not assignable to type '(source: string | URL) => string[]'.
      Types of parameters 'source' and 'source' are incompatible.
        Type 'string | URL' is not assignable to type 'string'.
          Type 'URL' is not assignable to type 'string'.`,
      code: `interface Importer {
  load: (source: string) => string[];
}
interface FlexibleImporter extends Importer {
  load: (source: string | string[]) => [string, ...string[]];
}

const csv: FlexibleImporter = {
  load: (source) => {
    const [first = "", ...rest] = typeof source === "string" ? source.split(",") : source;
    return [first, ...rest];
  },
};

function countRows(importer: Importer): number {
  return importer.load("ash,birch,cedar").length;
}

console.log(countRows(csv));
console.log(csv.load(["maple"])[0].toUpperCase());`,
      compilerResult: `No errors. The return type is narrowed to a non-empty tuple and the parameter is widened, and both directions are allowed.`,
      output: `3
MAPLE`,
      note: `Change load in Importer to method shorthand, load(source: string | URL): string[], and the error disappears. The danger does not.`
    }
  ]
};
