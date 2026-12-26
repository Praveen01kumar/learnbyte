import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Support ticket router`,
  description: [
    `Tickets arrive as raw JSON, get validated, and are sent to a team. The project uses a tool from most of the stops: an unknown parameter at the edge, a discriminated union for the ticket kinds, a Record that must list every team, a constrained generic for sorting, a callable object as the router, and a never check at the end of the switch.`,
    `After you have run it, add a fourth kind of ticket called "legal" with a deadline property. Do not search for the places to change. Let the compiler list them, and count how many you would have missed on your own.`
  ],
  code: `type Ticket =
  | { kind: "billing"; id: number; amount: number }
  | { kind: "outage"; id: number; region: string }
  | { kind: "idea"; id: number; votes: number };

type Kind = Ticket["kind"];

interface Router {
  (raw: string): string;
  handled: number;
}

const teams: Record<Kind, string> = {
  billing: "Finance",
  outage: "On-call",
  idea: "Product",
};

function parseTicket(data: unknown): Ticket | undefined {
  if (typeof data !== "object" || data === null) return undefined;
  if (!("kind" in data) || !("id" in data) || typeof data.id !== "number") return undefined;
  const id = data.id;
  if (data.kind === "billing" && "amount" in data && typeof data.amount === "number") {
    return { kind: "billing", id, amount: data.amount };
  }
  if (data.kind === "outage" && "region" in data && typeof data.region === "string") {
    return { kind: "outage", id, region: data.region };
  }
  if (data.kind === "idea" && "votes" in data && typeof data.votes === "number") {
    return { kind: "idea", id, votes: data.votes };
  }
  return undefined;
}

function urgency(ticket: Ticket): number {
  switch (ticket.kind) {
    case "outage":
      return 100;
    case "billing":
      return ticket.amount > 500 ? 60 : 20;
    case "idea":
      return Math.min(ticket.votes, 10);
    default: {
      const missing: never = ticket;
      throw new Error(\`No urgency for \${JSON.stringify(missing)}\`);
    }
  }
}

function byScore<T extends { score: number }>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => b.score - a.score);
}

function createRouter(): Router {
  const router: Router = Object.assign(
    (raw: string): string => {
      const ticket = parseTicket(JSON.parse(raw));
      if (ticket === undefined) return "rejected: unknown format";
      router.handled += 1;
      return \`#\${ticket.id} -> \${teams[ticket.kind]} (urgency \${urgency(ticket)})\`;
    },
    { handled: 0 },
  );
  return router;
}

const route = createRouter();
console.log(route('{"kind":"outage","id":1,"region":"west"}'));
console.log(route('{"kind":"billing","id":2,"amount":720}'));
console.log(route('{"kind":"billing","id":3}'));
console.log("handled:", route.handled);

const board = byScore([
  { team: teams.idea, score: 7 },
  { team: teams.outage, score: 100 },
]);
console.log(board.map((entry) => entry.team).join(", "));`,
  compilerResult: `No errors.`,
  output: `#1 -> On-call (urgency 100)
#2 -> Finance (urgency 60)
rejected: unknown format
handled: 2
On-call, Product`
};
