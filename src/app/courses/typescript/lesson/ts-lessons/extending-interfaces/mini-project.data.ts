import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Fleet maintenance planner`,
  description: [
    `A small transport company runs vans, cargo bikes and a boat. All of them need maintenance, two of them have an engine and one has a certificate that can expire. The planner below builds those types from traits, keeps a common base for sorting and uses a union where the variants matter.`,
    `Look at who asks for what. nextDue takes any object with a service interval, oilNeeded takes anything with an engine, and only the report knows the complete union. Once it runs, add a trailer without an engine and see how few places need to change.`
  ],
  code: `interface Registered {
  readonly plate: string;
}
interface Serviced {
  lastServiceKm: number;
  currentKm: number;
  intervalKm: number;
}
interface Motorised {
  engineLitres: number;
}
interface Certified<Authority extends string> {
  certificate: { authority: Authority; validUntil: string };
}

interface VehicleBase extends Registered, Serviced {
  kind: string;
}
interface Van extends VehicleBase, Motorised {
  kind: "van";
  seats: number;
}
interface CargoBike extends VehicleBase {
  kind: "cargo-bike";
  batteryWh: number;
}
interface Boat extends VehicleBase, Motorised, Certified<"harbour office"> {
  kind: "boat";
}
type Vehicle = Van | CargoBike | Boat;

function nextDue(item: Serviced): number {
  return item.lastServiceKm + item.intervalKm - item.currentKm;
}

function oilNeeded(items: Motorised[]): number {
  return items.reduce((sum, item) => sum + item.engineLitres * 2, 0);
}

function mostUrgentFirst<T extends Serviced>(items: T[]): T[] {
  return [...items].sort((a, b) => nextDue(a) - nextDue(b));
}

function note(vehicle: Vehicle, today: string): string {
  switch (vehicle.kind) {
    case "van":
      return \`\${vehicle.seats} seats\`;
    case "cargo-bike":
      return \`\${vehicle.batteryWh} Wh battery\`;
    case "boat": {
      const { authority, validUntil } = vehicle.certificate;
      return validUntil < today ? \`EXPIRED, visit \${authority}\` : \`certified until \${validUntil}\`;
    }
  }
}

const van: Van = {
  kind: "van", plate: "VN-1", seats: 3, engineLitres: 2,
  lastServiceKm: 40000, currentKm: 58500, intervalKm: 20000,
};
const bike: CargoBike = {
  kind: "cargo-bike", plate: "CB-7", batteryWh: 500,
  lastServiceKm: 1000, currentKm: 3100, intervalKm: 2000,
};
const boat: Boat = {
  kind: "boat", plate: "BT-2", engineLitres: 4,
  lastServiceKm: 200, currentKm: 900, intervalKm: 5000,
  certificate: { authority: "harbour office", validUntil: "2027-01-31" },
};

for (const vehicle of mostUrgentFirst<Vehicle>([van, bike, boat])) {
  const due = nextDue(vehicle);
  const when = due <= 0 ? \`overdue by \${-due} km\` : \`due in \${due} km\`;
  console.log(\`\${vehicle.plate} \${when} (\${note(vehicle, "2027-04-01")})\`);
}
console.log("oil to order:", oilNeeded([van, boat]), "litres");`,
  compilerResult: `No errors.`,
  output: `CB-7 overdue by 100 km (500 Wh battery)
VN-1 due in 1500 km (3 seats)
BT-2 due in 4300 km (EXPIRED, visit harbour office)
oil to order: 12 litres`
};
