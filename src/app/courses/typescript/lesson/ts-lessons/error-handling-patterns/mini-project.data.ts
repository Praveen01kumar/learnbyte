import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Order desk of a print shop`,
  description: [
    `A print shop receives orders as lines of text. Bad lines are expected and end up in the report with a reason. The press is reserved over a flaky connection, so that step is retried, but only for the error that passes. A press that does not exist is an expected problem again. And if the program itself is wrong, it should stop with the original error in the chain.`,
    `Each decision of the lesson has one place. parseOrder and reservePress return Results. The translation from exception to problem happens in reservePress and nowhere else. The press log is closed in finally. describe is the outer edge, where kinds become sentences and the compiler checks that none is missing. Try adding a problem kind "tooManyCopies" in parseOrder and follow the error.`
  ],
  code: `type Result<T, P> = { ok: true; value: T } | { ok: false; problem: P };

interface Order { id: string; press: string; copies: number }

type Problem =
  | { kind: "unreadable"; line: string }
  | { kind: "noSuchPress"; press: string }
  | { kind: "pressBusy"; press: string; attempts: number };

class PressBusy extends Error {
  override readonly name = "PressBusy";
}
class PressMissing extends Error {
  override readonly name = "PressMissing";
}

function parseOrder(line: string): Result<Order, Problem> {
  const [id, press, copiesText] = line.split("/");
  const copies = Number(copiesText);
  if (!id || !press || !Number.isInteger(copies) || copies < 1) {
    return { ok: false, problem: { kind: "unreadable", line } };
  }
  return { ok: true, value: { id, press, copies } };
}

const failuresLeft = new Map([["offset", 1], ["riso", 9], ["letter", 0]]);

async function callPress(order: Order): Promise<string> {
  const left = failuresLeft.get(order.press);
  if (left === undefined) throw new PressMissing(order.press);
  if (order.copies > 5_000) throw new TypeError("copies does not fit the display");
  if (left > 0) {
    failuresLeft.set(order.press, left - 1);
    throw new PressBusy(order.press);
  }
  return \`\${order.press} slot for \${order.id}\`;
}

async function reservePress(order: Order, attempts: number): Promise<Result<string, Problem>> {
  for (let attempt = 1; ; attempt++) {
    try {
      return { ok: true, value: await callPress(order) };
    } catch (error) {
      if (error instanceof PressMissing) {
        return { ok: false, problem: { kind: "noSuchPress", press: order.press } };
      }
      if (!(error instanceof PressBusy)) {
        throw new Error(\`Reserving \${order.id} failed\`, { cause: error });
      }
      if (attempt >= attempts) {
        return { ok: false, problem: { kind: "pressBusy", press: order.press, attempts } };
      }
    }
  }
}

function describe(problem: Problem): string {
  switch (problem.kind) {
    case "unreadable":
      return \`cannot read "\${problem.line}"\`;
    case "noSuchPress":
      return \`there is no press called \${problem.press}\`;
    case "pressBusy":
      return \`\${problem.press} busy, tried \${problem.attempts} times\`;
  }
}

async function handle(line: string): Promise<Result<string, Problem>> {
  const order = parseOrder(line);
  return order.ok ? reservePress(order.value, 3) : order;
}

async function runDesk(lines: readonly string[]): Promise<void> {
  const log: string[] = [];
  try {
    for (const line of lines) {
      const result = await handle(line);
      log.push(result.ok ? \`ok: \${result.value}\` : \`skipped: \${describe(result.problem)}\`);
    }
  } finally {
    console.log(log.join("\\n"));
    console.log(\`desk closed after \${log.length} lines\`);
  }
}

try {
  await runDesk(["A1/offset/200", "A2/riso/50", "A3/offset/many", "A4/laser/10", "A5/letter/9000", "A6/letter/1"]);
} catch (error) {
  const cause = error instanceof Error ? error.cause : undefined;
  console.log("bug:", String(error), "<-", String(cause));
}`,
  compilerResult: `No errors.`,
  output: `ok: offset slot for A1
skipped: riso busy, tried 3 times
skipped: cannot read "A3/offset/many"
skipped: there is no press called laser
desk closed after 4 lines
bug: Error: Reserving A5 failed <- TypeError: copies does not fit the display`
};
