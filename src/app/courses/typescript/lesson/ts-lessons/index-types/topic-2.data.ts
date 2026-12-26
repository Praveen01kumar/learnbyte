import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Follow a path into nested types`,
  level: `intermediate`,
  paragraphs: [
    `Lookups can be chained. Each pair of brackets works on the result of the previous one, so Admission["patient"]["address"] walks two levels down. That is how you reach a piece of a large type without its author having given it a name.`,
    `This comes up with generated types, for REST clients, GraphQL queries or database rows. They tend to be deep, and they are regenerated regularly, so changing them by hand is out of the question. A chain of lookups survives the regeneration, and if a level has been renamed you find out immediately.`,
    `Give the result an alias. The name tells the reader what the piece means in your code, and the path has to be written only once.`
  ],
  analogy: `"Third floor, second door, top shelf" leads you to the box as long as nobody renovates. If the second door is gone, you notice at the door, not after opening the wrong box.`,
  wrongCode: `interface Admission {
  patient: {
    name: string;
    address: { city: string; postcode: string };
  };
  ward: number;
}

type Address = Admission["patient"]["address"];

const address: Address = { city: "Bergen" };`,
  compilerError: `index.ts(11,7): error TS2741: Property 'postcode' is missing in type '{ city: string; }' but required in type '{ city: string; postcode: string; }'.`,
  code: `interface Admission {
  patient: {
    name: string;
    address: { city: string; postcode: string };
  };
  ward: number;
}

type Address = Admission["patient"]["address"];

function envelope(name: string, address: Address): string {
  return \`\${name}, \${address.postcode} \${address.city}\`;
}

const admission: Admission = {
  patient: { name: "Signe Dahl", address: { city: "Bergen", postcode: "5003" } },
  ward: 7,
};
console.log(envelope(admission.patient.name, admission.patient.address));`,
  compilerResult: `No errors.`,
  output: `Signe Dahl, 5003 Bergen`,
  note: `If the big type is your own, turn it around: declare interface Address first and use it inside Admission. Lookups are for types you do not control.`,
  mistakes: [
    `Repeating the same three-level path in several files. Export one alias next to the source type.`,
    `Building chains so long that no one can say what they point at. Name the stations on the way.`
  ],
  edgeCases: [
    `Lookups are resolved while checking and cost practically nothing. They produce no code.`
  ],
  subsections: [
    {
      heading: `2.1 Paths with optional parts`,
      level: `intermediate`,
      paragraphs: [
        `As soon as one level on the way is optional, the chain breaks. The type of that level includes undefined, and undefined has no properties. The message says that the property does not exist on a type that ends in "| undefined".`,
        `There is no optional chaining for types. NonNullable takes its place: wrap the optional level, then continue with the next bracket.`
      ],
      analogy: `The route goes over a drawbridge. On paper you assume it is down and plan the rest of the way. When you travel you still have to look.`,
      wrongCode: `interface WebOrder {
  id: string;
  delivery?: { slot: { day: string; hour: number } };
}

type Slot = WebOrder["delivery"]["slot"];`,
      compilerError: `index.ts(6,34): error TS2339: Property 'slot' does not exist on type '{ slot: { day: string; hour: number; }; } | undefined'.`,
      code: `interface WebOrder {
  id: string;
  delivery?: { slot: { day: string; hour: number } };
}

type Slot = NonNullable<WebOrder["delivery"]>["slot"];

function describeSlot(slot: Slot): string {
  return \`\${slot.day} at \${slot.hour}:00\`;
}

const orders: WebOrder[] = [
  { id: "W-1", delivery: { slot: { day: "Tuesday", hour: 18 } } },
  { id: "W-2" },
];
for (const { id, delivery } of orders) {
  console.log(id, delivery ? describeSlot(delivery.slot) : "pick up in store");
}`,
      compilerResult: `No errors.`,
      output: `W-1 Tuesday at 18:00
W-2 pick up in store`,
      note: `NonNullable changes the type only. The orders without a delivery still exist, so the runtime check stays.`
    },
    {
      heading: `2.2 One lookup for the shape, another for the function`,
      level: `intermediate`,
      paragraphs: [
        `Lookups combine well with ReturnType and Parameters. If a service object has a method that returns a nested structure, you can go from the object type to the method, to its result, to a property. Read such a chain in the order it is written, one station at a time.`,
        `The result of an async method is a promise, so Awaited goes in between. Break the chain there and give the awaited result a name.`
      ],
      analogy: `To find out what is in the soup you ask for the kitchen, then the cook, then the recipe. Each answer tells you where to ask next.`,
      wrongCode: `interface ClinicApi {
  findSlots(day: string): Promise<{ doctor: string; times: string[] }>;
}

type SlotTimes = ReturnType<ClinicApi["findSlots"]>["times"];`,
      compilerError: `index.ts(5,53): error TS2339: Property 'times' does not exist on type 'Promise<{ doctor: string; times: string[]; }>'.`,
      code: `interface ClinicApi {
  findSlots(day: string): Promise<{ doctor: string; times: string[] }>;
}

type SlotResult = Awaited<ReturnType<ClinicApi["findSlots"]>>;
type SlotTimes = SlotResult["times"];

const fakeApi: ClinicApi = {
  findSlots: async (day) => ({ doctor: "Dr. Aalto", times: [\`\${day} 09:20\`, \`\${day} 11:00\`] }),
};

function earliest(times: SlotTimes): string {
  return [...times].sort()[0];
}

const result = await fakeApi.findSlots("Mon");
console.log(result.doctor, "->", earliest(result.times));`,
      compilerResult: `No errors.`,
      output: `Dr. Aalto -> Mon 09:20`,
      note: `The error in the wrong version mentions Promise. That word in a lookup error nearly always means that an Awaited is missing.`
    }
  ]
};
