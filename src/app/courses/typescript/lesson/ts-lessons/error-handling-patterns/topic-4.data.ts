import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Result types from end to end`,
  level: `intermediate`,
  paragraphs: [
    `A Result is a union of { ok: true, value } and { ok: false, problem }. The caller must look at ok before the value is reachable. The Generic Utilities lesson builds helpers around it, and Discriminated Unions explains the narrowing. What is left is the question of how a whole feature looks when its steps return Results.`,
    `In TypeScript the plainest style wins: call, check, return early. After the check the value is narrowed and the next step can use it. The type of the problems adds up along the way. If you leave out the return annotation, the compiler infers the union of everything you return. If you write it, you are told when a step brings in a new problem.`,
    `Give problems a kind and the facts that go with it. The text for the user is made somewhere else, at the outer edge.`
  ],
  analogy: `Renewing a passport: photo desk, fee desk, signature desk. At each one you either get a stamp and move on, or you go home with a slip that says what was missing at this desk.`,
  wrongCode: `type Result<T, P> = { ok: true; value: T } | { ok: false; problem: P };

function findMember(card: string): Result<{ name: string }, { kind: "unknownCard" }> {
  return card === "M7" ? { ok: true, value: { name: "Ruta" } } : { ok: false, problem: { kind: "unknownCard" } };
}

const member = findMember("M7");
console.log(member.value.name);`,
  compilerError: `index.ts(8,20): error TS2339: Property 'value' does not exist on type 'Result<{ name: string; }, { kind: "unknownCard"; }>'.
  Property 'value' does not exist on type '{ ok: false; problem: { kind: "unknownCard"; }; }'.`,
  code: `type Result<T, P> = { ok: true; value: T } | { ok: false; problem: P };
interface Member { name: string; owes: number }

const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });
const fail = <const P>(problem: P): Result<never, P> => ({ ok: false, problem });

function findMember(card: string): Result<Member, { kind: "unknownCard"; card: string }> {
  const members: Record<string, Member | undefined> = {
    M7: { name: "Ruta", owes: 0 },
    M8: { name: "Emil", owes: 15 },
  };
  const member = members[card];
  return member ? ok(member) : fail({ kind: "unknownCard", card });
}

function checkFees(member: Member): Result<Member, { kind: "owes"; amount: number }> {
  return member.owes === 0 ? ok(member) : fail({ kind: "owes", amount: member.owes });
}

