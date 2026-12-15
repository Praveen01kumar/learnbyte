import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Password rules checker`,
    task: `Write hasMinLength(text, min), hasDigit(text) and hasUpper(text), each returning a boolean, and a function strengthLabel that returns the literal type "weak" | "ok" | "strong" depending on how many of the three rules pass (all three is strong, two is ok). Print the label for "abc", "abcdefgh1" and "Abcdefgh1".`,
    hint: `Number(true) is 1, so you can add the boolean results after converting them, or count with a small if chain. Annotate the return type with the literal union so a typo is a compile error.`,
    solution: `function hasMinLength(text: string, min: number): boolean {
  return text.length >= min;
}
function hasDigit(text: string): boolean {
  return /\\d/.test(text);
}
function hasUpper(text: string): boolean {
  return /[A-Z]/.test(text);
}

function strengthLabel(text: string): "weak" | "ok" | "strong" {
  const passed = Number(hasMinLength(text, 8)) + Number(hasDigit(text)) + Number(hasUpper(text));
  if (passed === 3) return "strong";
  return passed === 2 ? "ok" : "weak";
}

console.log(strengthLabel("abc"), strengthLabel("abcdefgh1"), strengthLabel("Abcdefgh1"));`,
    expectedOutput: `weak ok strong`
  },
  {
    title: `Event order total in whole cents`,
    task: `A ticket costs 1850 cents and the desk adds a service fee of 3.5 percent, stored as 350 basis points. Write orderTotalCents(unitCents, quantity, feeBasisPoints) that returns a whole number of cents, rounded with Math.round, and print the result for 3 tickets formatted as US dollars with Intl.NumberFormat.`,
    hint: `Multiply first and divide last, so you only round once: unitCents * quantity * (10000 + feeBasisPoints) / 10000. Reuse one formatter instead of building a new one per call.`,
    solution: `function orderTotalCents(unitCents: number, quantity: number, feeBasisPoints: number): number {
  return Math.round((unitCents * quantity * (10000 + feeBasisPoints)) / 10000);
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const total = orderTotalCents(1850, 3, 350);
console.log(total, usd.format(total / 100));
console.log(Number.isSafeInteger(total));`,
    expectedOutput: `5744 $57.44
true`
  },
  {
    title: `Library card numbers as bigint`,
    task: `Card numbers are issued from a shared counter that can pass the safe-integer limit. Keep the last issued number as a bigint, write nextCardNumber(last: bigint): bigint, and send the next two numbers over JSON as strings, then read them back as bigint again and confirm they match.`,
    hint: `JSON.stringify throws on a bigint, so convert with toString() before stringifying. Use BigInt(text) on the way back. Remember that BigInt arithmetic needs the n suffix on literals.`,
    solution: `function nextCardNumber(last: bigint): bigint {
  return last + 1n;
}

const lastIssued = 9007199254740991n;
const first = nextCardNumber(lastIssued);
const second = nextCardNumber(first);

const payload = JSON.stringify({ cards: [first.toString(), second.toString()] });
console.log(payload);

const restored: { cards: string[] } = JSON.parse(payload);
console.log(restored.cards.map((text) => BigInt(text)).every((card, index) => card === [first, second][index]));`,
    expectedOutput: `{"cards":["9007199254740992","9007199254740993"]}
true`
  },
  {
    title: `Overdue fines with null handling`,
    task: `Write fineFor(cardNumber: number): number | null that knows two cards (1001 owes 0 cents, 1002 owes 450 cents) and returns null for anything else. Then write fineMessage(cardNumber) that prints "no such card" for null, "no fine" for zero, and the amount in cents otherwise. Use === null and make sure the zero case works.`,
    hint: `Do not use || or a plain truthiness test: 0 is a valid fine. Narrow with === null first, and then compare with 0.`,
    solution: `function fineFor(cardNumber: number): number | null {
  if (cardNumber === 1001) return 0;
  if (cardNumber === 1002) return 450;
  return null;
}

function fineMessage(cardNumber: number): string {
  const fine = fineFor(cardNumber);
  if (fine === null) return "no such card";
  return fine === 0 ? "no fine" : \`\${fine} cents due\`;
}

console.log(fineMessage(1001), "|", fineMessage(1002), "|", fineMessage(1003));
console.log(fineFor(1001) || 999, fineFor(1001) ?? 999);`,
    expectedOutput: `no fine | 450 cents due | no such card
999 0`
  },
  {
    title: `Branded ticket id with an exhaustive status label`,
    task: `Define a branded TicketId and a union TicketStatus of "booked", "checked-in" and "refunded". Write parseTicketId(raw: string | number | null): TicketId | null that accepts strings of the form TCK-0000 (after trimming and uppercasing) and rejects everything else, and statusLabel(status) using a switch with a never check. Print the results for a valid id, an invalid id and each status.`,
    hint: `Start the parse function with a typeof check, because the raw value may be a number or null. Put the only cast to TicketId right after the regular expression test.`,
    solution: `type TicketId = string & { readonly __brand: "TicketId" };
type TicketStatus = "booked" | "checked-in" | "refunded";

function parseTicketId(raw: string | number | null): TicketId | null {
  if (typeof raw !== "string") return null;
  const cleaned = raw.trim().toUpperCase();
  return /^TCK-\\d{4}$/.test(cleaned) ? (cleaned as TicketId) : null;
}

function statusLabel(status: TicketStatus): string {
  switch (status) {
    case "booked":
      return "waiting at home";
    case "checked-in":
      return "inside the hall";
    case "refunded":
      return "money returned";
    default: {
      const unhandled: never = status;
      return unhandled;
    }
  }
}

console.log(parseTicketId(" tck-0042 "), parseTicketId("TCK-42"), parseTicketId(42));
console.log(statusLabel("booked"), "/", statusLabel("checked-in"), "/", statusLabel("refunded"));`,
    expectedOutput: `TCK-0042 null null
waiting at home / inside the hall / money returned`
  }
];
