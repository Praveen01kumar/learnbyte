import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. A small Result toolkit`,
  level: `intermediate`,
  paragraphs: [
    `Exceptions do not appear in signatures. A function that may fail looks the same as one that cannot. A Result type makes the failure part of the return type: either ok with a value or not ok with an error, and the caller must look before using either.`,
    `The type is quickly written. What makes it pleasant are the helpers around it. Constructors ok and fail save typing and keep the literals true and false. mapOk changes a value and leaves errors alone, so you do not have to unpack and repack at each step.`,
    `Give the error its own type parameter. As a union of literals or objects with a kind, it documents what can go wrong, and the compiler checks that you handle each case.`
  ],
  analogy: `A vending machine with a glass front shows two states: your snack has dropped, or it is stuck on the spiral. You look before you reach in.`,
  wrongCode: `type Result<Value, Problem> = { ok: true; value: Value } | { ok: false; problem: Problem };

function parseWeight(text: string): Result<number, "empty" | "not a number"> {
  if (text === "") return { ok: false, problem: "empty" };
  const grams = Number(text);
  return Number.isNaN(grams) ? { ok: false, problem: "nan" } : { ok: true, value: grams };
}`,
  compilerError: `index.ts(6,3): error TS2322: Type '{ ok: false; problem: "nan"; }' is not assignable to type 'Result<number, "empty" | "not a number">'.
  Types of property 'problem' are incompatible.
    Type '"nan"' is not assignable to type '"empty" | "not a number"'.`,
  code: `type Result<Value, Problem> = { ok: true; value: Value } | { ok: false; problem: Problem };

const ok = <Value,>(value: Value): Result<Value, never> => ({ ok: true, value });
const fail = <Problem,>(problem: Problem): Result<never, Problem> => ({ ok: false, problem });

function mapOk<Value, Next, Problem>(
  result: Result<Value, Problem>,
  change: (value: Value) => Next,
): Result<Next, Problem> {
  return result.ok ? ok(change(result.value)) : result;
}

function parseWeight(text: string): Result<number, "empty" | "not a number"> {
  if (text === "") return fail("empty");
  const grams = Number(text);
  return Number.isNaN(grams) ? fail("not a number") : ok(grams);
}

