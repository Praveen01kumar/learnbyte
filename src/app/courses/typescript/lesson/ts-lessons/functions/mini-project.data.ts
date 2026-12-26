import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Ticket pricing engine`,
  description: [
    `A small theatre prices its tickets with rules: reduced price for students, a discount for groups, a surcharge on Saturdays. Each rule is a function with the same type, and a factory builds the configurable ones. The engine applies the rules in order and keeps a record of what each one did.`,
    `Notice how little the engine knows. It has no idea what the rules mean. Add a rule for a matinee and you will touch one list and nothing else.`
  ],
  code: `interface Booking {
  seats: number;
  weekday: "fri" | "sat" | "sun";
  student: boolean;
}

type PriceStep = (cents: number, booking: Booking) => number;

interface NamedStep {
  name: string;
  apply: PriceStep;
}

function percentOff(percent: number, when: (booking: Booking) => boolean): PriceStep {
  return (cents, booking) =>
    when(booking) ? Math.round((cents * (100 - percent)) / 100) : cents;
}

function surcharge(centsPerSeat: number, day: Booking["weekday"]): PriceStep {
  return (cents, booking) =>
    booking.weekday === day ? cents + centsPerSeat * booking.seats : cents;
}

const steps: NamedStep[] = [
  { name: "student", apply: percentOff(30, ({ student }) => student) },
  { name: "group", apply: percentOff(10, ({ seats }) => seats >= 8) },
  { name: "saturday", apply: surcharge(150, "sat") },
];

type Quote = { ok: true; cents: number; trail: string[] } | { ok: false; reason: string };

function quote(booking: Booking, seatCents: number, rules: readonly NamedStep[]): Quote {
  if (!Number.isInteger(booking.seats) || booking.seats < 1) {
    return { ok: false, reason: \`cannot sell \${booking.seats} seats\` };
  }
  let cents = booking.seats * seatCents;
  const trail: string[] = [];
  for (const { name, apply } of rules) {
    const next = apply(cents, booking);
    if (next !== cents) {
      trail.push(\`\${name} \${next > cents ? "+" : ""}\${next - cents}\`);
      cents = next;
    }
  }
  return { ok: true, cents, trail };
}

const bookings: Booking[] = [
  { seats: 2, weekday: "fri", student: false },
  { seats: 1, weekday: "sat", student: true },
  { seats: 10, weekday: "sat", student: false },
  { seats: 0, weekday: "sun", student: false },
];

for (const booking of bookings) {
  const result = quote(booking, 2400, steps);
  console.log(
    result.ok
      ? \`\${booking.seats} seat(s) \${booking.weekday}: \${(result.cents / 100).toFixed(2)} [\${result.trail.join("; ")}]\`
      : \`refused: \${result.reason}\`,
  );
}`,
  compilerResult: `No errors.`,
  output: `2 seat(s) fri: 48.00 []
1 seat(s) sat: 18.30 [student -720; saturday +150]
10 seat(s) sat: 231.00 [group -2400; saturday +1500]
refused: cannot sell 0 seats`
};
