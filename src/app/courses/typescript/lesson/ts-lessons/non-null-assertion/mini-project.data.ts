import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Luggage locker desk`,
  description: [
    `A luggage office stores suitcases and hands them back. A first version could have consisted of marks: the locker that is surely there, the ticket that surely exists. This one treats each missing value according to what it means. An unknown ticket is a normal event and gives a friendly text. A locker without a price is an error in the setup and throws. The label on the suitcase is optional and gets a default.`,
    `Count the places where you would have been tempted to write an exclamation mark. Then put one into the fee function in place of need, run the program again, and look at what the customer with ticket T3 is asked to pay.`
  ],
  code: `type Size = "small" | "large";

interface Deposit {
  ticket: string;
  size: Size;
  hours: number;
  label?: string;
}

function need<T>(value: T | null | undefined, what: string): T {
  if (value === null || value === undefined) {
    throw new Error(\`Setup error: \${what} is missing\`);
  }
  return value;
}

class LuggageDesk {
  private readonly deposits = new Map<string, Deposit>();

  constructor(private readonly pricePerHour: ReadonlyMap<Size, number>) {}

  store(deposit: Deposit): void {
    this.deposits.set(deposit.ticket, deposit);
  }

  private fee(deposit: Deposit): number {
    const price = need(this.pricePerHour.get(deposit.size), \`price for \${deposit.size}\`);
    return price * deposit.hours;
  }

  collect(ticket: string): string {
    const deposit = this.deposits.get(ticket);
    if (deposit === undefined) {
      return \`Ticket \${ticket} is unknown, please ask at the desk\`;
    }
    const total = this.fee(deposit);
    this.deposits.delete(ticket);
    return \`\${deposit.label ?? "Suitcase"}: \${total.toFixed(2)} EUR\`;
  }

  longestStay(): string {
    const [first, ...others] = [...this.deposits.values()];
    if (first === undefined) return "all lockers are empty";
    const longest = others.reduce((top, item) => (item.hours > top.hours ? item : top), first);
    return \`\${longest.ticket} has been here for \${longest.hours} h\`;
  }
}

const desk = new LuggageDesk(new Map<Size, number>([["small", 0.5]]));
desk.store({ ticket: "T1", size: "small", hours: 6, label: "Blue rucksack" });
desk.store({ ticket: "T2", size: "small", hours: 30 });
desk.store({ ticket: "T3", size: "large", hours: 2 });

console.log(desk.longestStay());
for (const ticket of ["T1", "T2", "T9", "T3"]) {
  try {
    console.log(desk.collect(ticket));
  } catch (error) {
    console.log(error instanceof Error ? error.message : "failed");
  }
}`,
  compilerResult: `No errors.`,
  output: `T2 has been here for 30 h
Blue rucksack: 3.00 EUR
Suitcase: 15.00 EUR
Ticket T9 is unknown, please ask at the desk
Setup error: price for large is missing`
};