for (const input of ["1250", "", "heavy"]) {
  const kilos = mapOk(parseWeight(input), (grams) => \`\${grams / 1000} kg\`);
  console.log(kilos.ok ? kilos.value : \`rejected, \${kilos.problem}\`);
}`,
  compilerResult: `No errors.`,
  output: `1.25 kg
rejected, empty
rejected, not a number`,
  note: `never as second argument is no accident. A successful result has no problem, and Result<number, never> fits into every Result<number, X>.`,
  mistakes: [
    `Typing the error as string. You can no longer distinguish cases, and nobody finds out when a new one is added.`,
    `Mixing both styles: returning a Result and still throwing for expected failures.`
  ],
  edgeCases: [
    `For programming errors, such as an impossible state, throwing remains right. Result is for failures that belong to normal operation.`
  ],
  subsections: [
    {
      heading: `3.1 Chaining steps that can each fail`,
      level: `intermediate`,
      paragraphs: [
        `If the next step returns a Result itself, mapOk would give you a Result inside a Result. A second helper, often called andThen or flatMap, flattens it. Its type collects the possible problems of both steps in a union.`,
        `The second error type is a parameter of its own. If both steps had to share one, you would have to name every problem of the whole chain in each function.`
      ],
      analogy: `At the airport you go through check-in, security and the gate. Each one can stop you for its own reasons, and your story afterwards is always of a single one.`,
      wrongCode: `type Result<Value, Problem> = { ok: true; value: Value } | { ok: false; problem: Problem };

function next<Value, Next, First, Second>(
  result: Result<Value, First>,
  step: (value: Value) => Result<Next, Second>,
): Result<Next, First> {
  return result.ok ? step(result.value) : result;
}`,
      compilerError: `index.ts(7,3): error TS2322: Type '{ ok: false; problem: First; } | Result<Next, Second>' is not assignable to type 'Result<Next, First>'.
  Type '{ ok: false; problem: Second; }' is not assignable to type 'Result<Next, First>'.
    Type '{ ok: false; problem: Second; }' is not assignable to type '{ ok: false; problem: First; }'.
      Types of property 'problem' are incompatible.
        Type 'Second' is not assignable to type 'First'.
          'First' could be instantiated with an arbitrary type which could be unrelated to 'Second'.`,
      code: `type Result<Value, Problem> = { ok: true; value: Value } | { ok: false; problem: Problem };

function next<Value, Next, First, Second>(
  result: Result<Value, First>,
  step: (value: Value) => Result<Next, Second>,
): Result<Next, First | Second> {
  return result.ok ? step(result.value) : result;
}

const zones: Partial<Record<string, number>> = { "1011": 1, "3511": 4 };

function readPostcode(text: string): Result<string, "bad postcode"> {
  return /^\\d{4}$/.test(text) ? { ok: true, value: text } : { ok: false, problem: "bad postcode" };
}
function findZone(code: string): Result<number, "outside our area"> {
  const zone = zones[code];
  return zone === undefined ? { ok: false, problem: "outside our area" } : { ok: true, value: zone };
}

for (const text of ["3511", "9999", "35 11"]) {
  const zone = next(readPostcode(text), findZone);
  console.log(text, "->", zone.ok ? \`zone \${zone.value}\` : zone.problem);
}`,
      compilerResult: `No errors.`,
      output: `3511 -> zone 4
9999 -> outside our area
35 11 -> bad postcode`,
      note: `Hover over zone: its problem is "bad postcode" | "outside our area". The documentation wrote itself.`
    },
    {
      heading: `3.2 From a list of results to a result of a list`,
      level: `advanced`,
      paragraphs: [
        `Ten inputs give ten results. Usually you want to know either that all of them worked, with the values as an array, or what went wrong, with all problems and not just the first. A collect helper decides that once.`,
        `Return the problems with their position. Otherwise the user learns that something is wrong with the import file but not in which line.`
      ],
      analogy: `A teacher hands back a pile of exercise books only when all are in. If some are missing, she reads out the names of all the latecomers, not merely of the first one on the list.`,
      wrongCode: `type Result<Value, Problem> = { ok: true; value: Value } | { ok: false; problem: Problem };

function collect<Value, Problem>(results: readonly Result<Value, Problem>[]): Result<Value[], Problem[]> {
  return results.every((result) => result.ok)
    ? { ok: true, value: results.map((result) => result.value) }
    : { ok: false, problem: [] };
}`,
      compilerError: `index.ts(5,57): error TS2339: Property 'value' does not exist on type 'Result<Value, Problem>'.
  Property 'value' does not exist on type '{ ok: false; problem: Problem; }'.`,
      code: `type Result<Value, Problem> = { ok: true; value: Value } | { ok: false; problem: Problem };
interface Located<Problem> {
  line: number;
  problem: Problem;
}

function collect<Value, Problem>(results: readonly Result<Value, Problem>[]): Result<Value[], Located<Problem>[]> {
  const values: Value[] = [];
  const problems: Located<Problem>[] = [];
  results.forEach((result, index) => {
    if (result.ok) values.push(result.value);
    else problems.push({ line: index + 1, problem: result.problem });
  });
  return problems.length === 0 ? { ok: true, value: values } : { ok: false, problem: problems };
}

const toStop = (text: string): Result<string, string> =>
  text.length > 2 ? { ok: true, value: text } : { ok: false, problem: \`"\${text}" is too short\` };

const morning = collect(["Dam", "Leidseplein"].map(toStop));
const evening = collect(["A", "Museumplein", ""].map(toStop));
console.log(morning.ok && morning.value.join(" > "));
console.log(evening.ok || evening.problem.map(({ line, problem }) => \`\${line}: \${problem}\`));`,
      compilerResult: `No errors.`,
      output: `Dam > Leidseplein
[ '1: "A" is too short', '3: "" is too short' ]`,
      note: `In the first version every does not help, because in 5.0 a callback without a written predicate narrows nothing. A loop that sorts the results is simpler and needs only one pass.`
    }
  ]
};
