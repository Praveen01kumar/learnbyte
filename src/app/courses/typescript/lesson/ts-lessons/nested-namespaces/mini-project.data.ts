import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Concert hall back office`,
  description: [
    `A concert hall runs its small back office in one namespace with three branches. Pricing hides its rates, Seating keeps track of sold seats, and Box, the branch that callers use, combines both. An unexported branch called Audit collects messages, and the parent decides how much of it to show.`,
    `Watch the direction of the dependencies while reading. Box uses its siblings through their short names, no sibling uses Box, and the order of the blocks follows that direction. If you want to practise flattening, start with Pricing, because it depends on nothing.`
  ],
  code: `namespace ConcertHall {
  export type Area = "stalls" | "balcony";

  namespace Audit {
    const lines: string[] = [];
    export function note(text: string): void {
      lines.push(\`\${lines.length + 1}. \${text}\`);
    }
    export function all(): string {
      return lines.join("\\n");
    }
  }

  export namespace Pricing {
    const rates: Record<Area, number> = { stalls: 60, balcony: 35 };
    export function quote(area: Area, tickets: number): number {
      const full = rates[area] * tickets;
      return tickets >= 10 ? full * 0.9 : full;
    }
  }

  export namespace Seating {
    const free: Record<Area, number> = { stalls: 12, balcony: 4 };
    export function reserve(area: Area, tickets: number): boolean {
      if (free[area] < tickets) return false;
      free[area] -= tickets;
      return true;
    }
    export function left(area: Area): number {
      return free[area];
    }
  }

  export namespace Box {
    export interface Order {
      name: string;
      area: Area;
      tickets: number;
    }
    export function sell(order: Order): string {
      if (!Seating.reserve(order.area, order.tickets)) {
        Audit.note(\`refused \${order.name}\`);
        return \`Sorry \${order.name}, only \${Seating.left(order.area)} left\`;
      }
      const total = Pricing.quote(order.area, order.tickets);
      Audit.note(\`sold \${order.tickets} to \${order.name}\`);
      return \`\${order.name} pays \${total.toFixed(2)}\`;
    }
  }

  export function closeDay(): string {
    return Audit.all();
  }
}

import Box = ConcertHall.Box;

const orders: Box.Order[] = [
  { name: "Choir", area: "stalls", tickets: 10 },
  { name: "Ida", area: "stalls", tickets: 3 },
  { name: "Omar", area: "balcony", tickets: 2 },
];
for (const order of orders) {
  console.log(Box.sell(order));
}
console.log(ConcertHall.closeDay());`,
  compilerResult: `No errors.`,
  output: `Choir pays 540.00
Sorry Ida, only 2 left
Omar pays 70.00
1. sold 10 to Choir
2. refused Ida
3. sold 2 to Omar`
};
