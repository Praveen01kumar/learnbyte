import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `7. When Pick is the wrong tool`,
  level: `intermediate`,
  paragraphs: [
    `A picked type is tied to its source. That is the point of it, and it can also be the problem. If a message format for a partner is defined as a Pick of a database row, a harmless rename in the database changes the message. The compiler will tell you about code that breaks. It cannot tell you about the partner's code.`,
    `Look at the number of keys as well. Up to five or six, a Pick reads like a sentence. Beyond that you scan a list of strings without types, and a plain interface would be more informative.`,
    `And look for a missing concept. If "street", "zip" and "city" are picked together in four files, there is an Address hiding in the type. Extract it, give it a name, and the Picks disappear by themselves.`
  ],
  analogy: `Borrowing sugar from the neighbour is fine. If you go over every morning, it is time to buy your own.`,
  wrongCode: `interface Guest {
  name: string;
  street: string;
  city: string;
}

type AddressPart = Pick<Guest, "street" | "city">;

const venue: AddressPart = { street: "Quay 3", city: "Bergen", name: "Boathouse" };`,
  compilerError: `index.ts(9,64): error TS2322: Type '{ street: string; city: string; name: string; }' is not assignable to type 'AddressPart'.
  Object literal may only specify known properties, and 'name' does not exist in type 'AddressPart'.`,
  code: `interface Address {
  street: string;
  city: string;
}

interface Guest {
  name: string;
  address: Address;
}

const printAddress = ({ street, city }: Address): string => \`\${street}, \${city}\`;

const guest: Guest = { name: "Signe", address: { street: "Hill Rd 8", city: "Bergen" } };
console.log(printAddress(guest.address));
console.log(printAddress({ street: "Quay 3", city: "Bergen" }));`,
  compilerResult: `No errors.`,
  output: `Hill Rd 8, Bergen
Quay 3, Bergen`,
  note: `A venue has an address too, but it is not a guest. Pick would have suggested a relationship that does not exist.`,
  mistakes: [
    `Deriving external formats from internal types because it saves ten lines.`,
    `Repeating the same Pick in several signatures without an alias.`
  ],
  edgeCases: [
    `Error messages show the alias if there is one, and the whole Pick expression otherwise. A name pays off with every error you read.`
  ],
  subsections: [
    {
      heading: `7.1 Pick or Omit, the short version`,
      level: `beginner`,
      paragraphs: [
        `Ask what should happen with a field that does not exist yet. If the derived type should get it, use Omit. If it should not, use Pick. For inputs you mostly want the first, for outputs the second.`,
        `If you still cannot decide, use Pick. Forgetting a field that should have been included leads to a compile error or a visible gap. Including a field by accident leads to nothing you would notice.`
      ],
      analogy: `"Invite the whole street except number 9" and "invite numbers 3, 5 and 7" mean the same today. Then someone moves into number 11.`,
      wrongCode: `interface Vehicle {
  plate: string;
  colour: string;
  gpsTrace: string[];
}

type OnMap = Pick<Vehicle, "plate" | "colour">;
const dot: OnMap = { plate: "KR 204" };`,
      compilerError: `index.ts(8,7): error TS2741: Property 'colour' is missing in type '{ plate: string; }' but required in type 'OnMap'.`,
      code: `interface Vehicle {
  plate: string;
  colour: string;
  gpsTrace: string[];
}

type OnMap = Pick<Vehicle, "plate" | "colour">;
type VehicleInput = Omit<Vehicle, "gpsTrace">;

const input: VehicleInput = { plate: "KR 204", colour: "red" };
const stored: Vehicle = { ...input, gpsTrace: [] };
const dot: OnMap = { plate: stored.plate, colour: stored.colour };
console.log(dot);`,
      compilerResult: `No errors.`,
      output: `{ plate: 'KR 204', colour: 'red' }`,
      note: `Both types have the same members at the moment. Their names and their definitions tell the next developer which one may grow.`
    },
    {
      heading: `7.2 Writing the contract by hand and checking it`,
      level: `intermediate`,
      paragraphs: [
        `For external formats, write the interface out and let a mapping function connect it to your internal type. You lose the automatic coupling and gain a place where a change is decided. When a field in the source is renamed, the mapping function breaks, and the contract stays.`
      ],
      analogy: `An embassy translates its letters. The wording at home may change every week, and what goes out remains in the agreed form.`,
      wrongCode: `interface SensorRow {
  sensor_id: string;
  temp_c: number;
}

interface SensorMessage {
  sensor: string;
  celsius: number;
}

const toMessage = (row: SensorRow): SensorMessage => ({ sensor: row.sensor_id, celsius: row.temperature });`,
      compilerError: `index.ts(11,93): error TS2339: Property 'temperature' does not exist on type 'SensorRow'.`,
      code: `interface SensorRow {
  sensor_id: string;
  temp_c: number;
  calibrated_by: string;
}

interface SensorMessage {
  sensor: string;
  celsius: number;
}

function toMessage({ sensor_id, temp_c }: Pick<SensorRow, "sensor_id" | "temp_c">): SensorMessage {
  return { sensor: sensor_id, celsius: temp_c };
}

console.log(toMessage({ sensor_id: "S-11", temp_c: 4.5 }));`,
      compilerResult: `No errors.`,
      output: `{ sensor: 'S-11', celsius: 4.5 }`,
      note: `Pick has moved to the parameter, where it describes what is read. The outgoing shape is independent.`
    }
  ]
};
