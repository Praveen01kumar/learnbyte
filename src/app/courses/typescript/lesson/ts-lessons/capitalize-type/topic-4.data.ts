import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Renaming keys in mapped types`,
  level: `intermediate`,
  paragraphs: [
    `Names are half of the story. An object with handlers also needs the right function type under each name. Mapped types with an as clause, available since 4.1, do both at once: you walk over the keys of a payload map, and as decides what each key is called in the result.`,
    `The pattern reads like this: [K in keyof Events as on\${Capitalize<K>}]: (payload: Events[K]) => void. The variable K still holds the original key on the right side of the colon, so Events[K] finds the payload that belongs to it. The rename affects only the resulting property name.`,
    `One detail stops the first attempt of most people. keyof can include numbers and symbols, and Capitalize wants a string. Write Capitalize<string & K> and the non-string keys turn into never, which removes them.`
  ],
  analogy: `Moving offices, you relabel each box and leave the contents where they are. The new label says "Finance, second floor", and inside are the same folders as before.`,
  wrongCode: `interface OrderEvents {
  created: { orderId: string };
  shipped: { orderId: string; carrier: string };
}

type OrderHandlers = {
  [K in keyof OrderEvents as \`on\${Capitalize<K>}\`]: (payload: OrderEvents[K]) => void;
};

const handlers: OrderHandlers = {
  onCreated: (payload) => console.log(payload.carrier),
  onShipped: (payload) => console.log(payload.carrier),
};`,
  compilerError: `index.ts(11,47): error TS2339: Property 'carrier' does not exist on type '{ orderId: string; }'.`,
  code: `interface OrderEvents {
  created: { orderId: string };
  shipped: { orderId: string; carrier: string };
}

type HandlersOf<Events> = {
  [K in keyof Events as \`on\${Capitalize<string & K>}\`]: (payload: Events[K]) => void;
};

const handlers: HandlersOf<OrderEvents> = {
  onCreated: ({ orderId }) => console.log("new order", orderId),
  onShipped: ({ orderId, carrier }) => console.log(orderId, "left with", carrier),
};

handlers.onCreated({ orderId: "A-311" });
handlers.onShipped({ orderId: "A-311", carrier: "Nordpost" });`,
  compilerResult: `No errors. The payload parameters need no annotations, because the mapped type gives each handler its own payload.`,
  output: `new order A-311
A-311 left with Nordpost`,
  note: `With a concrete interface that has only string keys, plain Capitalize<K> is accepted, as the wrong example shows by failing for a different reason. In a generic alias the compiler cannot know the keys, and there string & K is required.`,
  mistakes: [
    `Forgetting string & K in a generic mapped type and reaching for as any to silence the error.`,
    `Expecting the as clause to rename properties on a real object. It produces a type. Some code still has to create an object with those keys.`
  ],
  edgeCases: [
    `Remapping with a template keeps optional and readonly markers, because the mapped type still walks over keyof the source.`
  ],
  subsections: [
    {
      heading: `4.1 Setter methods from a settings object`,
      level: `intermediate`,
      paragraphs: [
        `Handlers are not the only names that follow a rule. Setters do as well: volume becomes setVolume, and its argument has whatever type volume has. The mapped type is nearly identical, only the prefix and the function type differ.`,
        `The implementation builds the methods in a loop. Inside the loop the compiler sees strings, so the function ends with one assertion. Everyone who calls it gets a fully typed object.`
      ],
      analogy: `A mixing desk has one slider for each channel, labelled after the channel. Buy a desk with more channels and it arrives with more sliders. You never order sliders separately.`,
      wrongCode: `interface AudioSettings {
  volume: number;
  muted: boolean;
}

type SettersOf<T> = {
  [K in keyof T as \`set\${Capitalize<string & K>}\`]: (value: T[K]) => void;
};

declare const audio: SettersOf<AudioSettings>;
audio.setMuted("yes");`,
      compilerError: `index.ts(11,16): error TS2345: Argument of type 'string' is not assignable to parameter of type 'boolean'.`,
      code: `type SettersOf<T> = {
  [K in keyof T as \`set\${Capitalize<string & K>}\`]: (value: T[K]) => void;
};

function createSetters<T extends object>(target: T): SettersOf<T> {
  const setters: Record<string, (value: never) => void> = {};
  for (const key of Object.keys(target)) {
    const name = "set" + key.charAt(0).toUpperCase() + key.slice(1);
    setters[name] = (value) => {
      Object.assign(target, { [key]: value });
    };
  }
  return setters as SettersOf<T>;
}

const audio = { volume: 40, muted: false };
const controls = createSetters(audio);
controls.setVolume(65);
controls.setMuted(true);
console.log(Object.keys(controls).join(", "));
console.log(audio);`,
      compilerResult: `No errors.`,
      output: `setVolume, setMuted
{ volume: 65, muted: true }`,
      note: `Loops over keys and precise types rarely agree. Accept one assertion at the boundary and write a test that checks the generated names.`
    },
    {
      heading: `4.2 Keys that vanish and keys that collide`,
      level: `advanced`,
      paragraphs: [
        `An as clause can also drop keys. If it evaluates to never for some K, that property is missing from the result. This lets you keep only the members you want and rename them in the same step.`,
        `Collisions are the quieter risk. Capitalize maps both size and Size to Size. When two source keys land on one name, the mapped type does not warn you. The property gets a union of both value types, and at runtime the later assignment wins.`
      ],
      analogy: `Two parcels addressed to "Flat 3" end up in the same letterbox. The postman did his job. The problem was created by whoever wrote the addresses.`,
      wrongCode: `interface TicketRow {
  seat: number;
  buyer: string;
  internalNote: string;
}

type PublicTitles = {
  [K in keyof TicketRow as K extends \`internal\${string}\` ? never : Capitalize<K>]: TicketRow[K];
};

const printed: PublicTitles = { Seat: 14, Buyer: "Oona", InternalNote: "vip" };`,
      compilerError: `index.ts(11,58): error TS2322: Type '{ Seat: number; Buyer: string; InternalNote: string; }' is not assignable to type 'PublicTitles'.
  Object literal may only specify known properties, and 'InternalNote' does not exist in type 'PublicTitles'.`,
      code: `interface TicketRow {
  seat: number;
  buyer: string;
  internalNote: string;
}

type PublicTitles = {
  [K in keyof TicketRow as K extends \`internal\${string}\` ? never : Capitalize<K>]: TicketRow[K];
};

type Clash = { [K in "size" | "Size" as Capitalize<K>]: K };
const clash: Clash = { Size: "size" };

const printed: PublicTitles = { Seat: 14, Buyer: "Oona" };
console.log(printed);
console.log(clash.Size);`,
      compilerResult: `No errors.`,
      output: `{ Seat: 14, Buyer: 'Oona' }
size`,
      note: `The type of clash.Size is "size" | "Size". If you see an unexpected union in a remapped type, look for two keys that became one.`
    }
  ]
};