function renew(card: string) {
  const found = findMember(card);
  if (!found.ok) return found;
  const cleared = checkFees(found.value);
  if (!cleared.ok) return cleared;
  return ok(\`\${cleared.value.name} renewed\`);
}

for (const card of ["M7", "M8", "M9"]) console.log(JSON.stringify(renew(card)));`,
  compilerResult: `No errors. The result of renew includes both problem kinds, although nobody wrote that down.`,
  output: `{"ok":true,"value":"Ruta renewed"}
{"ok":false,"problem":{"kind":"owes","amount":15}}
{"ok":false,"problem":{"kind":"unknownCard","card":"M9"}}`,
  note: `return found works without repacking. After the check only the failed variant is left, and it fits into the result of renew as it is.`,
  mistakes: [
    `Using Result for everything, including bugs. A function that returns "index out of range" as a problem forces hundreds of callers to handle something that must never happen.`,
    `Mixing the two styles in one function, so that callers need both a check and a try. If it returns a Result, it throws only for bugs.`
  ],
  edgeCases: [
    `const in front of a type parameter needs TypeScript 5.0. In older versions the call has to say as const.`
  ],
  subsections: [
    {
      heading: `4.1 The result nobody looked at`,
      level: `intermediate`,
      paragraphs: [
        `Exceptions have one advantage: ignoring them takes effort. A Result can be dropped by simply not using it. The compiler has no must-use check, and a function called for its effect is where it happens.`,
        `Design against it. Let the function return something the next step cannot do without, a receipt or a confirmed booking, so that the only way forward leads through the check.`
      ],
      analogy: `The clerk says "sorry, that seat is taken" while you are already walking away with your headphones on. If you needed a ticket from his hand to get in, you would have stayed.`,
      wrongCode: `type Result<T, P> = { ok: true; value: T } | { ok: false; problem: P };

const taken = new Set(["C4"]);
function reserve(seat: string): Result<true, "taken"> {
  if (taken.has(seat)) return { ok: false, problem: "taken" };
  taken.add(seat);
  return { ok: true, value: true };
}

reserve("C4");
console.log("Enjoy the show in C4");`,
      compilerError: `No compiler error. At runtime:
Enjoy the show in C4`,
      code: `type Result<T, P> = { ok: true; value: T } | { ok: false; problem: P };
interface Ticket { seat: string; row: string }

const taken = new Set(["C4"]);
function reserve(seat: string): Result<Ticket, "taken"> {
  if (taken.has(seat)) return { ok: false, problem: "taken" };
  taken.add(seat);
  return { ok: true, value: { seat, row: seat.charAt(0) } };
}

const welcome = (ticket: Ticket): string => \`Enjoy the show in \${ticket.seat}, row \${ticket.row}\`;

for (const seat of ["C4", "C5"]) {
  const reserved = reserve(seat);
  console.log(reserved.ok ? welcome(reserved.value) : \`\${seat} is \${reserved.problem}\`);
}`,
      compilerResult: `No errors.`,
      output: `C4 is taken
Enjoy the show in C5, row C`,
      note: `welcome takes a Ticket, and tickets come out of a successful reservation only. The type of the parameter enforces the order of the steps.`
    },
    {
      heading: `4.2 Wrapping a throwing library at the edge`,
      level: `advanced`,
      paragraphs: [
        `Libraries throw, your core returns Results, and somewhere the two meet. Do the translation in one small function per library. It takes the work and a translate function. translate gets the caught value and returns your problem, or undefined if it does not know the error. Unknown errors are thrown again, so bugs stay bugs.`,
        `This is the difference from the simple helper that turns every exception into a Result. That one makes a TypeError from your own code look like bad input.`
      ],
      analogy: `An interpreter at a trade fair translates offers and refusals. When the fire alarm rings, she does not translate it into a polite sentence. She points at the exit.`,
      wrongCode: `type Result<T, P> = { ok: true; value: T } | { ok: false; problem: P };

function attempt<T, P>(work: () => T, translate: (error: unknown) => P): Result<T, P> {
  try {
    return { ok: true, value: work() };
  } catch (error) {
    return { ok: false, problem: error };
  }
}`,
      compilerError: `index.ts(7,25): error TS2322: Type 'unknown' is not assignable to type 'P'.
  'P' could be instantiated with an arbitrary type which could be unrelated to 'unknown'.`,
      code: `type Result<T, P> = { ok: true; value: T } | { ok: false; problem: P };

function attempt<T, P>(work: () => T, translate: (error: unknown) => P | undefined): Result<T, P> {
  try {
    return { ok: true, value: work() };
  } catch (error) {
    const problem = translate(error);
    if (problem === undefined) throw error;
    return { ok: false, problem };
  }
}

function parsePattern(source: string): Result<RegExp, { kind: "badPattern"; source: string }> {
  return attempt(
    () => new RegExp(source, "u"),
    (error) => (error instanceof SyntaxError ? { kind: "badPattern" as const, source } : undefined),
  );
}

for (const source of ["^inv-\\\\d+$", "(unclosed"]) {
  const pattern = parsePattern(source);
  console.log(pattern.ok ? pattern.value.test("inv-204") : pattern.problem);
}

try {
  attempt(() => { throw new TypeError("bug in our code"); }, () => undefined);
} catch (error) {
  console.log("still thrown:", String(error));
}`,
      compilerResult: `No errors.`,
      output: `true
{ kind: 'badPattern', source: '(unclosed' }
still thrown: TypeError: bug in our code`,
      note: `Everything that knows the library's error classes is in this function. When you replace the library, the rest of the program does not notice.`
    },
    {
      heading: `4.3 From problem to message at the outer edge`,
      level: `intermediate`,
      paragraphs: [
        `Inside the program a problem is data. At the outside it becomes a sentence, an exit code or an HTTP status. Do that in one table with an entry per kind. A mapped type over the kinds makes the table complete: add a problem somewhere deep inside, and the compiler points to the table that needs a sentence for it.`,
        `Extract picks the member of the union that belongs to the key, so that each function knows the facts of its own problem.`
      ],
      analogy: `The kitchen shouts "table six, no dill". The waiter says, "I am afraid the dill sauce is off today, may I suggest the mustard?" Same fact, other audience.`,
      wrongCode: `type Problem = { kind: "closed"; opens: string } | { kind: "full"; waiting: number } | { kind: "tooShort"; cm: number };

type Texts = { [K in Problem["kind"]]: (problem: Extract<Problem, { kind: K }>) => string };

const texts: Texts = {
  closed: ({ opens }) => \`We open at \${opens}\`,
  full: ({ waiting }) => \`\${waiting} people ahead of you\`,
};`,
      compilerError: `index.ts(5,7): error TS2741: Property 'tooShort' is missing in type '{ closed: ({ opens }: { kind: "closed"; opens: string; }) => string; full: ({ waiting }: { kind: "full"; waiting: number; }) => string; }' but required in type 'Texts'.`,
      code: `type Problem = { kind: "closed"; opens: string } | { kind: "full"; waiting: number };

type Table = {
  [K in Problem["kind"]]: { status: number; text: (problem: Extract<Problem, { kind: K }>) => string };
};

const table: Table = {
  closed: { status: 503, text: ({ opens }) => \`We open at \${opens}\` },
  full: { status: 409, text: ({ waiting }) => \`\${waiting} people ahead of you\` },
};

function present<K extends Problem["kind"]>(problem: Extract<Problem, { kind: K }>, kind: K): string {
  const { status, text } = table[kind];
  return \`\${status} \${text(problem)}\`;
}

console.log(present({ kind: "closed", opens: "10:00" }, "closed"));
console.log(present({ kind: "full", waiting: 12 }, "full"));`,
      compilerResult: `No errors.`,
      output: `503 We open at 10:00
409 12 people ahead of you`,
      note: `If the generic function is too much for your taste, a switch with one return per case gives the same guarantee and is easier to read. The table pays off when several outputs, such as status and text, belong to one kind.`
    }
  ]
};
