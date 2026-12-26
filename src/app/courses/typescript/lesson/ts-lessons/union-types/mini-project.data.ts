import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Price list for a climbing hall`,
  description: [
    `The front desk of a climbing hall sells day passes, blocks of ten visits and monthly plans. Visitors pay in different ways, and some discounts exclude each other. The project uses a literal union with a table, a union of object types, an either/or type for the discount, and a derived union for the products that can be refunded.`,
    `Run it, then add the product "trial". The compiler will take you to the table first and to the function afterwards. That is the working rhythm that unions give you.`
  ],
  code: `const products = ["day", "block", "month"] as const;
type Product = (typeof products)[number];
type Refundable = Exclude<Product, "day">;

const priceCents: Record<Product, number> = { day: 1400, block: 12000, month: 5900 };
const refundDays: Record<Refundable, number> = { block: 30, month: 14 };

type Discount =
  | { percent: number; voucher?: never }
  | { voucher: string; percent?: never };

type Payment = { cash: number } | { card: string } | "on account";

interface Sale {
  product: Product;
  payment: Payment;
  discount?: Discount;
}

const vouchers = new Map<string, number>([["CHALK5", 500]]);

function finalPrice(product: Product, discount: Discount | undefined): number {
  const full = priceCents[product];
  if (discount === undefined) return full;
  if (discount.percent !== undefined) return Math.round(full * (1 - discount.percent / 100));
  return Math.max(full - (vouchers.get(discount.voucher) ?? 0), 0);
}

function money(cents: number): string {
  return (cents / 100).toFixed(2);
}

function payText(payment: Payment, due: number): string {
  if (payment === "on account") return "added to the account";
  if ("cash" in payment) {
    const change = payment.cash - due;
    return change >= 0 ? \`change \${money(change)}\` : \`still missing \${money(-change)}\`;
  }
  return \`card \${payment.card}\`;
}

function isRefundable(product: Product): product is Refundable {
  return product in refundDays;
}

function receipt(sale: Sale): string {
  const due = finalPrice(sale.product, sale.discount);
  const refund = isRefundable(sale.product) ? \`refund within \${refundDays[sale.product]} days\` : "no refund";
  return \`\${sale.product} \${money(due)}, \${payText(sale.payment, due)}, \${refund}\`;
}

function parseProduct(text: string): Product | undefined {
  return products.find((product) => product === text);
}

const sales: Sale[] = [
  { product: "day", payment: { cash: 2000 } },
  { product: "block", payment: { card: "ends 0412" }, discount: { percent: 15 } },
  { product: "month", payment: "on account", discount: { voucher: "CHALK5" } },
  { product: "day", payment: { cash: 1000 }, discount: { voucher: "EXPIRED" } },
];

sales.forEach((sale) => console.log(receipt(sale)));
console.log(parseProduct("block") ?? "unknown", parseProduct("year") ?? "unknown");`,
  compilerResult: `No errors.`,
  output: `day 14.00, change 6.00, no refund
block 102.00, card ends 0412, refund within 30 days
month 54.00, added to the account, refund within 14 days
day 14.00, still missing 4.00, no refund
block unknown`
};
