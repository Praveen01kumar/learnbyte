import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Webhook dispatcher: unknown payloads in, typed events out`,
  description: [
    `Build a small dispatcher that receives payloads from a payment provider's webhook. Every payload arrives as unknown, because that is what a network boundary gives you. A guard function and a parsing function turn it into one of three event kinds, or into a rejection with a reason. Nothing past the parsing step handles an unknown.`,
    `The dispatcher itself switches on the event type, calls a void log handler for each accepted event, and ends with an assertNever default. If you add a fourth event kind to the union later, the file will stop compiling at that line until you add a case. The log handler is typed () => void and is implemented with an arrow function that returns the length of an array, to show that void callbacks may return anything. Run it and compare the output with the block below.`
  ],
  setup: `webhook-dispatcher/
  src/index.ts
  tsconfig.json
  package.json

// package.json (scripts only)
"scripts": {
  "build": "tsc",
  "start": "node dist/index.js"
}

// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "strict": true,
    "noImplicitReturns": true,
    "outDir": "dist"
  },
  "include": ["src"]
}

// run
npm run build && npm start`,
  code: `type WebhookEvent =
  | { type: "payment.succeeded"; paymentId: string; cents: number }
  | { type: "payment.failed"; paymentId: string; reason: string }
  | { type: "refund.created"; paymentId: string; cents: number };

interface Rejection { rejected: string }
type LogHandler = (line: string) => void;

const journal: string[] = [];
// push returns a number; a () => void handler is allowed to ignore it
const log: LogHandler = (line) => journal.push(line);

function assertNever(value: never): never {
  throw new Error(\`unhandled event: \${JSON.stringify(value)}\`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// unknown in, a typed event or a rejection out
function toEvent(payload: unknown): WebhookEvent | Rejection {
  if (!isRecord(payload)) return { rejected: "payload is not an object" };
  const { type, paymentId, cents, reason } = payload;
  if (typeof paymentId !== "string") return { rejected: "paymentId is missing" };
  switch (type) {
    case "payment.succeeded":
    case "refund.created":
      return typeof cents === "number" ? { type, paymentId, cents } : { rejected: \`\${type} needs cents\` };
    case "payment.failed":
      return typeof reason === "string" ? { type, paymentId, reason } : { rejected: "payment.failed needs a reason" };
    default:
      return { rejected: \`unknown event type: \${String(type)}\` };
  }
}

function money(cents: number): string {
  return (cents / 100).toFixed(2);
}

function dispatch(event: WebhookEvent, write: LogHandler): void {
  switch (event.type) {
    case "payment.succeeded":
      write(\`[ok] payment \${event.paymentId} succeeded: \${money(event.cents)}\`);
      break;
    case "payment.failed":
      write(\`[ok] payment \${event.paymentId} failed: \${event.reason}\`);
      break;
    case "refund.created":
      write(\`[ok] refund for \${event.paymentId}: \${money(event.cents)}\`);
      break;
    default:
      assertNever(event); // a new event type makes this line a compile error
  }
}

const incoming: unknown[] = [
  JSON.parse('{"type":"payment.succeeded","paymentId":"pay_1","cents":4950}'),
  JSON.parse('{"type":"payment.failed","paymentId":"pay_2","reason":"card declined"}'),
  JSON.parse('{"type":"refund.created","paymentId":"pay_1","cents":1000}'),
  JSON.parse('{"type":"payment.succeeded","cents":100}'),
  "not an object at all",
  JSON.parse('{"type":"invoice.created","paymentId":"inv_7"}'),
];

let dispatched = 0;
let rejected = 0;
for (const payload of incoming) {
  const parsed = toEvent(payload);
  if ("rejected" in parsed) {
    rejected++;
    log(\`[reject] \${parsed.rejected}\`);
    continue;
  }
  dispatch(parsed, log);
  dispatched++;
}

journal.forEach((line) => console.log(line));
console.log(\`dispatched \${dispatched}, rejected \${rejected}\`);`,
  compilerResult: `No errors.`,
  output: `[ok] payment pay_1 succeeded: 49.50
[ok] payment pay_2 failed: card declined
[ok] refund for pay_1: 10.00
[reject] paymentId is missing
[reject] payload is not an object
[reject] unknown event type: invoice.created
dispatched 3, rejected 3`
};
