import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Parameters that ask for less`,
  level: `beginner`,
  paragraphs: [
    `A function signature is a list of demands. When a function that computes a delivery fee takes a full Order, it demands customer data, line items and payment status, and it reads the weight. Every caller has to come up with an Order. In a preview screen, where no order exists yet, the function cannot be used at all.`,
    `Pick only the properties you read. Existing callers keep working because an Order still fits. New callers can pass a small object. And somebody reading the signature knows at once what influences the result.`,
    `This is an old design rule, do not depend on what you do not use, made cheap by the type system.`
  ],
  analogy: `To mend a zip, the tailor needs the jacket. Not your address, not your shoe size and not the rest of your wardrobe.`,
  wrongCode: `interface Order {
  id: string;
  customer: string;
  weightKg: number;
  express: boolean;
}

function deliveryFee(order: Order): number {
  return order.weightKg * (order.express ? 3 : 1.5);
}

console.log(deliveryFee({ weightKg: 4, express: true }));`,
  compilerError: `index.ts(12,25): error TS2345: Argument of type '{ weightKg: number; express: true; }' is not assignable to parameter of type 'Order'.
  Type '{ weightKg: number; express: true; }' is missing the following properties from type 'Order': id, customer`,
  code: `interface Order {
  id: string;
  customer: string;
  weightKg: number;
  express: boolean;
}

function deliveryFee({ weightKg, express }: Pick<Order, "weightKg" | "express">): number {
  return weightKg * (express ? 3 : 1.5);
}

const order: Order = { id: "O-31", customer: "Mirela", weightKg: 2, express: false };
console.log(deliveryFee(order));
console.log(deliveryFee({ weightKg: 4, express: true }));`,
  compilerResult: `No errors.`,
  output: `3
12`,
  note: `Destructuring in the parameter list goes well with Pick. If the names in both places are the same, the signature is minimal.`,
  mistakes: [
    `Picking eleven of twelve properties. The gain is gone, take the whole type.`,
    `Passing a primitive wrapped in a Pick although a plain argument would do. For a single value, area(squareMetres: number) is simpler than area(room: Pick<Room, "squareMetres">).`
  ],
  edgeCases: [
    `An object literal passed directly must not contain more than the picked properties. A variable may. That is the usual check for unknown properties and not a rule of Pick.`
  ],
  subsections: [
    {
      heading: `2.1 Tests with small objects`,
      level: `beginner`,
      paragraphs: [
        `Tests show the benefit most clearly. A function with a picked parameter is called with an object that contains only what matters for the case. No factory, no as unknown as Order, no fields with the value "test".`,
        `Should the function start reading another property one day, the signature has to change, and each test that lacks the field is reported.`
      ],
      analogy: `To check whether a lamp works you need a lamp and a socket. You do not have to build a house around it.`,
      wrongCode: `interface Appointment {
  patient: string;
  doctor: string;
  startsAt: number;
  minutes: number;
}

function overlaps(a: Appointment, b: Appointment): boolean {
  return a.startsAt < b.startsAt + b.minutes && b.startsAt < a.startsAt + a.minutes;
}

console.log(overlaps({ startsAt: 540, minutes: 30 }, { startsAt: 560, minutes: 15 }));`,
      compilerError: `index.ts(12,22): error TS2345: Argument of type '{ startsAt: number; minutes: number; }' is not assignable to parameter of type 'Appointment'.
  Type '{ startsAt: number; minutes: number; }' is missing the following properties from type 'Appointment': patient, doctor`,
      code: `interface Appointment {
  patient: string;
  doctor: string;
  startsAt: number;
  minutes: number;
}

type Slot = Pick<Appointment, "startsAt" | "minutes">;

function overlaps(a: Slot, b: Slot): boolean {
  return a.startsAt < b.startsAt + b.minutes && b.startsAt < a.startsAt + a.minutes;
}

const cases: [Slot, Slot][] = [
  [{ startsAt: 540, minutes: 30 }, { startsAt: 560, minutes: 15 }],
  [{ startsAt: 540, minutes: 20 }, { startsAt: 560, minutes: 15 }],
];
for (const [a, b] of cases) console.log(overlaps(a, b));`,
      compilerResult: `No errors.`,
      output: `true
false`,
      note: `If your test files are full of assertions like as Appointment, the functions under test are asking for too much.`
    },
    {
      heading: `2.2 Picking methods from a service`,
      level: `intermediate`,
      paragraphs: [
        `Pick is not limited to data. A class or a service interface consists of properties too, some of which are functions. If your report needs only the find method of a repository with nine methods, pick that one. A stand-in for tests is then one line long.`,
        `Private members never show up in a Pick, since keyof does not list them. That is why a plain object can satisfy a picked class type although it could never satisfy the class itself when that has private fields.`
      ],
      analogy: `The night porter gets a key for the front door and the boiler room. It is the same lock system, but the ring in his pocket is small.`,
      wrongCode: `class InvoiceStore {
  private rows = new Map<string, number>();
  find(id: string): number | undefined {
    return this.rows.get(id);
  }
  save(id: string, cents: number): void {
    this.rows.set(id, cents);
  }
}

const fake: InvoiceStore = { find: () => 1200, save: () => {} };`,
      compilerError: `index.ts(11,7): error TS2741: Property 'rows' is missing in type '{ find: () => number; save: () => void; }' but required in type 'InvoiceStore'.`,
      code: `class InvoiceStore {
  private rows = new Map<string, number>();
  find(id: string): number | undefined {
    return this.rows.get(id);
  }
  save(id: string, cents: number): void {
    this.rows.set(id, cents);
  }
}

type InvoiceReader = Pick<InvoiceStore, "find">;

function reminder(store: InvoiceReader, id: string): string {
  const cents = store.find(id);
  return cents === undefined ? \`\${id}: not found\` : \`\${id}: please pay \${(cents / 100).toFixed(2)}\`;
}

const real = new InvoiceStore();
real.save("R-1", 4550);
console.log(reminder(real, "R-1"));
console.log(reminder({ find: () => 1200 }, "R-2"));`,
      compilerResult: `No errors.`,
      output: `R-1: please pay 45.50
R-2: please pay 12.00`,
      note: `The name InvoiceReader tells people that reminder cannot save anything. A read-only view of a service is one of the cheapest safety measures there are.`
    }
  ]
};
