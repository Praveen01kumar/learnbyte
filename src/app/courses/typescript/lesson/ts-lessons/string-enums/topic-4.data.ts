import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Members as keys, lists and subsets`,
  level: `intermediate`,
  paragraphs: [
    `Because the object holds plain text in both columns, a string enum is pleasant to iterate. Object.keys gives the names, Object.values gives the members, Object.entries gives both. No reverse entries get in the way as they do with numeric enums.`,
    `This makes a string enum a handy source for everything that lists choices: menus, help texts, validation messages. The order is the order of declaration.`,
    `Labels for users do not belong in the enum. Put them in a Record next to it. That way translators can change them and no stored value is affected.`
  ],
  analogy: `A theatre has a list of roles, and for each production a poster with the actors. The list of roles stays when the poster is reprinted.`,
  wrongCode: `enum Instrument {
  Cello = "cello",
  Oboe = "oboe",
  Harp = "harp",
}

const label: Record<Instrument, string> = {
  [Instrument.Cello]: "Cello",
  [Instrument.Oboe]: "Oboe",
  harpp: "Harp",
};`,
  compilerError: `index.ts(10,3): error TS2322: Type '{ cello: string; oboe: string; harpp: string; }' is not assignable to type 'Record<Instrument, string>'.
  Object literal may only specify known properties, but 'harpp' does not exist in type 'Record<Instrument, string>'. Did you mean to write 'harp'?`,
  code: `enum Instrument {
  Cello = "cello",
  Oboe = "oboe",
  Harp = "harp",
}

const label: Record<Instrument, string> = {
  [Instrument.Cello]: "Cello (strings)",
  [Instrument.Oboe]: "Oboe (woodwind)",
  [Instrument.Harp]: "Harp (strings)",
};

const options = Object.values(Instrument).map((value) => ({ value, text: label[value] }));
console.log(options[0]);
console.log(Object.entries(Instrument).map(([name, value]) => \`\${name}=\${value}\`).join("; "));`,
  compilerResult: `No errors.`,
  output: `{ value: 'cello', text: 'Cello (strings)' }
Cello=cello; Oboe=oboe; Harp=harp`,
  note: `Build the options once at module level. The members do not change while the program runs.`,
  mistakes: [
    `Storing labels as enum values. The first translation or spelling fix then becomes a data migration.`,
    `Writing the list of choices by hand next to the enum. It is out of date after the next member.`
  ],
  edgeCases: [
    `Record<Instrument, string> demands all members. Use Partial<Record<Instrument, string>> when some may be missing, and handle undefined.`
  ],
  subsections: [
    {
      heading: `4.1 Working with part of an enum`,
      level: `intermediate`,
      paragraphs: [
        `A function often accepts only some of the members. Exclude and Extract carve a subset out of the enum type, or you write the union of the members by hand. The compiler then rejects the others at the call.`,
        `For a runtime check over the subset you also need a list. Declare the list with as const and derive the type from it, and the two cannot drift apart.`
      ],
      analogy: `A lift with a key switch goes to every floor, but without the key only the buttons for the public floors react.`,
      wrongCode: `enum Role {
  Guest = "guest",
  Editor = "editor",
  Owner = "owner",
}

type Assignable = Exclude<Role, Role.Owner>;

function assign(name: string, role: Assignable): string {
  return \`\${name} is now \${role}\`;
}

assign("Noor", Role.Owner);`,
      compilerError: `index.ts(13,16): error TS2345: Argument of type 'Role.Owner' is not assignable to parameter of type 'Assignable'.`,
      code: `enum Role {
  Guest = "guest",
  Editor = "editor",
  Owner = "owner",
}

const assignableRoles = [Role.Guest, Role.Editor] as const;
type Assignable = (typeof assignableRoles)[number];

function assign(name: string, role: Assignable): string {
  return \`\${name} is now \${role}\`;
}

console.log(assign("Noor", Role.Editor));
console.log("choices:", assignableRoles.join(" or "));`,
      compilerResult: `No errors.`,
      output: `Noor is now editor
choices: guest or editor`,
      note: `Exclude over a list means: everything except these. A new member is then allowed by default. For permissions the list of allowed members is the safer direction.`
    },
    {
      heading: `4.2 Building other strings from members`,
      level: `advanced`,
      paragraphs: [
        `Template literal types combine enum values with fixed text. From the topics "stock" and "price" you can derive the event names "stock:changed" and "price:changed", and the compiler knows the complete list.`,
        `At runtime an ordinary template string produces the text. When you pass a member as a literal, TypeScript works out the exact result. For a variable of the enum type an annotation or as const keeps it precise.`
      ],
      analogy: `Street name plus house number makes an address. If you know all streets and all numbers, you know every address, without a list of addresses.`,
      wrongCode: `enum Feed {
  Stock = "stock",
  Price = "price",
}

type FeedEvent = \`\${Feed}:changed\`;
const event: FeedEvent = "stocks:changed";`,
      compilerError: `index.ts(7,7): error TS2820: Type '"stocks:changed"' is not assignable to type '"stock:changed" | "price:changed"'. Did you mean '"stock:changed"'?`,
      code: `enum Feed {
  Stock = "stock",
  Price = "price",
}

type FeedEvent = \`\${Feed}:changed\`;

const listeners = new Map<FeedEvent, string>();

function subscribe(feed: Feed, who: string): FeedEvent {
  const event: FeedEvent = \`\${feed}:changed\`;
  listeners.set(event, who);
  return event;
}

console.log(subscribe(Feed.Price, "shop window"));
console.log(listeners.get("price:changed"));`,
      compilerResult: `No errors.`,
      output: `price:changed
shop window`,
      note: `Such unions multiply. Two enums with 30 members each give 900 combinations, which is still fine. Three of them are not.`
    }
  ]
};
