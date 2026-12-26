import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A typed inventory for a tool library`,
  description: [
    `Neighbours borrow drills, ladders and tents from a small tool library. The inventory class works for any kind of thing with an id, keeps track of loans, and announces changes to listeners. A subclass for power tools adds a rule about inspection dates, without touching the base class.`,
    `Pay attention to three spots. The type of Loan depends on the class parameter, the static factory declares its own, and the subclass fixes the parameter but still inherits every method with suitable types.`,
    `A sensible next step is a method overdue(day) returning loans past their due date. Try to write it so that callers can read the item's own fields without a cast.`
  ],
  code: `interface Lendable {
  id: string;
  name: string;
}

interface Loan<Item> {
  item: Item;
  borrower: string;
  dueDay: number;
}

type LoanEvent<Item> = { kind: "lent" | "returned"; loan: Loan<Item> };

class Inventory<Item extends Lendable> {
  private readonly loans = new Map<string, Loan<Item>>();
  private readonly listeners: ((event: LoanEvent<Item>) => void)[] = [];

  protected constructor(protected readonly items: ReadonlyMap<string, Item>) {}

  static stock<Item extends Lendable>(items: Item[]): Inventory<Item> {
    return new Inventory(new Map(items.map((item) => [item.id, item])));
  }

  onChange(listener: (event: LoanEvent<Item>) => void): this {
    this.listeners.push(listener);
    return this;
  }

  lend(id: string, borrower: string, today: number): Loan<Item> | string {
    const item = this.items.get(id);
    if (item === undefined) return \`no item \${id}\`;
    const existing = this.loans.get(id);
    if (existing !== undefined) return \`\${item.name} is with \${existing.borrower}\`;
    const loan = { item, borrower, dueDay: today + 7 };
    this.loans.set(id, loan);
    this.announce({ kind: "lent", loan });
    return loan;
  }

  giveBack(id: string): void {
    const loan = this.loans.get(id);
    if (loan === undefined) return;
    this.loans.delete(id);
    this.announce({ kind: "returned", loan });
  }

  private announce(event: LoanEvent<Item>): void {
    for (const listener of this.listeners) listener(event);
  }
}

interface PowerTool extends Lendable {
  watts: number;
  inspectedOnDay: number;
}

class PowerToolInventory extends Inventory<PowerTool> {
  constructor(tools: PowerTool[]) {
    super(new Map(tools.map((tool) => [tool.id, tool])));
  }

  override lend(id: string, borrower: string, today: number): Loan<PowerTool> | string {
    const tool = this.items.get(id);
    if (tool !== undefined && today - tool.inspectedOnDay > 365) return \`\${tool.name} needs an inspection\`;
    return super.lend(id, borrower, today);
  }
}

const tents = Inventory.stock([{ id: "t1", name: "Dome tent", sleeps: 3 }]).onChange(({ kind, loan }) => {
  console.log(\`\${kind}: \${loan.item.name} for \${loan.item.sleeps}, \${loan.borrower}\`);
});
const tools = new PowerToolInventory([
  { id: "p1", name: "Drill", watts: 750, inspectedOnDay: 300 },
  { id: "p2", name: "Sander", watts: 300, inspectedOnDay: 10 },
]);

tents.lend("t1", "Farah", 400);
console.log(tents.lend("t1", "Gus", 401));
tents.giveBack("t1");

for (const id of ["p1", "p2", "p9"]) {
  const result = tools.lend(id, "Gus", 400);
  console.log(typeof result === "string" ? result : \`\${result.item.watts} W until day \${result.dueDay}\`);
}`,
  compilerResult: `No errors.`,
  output: `lent: Dome tent for 3, Farah
Dome tent is with Farah
returned: Dome tent for 3, Farah
750 W until day 407
Sander needs an inspection
no item p9`
};
