import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Rename and drop keys with as`,
  level: `advanced`,
  paragraphs: [
    `Since TypeScript 4.1 the loop can carry an as clause: [K in keyof T as NewName]. Whatever type you put there becomes the property name. With a template literal type you can add a prefix or suffix, with Capitalize or Uppercase you can change the case, and with never you make the property disappear.`,
    `keyof T may contain numbers and symbols besides strings. A template literal accepts strings and numbers but no symbols, so you will often see string & K or K & string, which narrows the key to its string part.`,
    `The property type on the right still uses the old K, because that is the key that exists in T. Only the name of the output changes.`
  ],
  analogy: `A museum relabels its storage boxes from "vase" to "2024-vase". The contents stay where they are, only the stickers change.`,
  wrongCode: `interface SeatInfo {
  row: number;
  zone: string;
}

type DataAttributes<T> = { [K in keyof T as \`data-\${string & K}\`]: string };

const attributes: DataAttributes<SeatInfo> = { "data-row": "12", zone: "balcony" };`,
  compilerError: `index.ts(8,66): error TS2322: Type '{ "data-row": string; zone: string; }' is not assignable to type 'DataAttributes<SeatInfo>'.
  Object literal may only specify known properties, and 'zone' does not exist in type 'DataAttributes<SeatInfo>'.`,
  code: `interface SeatInfo {
  row: number;
  zone: string;
}

type DataAttributes<T> = { [K in keyof T as \`data-\${string & K}\`]: string };

function toAttributes(seat: SeatInfo): DataAttributes<SeatInfo> {
  return { "data-row": String(seat.row), "data-zone": seat.zone };
}

const html = Object.entries(toAttributes({ row: 12, zone: "balcony" }))
  .map(([name, value]) => \`\${name}="\${value}"\`)
  .join(" ");
console.log(\`<button \${html}>Reserve</button>\`);`,
  compilerResult: `No errors.`,
  output: `<button data-row="12" data-zone="balcony">Reserve</button>`,
  note: `Keep renaming rules simple enough to say in one sentence. If you cannot, spell the type out.`,
  mistakes: [
    `Using the new name inside T[...]. The original object has no property called data-row.`,
    `Forgetting that two keys can be mapped to the same name. The property type then becomes a union of both, without a warning.`
  ],
  edgeCases: [
    `A mapped type with an as clause no longer turns arrays into arrays. Apply it to object types only.`
  ],
  subsections: [
    {
      heading: `3.1 Filter keys by their name`,
      level: `intermediate`,
      paragraphs: [
        `Because never removes a key, a conditional type in the as clause works as a filter. In the example, names that start with an underscore are private by convention, and the public view should not contain them.`,
        `The runtime function has to apply the same rule. Neither side knows about the other, so test the function against the type once.`
      ],
      analogy: `Before a tour of the office someone closes the doors marked "staff only". The building is the same, the route is shorter.`,
      wrongCode: `type PublicView<T> = { [K in keyof T as K extends \`_\${string}\` ? never : K]: T[K] };

interface Member {
  name: string;
  since: number;
  _notes: string;
}

function render(member: PublicView<Member>): string {
  return \`\${member.name}: \${member._notes}\`;
}`,
      compilerError: `index.ts(10,36): error TS2339: Property '_notes' does not exist on type 'PublicView<Member>'.`,
      code: `type PublicView<T> = { [K in keyof T as K extends \`_\${string}\` ? never : K]: T[K] };

interface Member {
  name: string;
  since: number;
  _notes: string;
}

function publicView<T extends object>(source: T): PublicView<T> {
  const visible = Object.entries(source).filter(([key]) => !key.startsWith("_"));
  return Object.fromEntries(visible) as PublicView<T>;
}

const member: Member = { name: "Hege", since: 2016, _notes: "pays late" };
console.log(publicView(member));`,
      compilerResult: `No errors.`,
      output: `{ name: 'Hege', since: 2016 }`,
      note: `Passing a full Member to a function that wants the public view compiles too, since extra properties are allowed. The type hides the property from the reader, it does not remove it from the object.`
    },
    {
      heading: `3.2 Index a union by one of its fields`,
      level: `advanced`,
      paragraphs: [
        `The thing you loop over does not have to be a key at all. With an as clause you may loop over a union of object types and choose the name from each member. That turns a discriminated union into a lookup object with one entry per variant.`,
        `A handler table built this way has two guarantees. Each variant has a handler, and each handler receives precisely its own variant.`
      ],
      analogy: `Sort a pile of letters into pigeonholes by the department on the envelope. The whole letter goes in, and the department is just the label on the slot.`,
      wrongCode: `type Payment =
  | { method: "card"; last4: string }
  | { method: "cash"; tendered: number };

type Handlers = { [P in Payment as P["method"]]: (payment: P) => string };

const describe: Handlers = {
  card: (payment) => \`card \${payment.last4}\`,
  cash: (payment) => \`cash \${payment.last4}\`,
};`,
      compilerError: `index.ts(9,38): error TS2339: Property 'last4' does not exist on type '{ method: "cash"; tendered: number; }'.`,
      code: `type Payment =
  | { method: "card"; last4: string }
  | { method: "cash"; tendered: number };

type Handlers = { [P in Payment as P["method"]]: (payment: P) => string };

const describe: Handlers = {
  card: (payment) => \`card ending \${payment.last4}\`,
  cash: (payment) => \`\${payment.tendered.toFixed(2)} in cash\`,
};

console.log(describe.card({ method: "card", last4: "0042" }));
console.log(describe.cash({ method: "cash", tendered: 20 }));`,
      compilerResult: `No errors.`,
      output: `card ending 0042
20.00 in cash`,
      note: `Calling describe[payment.method](payment) with an unnarrowed payment is still rejected, because the compiler does not link the two occurrences of payment. A switch, or a generic helper with an indexed access type, solves that.`
    }
  ]
};
