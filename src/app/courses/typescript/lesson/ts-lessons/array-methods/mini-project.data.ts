import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Weekly box planner for a farm shop`,
  description: [
    `The planner reads order lines, checks them against the stock, groups them by pick-up day and prints a packing list. Each step uses the method that fits it: flatMap for parsing, a Map for lookups, reduce for totals, a copied sort for the output.`,
    `Look at the types between the steps. After parsing there is no undefined left, and no assertion was needed for it. All functions take readonly arrays, so the order of the original input is safe. An order that exceeds the stock is not dropped silently, it ends up in a list of its own.`
  ],
  code: `const days = ["Tue", "Fri"] as const;
type Day = (typeof days)[number];

interface OrderLine {
  readonly customer: string;
  readonly day: Day;
  readonly product: string;
  readonly quantity: number;
}

interface Plan {
  readonly packed: readonly OrderLine[];
  readonly short: readonly OrderLine[];
}

const isDay = (text: string): text is Day => days.some((day) => day === text);

function parseOrders(lines: readonly string[]): OrderLine[] {
  return lines.flatMap((line) => {
    const [customer = "", day = "", product = "", amount = ""] = line.split(",").map((part) => part.trim());
    const quantity = Number(amount);
    const valid = customer !== "" && product !== "" && Number.isInteger(quantity) && quantity > 0;
    return valid && isDay(day) ? [{ customer, day, product, quantity }] : [];
  });
}

function planBoxes(orders: readonly OrderLine[], stock: ReadonlyMap<string, number>): Plan {
  const left = new Map(stock);
  const packed: OrderLine[] = [];
  const short: OrderLine[] = [];
  for (const order of orders) {
    const available = left.get(order.product) ?? 0;
    if (available >= order.quantity) {
      left.set(order.product, available - order.quantity);
      packed.push(order);
    } else {
      short.push(order);
    }
  }
  return { packed, short };
}

function totals(orders: readonly OrderLine[]): Record<string, number> {
  return orders.reduce<Record<string, number>>((sums, { product, quantity }) => {
    sums[product] = (sums[product] ?? 0) + quantity;
    return sums;
  }, {});
}

const orders = parseOrders([
  "Wanda, Fri, eggs, 12",
  "Ola, Tue, squash, 2",
  "Bashir, Fri, squash, 3",
  "Ola, Tue, eggs, 6",
  "Ola, Sun, eggs, 6",
  "Bashir, Fri, eggs, some",
]);
const plan = planBoxes(orders, new Map([["eggs", 20], ["squash", 4]]));

for (const day of days) {
  const list = plan.packed
    .filter((order) => order.day === day)
    .sort((a, b) => a.customer.localeCompare(b.customer, "en") || a.product.localeCompare(b.product, "en"));
  console.log(\`\${day}:\`, list.map((o) => \`\${o.customer} \${o.quantity} \${o.product}\`).join("; ") || "nothing");
}
console.log("harvest:", Object.entries(totals(plan.packed)).map(([name, sum]) => \`\${sum} \${name}\`).join(", "));
console.log("short:", plan.short.map((order) => \`\${order.customer} (\${order.product})\`).join(", "));`,
  compilerResult: `No errors.`,
  output: `Tue: Ola 6 eggs; Ola 2 squash
Fri: Wanda 12 eggs
harvest: 18 eggs, 2 squash
short: Bashir (squash)`
};
