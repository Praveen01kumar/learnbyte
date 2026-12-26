import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Event maps and API descriptions`,
  level: `intermediate`,
  paragraphs: [
    `Large programs like to describe their traffic in one union: every event, every endpoint, every message. Extract then serves the individual functions that deal with one entry. You add an entry in one place and the typed helpers know about it.`,
    `The pattern is always the same. A generic parameter captures the tag from the first argument of the call. The type of the second argument is computed from it with Extract. By the time you write the callback, the editor already knows which fields it receives.`,
    `A small function that both checks the tag and narrows the type keeps assertions out of the implementation. Each listener is wrapped in a function that ignores events of other kinds.`
  ],
  analogy: `Subscribing to a newspaper, you tick "sports". From then on you know what lands on the mat. The printing house still produces the entire paper, and sorting it is their job.`,
  wrongCode: `type HarbourEvent =
  | { name: "arrived"; ship: string; berth: number }
  | { name: "tide"; metres: number };

declare function on<N extends HarbourEvent["name"]>(
  name: N,
  handler: (event: Extract<HarbourEvent, { name: N }>) => void,
): void;

on("tide", (event) => console.log(event.berth));`,
  compilerError: `index.ts(10,41): error TS2339: Property 'berth' does not exist on type '{ name: "tide"; metres: number; }'.`,
  code: `type HarbourEvent =
  | { name: "arrived"; ship: string; berth: number }
  | { name: "tide"; metres: number };

type EventNamed<N extends HarbourEvent["name"]> = Extract<HarbourEvent, { name: N }>;

const listeners: ((event: HarbourEvent) => void)[] = [];

function on<N extends HarbourEvent["name"]>(name: N, handler: (event: EventNamed<N>) => void): void {
  const matches = (event: HarbourEvent): event is EventNamed<N> => event.name === name;
  listeners.push((event) => {
    if (matches(event)) handler(event);
  });
}

const emit = (event: HarbourEvent): void => listeners.forEach((listener) => listener(event));

on("arrived", (event) => console.log(\`\${event.ship} at berth \${event.berth}\`));
on("tide", (event) => console.log(\`tide \${event.metres.toFixed(1)} m\`));
emit({ name: "arrived", ship: "Selma", berth: 4 });
emit({ name: "tide", metres: 2.25 });`,
  compilerResult: `No errors.`,
  output: `Selma at berth 4
tide 2.3 m`,
  note: `Neither handler annotates its parameter. The name you pass decides the type, and autocomplete offers berth in one callback and metres in the other.`,
  mistakes: [
    `Typing handlers as (event: HarbourEvent) => void and narrowing again in each one, although the subscription already states the name.`,
    `Using an assertion in the dispatcher when a two-line type predicate does the job.`
  ],
  edgeCases: [
    `For events with one simple payload each, an interface that maps names to payloads is lighter than a union. A union pays off when events travel through queues or logs as whole objects.`
  ],
  subsections: [
    {
      heading: `4.1 Endpoints selected by HTTP method`,
      level: `intermediate`,
      paragraphs: [
        `Describe each endpoint of a service as a member with method, path and reply. A client function for reads should accept only the paths that support GET. Extract gives you those members, and an indexed access with ["path"] turns them into a union of allowed strings.`,
        `The pattern may mention several properties. Method and path together identify exactly one endpoint, whose reply type becomes the return type. Collecting the replies in a mapped type, here called Replies, lets the generic function look its answer up in a table without an assertion.`
      ],
      analogy: `A museum map marks doors as "visitors" or "staff". Ask for the visitor doors and you get a list you can hand to a guest without checking each one.`,
      wrongCode: `type Endpoint =
  | { method: "GET"; path: "/boats"; reply: string[] }
  | { method: "GET"; path: "/weather"; reply: { wind: number } }
  | { method: "POST"; path: "/bookings"; reply: { id: number } };

type GetPath = Extract<Endpoint, { method: "GET" }>["path"];

const page: GetPath = "/bookings";`,
      compilerError: `index.ts(8,7): error TS2322: Type '"/bookings"' is not assignable to type '"/boats" | "/weather"'.`,
      code: `type Endpoint =
  | { method: "GET"; path: "/boats"; reply: string[] }
  | { method: "GET"; path: "/weather"; reply: { wind: number } }
  | { method: "POST"; path: "/bookings"; reply: { id: number } };

type GetPath = Extract<Endpoint, { method: "GET" }>["path"];

type Replies = { [P in GetPath]: Extract<Endpoint, { method: "GET"; path: P }>["reply"] };

const canned: Replies = {
  "/boats": ["Selma", "Orca"],
  "/weather": { wind: 5 },
};

function get<P extends GetPath>(path: P): Replies[P] {
  return canned[path];
}

console.log(get("/boats").join(" & "));
console.log(get("/weather").wind);`,
      compilerResult: `No errors.`,
      output: `Selma & Orca
5`,
      note: `The canned object doubles as a test fixture. Add another GET endpoint to the union and the compiler asks you for a sample reply.`
    },
    {
      heading: `4.2 Groups of variants for one component`,
      level: `intermediate`,
      paragraphs: [
        `A screen seldom shows a single variant. More often it handles a group: the pending states, the failed ones. A pattern with a union inside selects several variants at once, and the result is again a discriminated union you can switch over.`,
        `Inside such a function the switch has fewer cases than the central one, and exhaustiveness still works for the group.`
      ],
      analogy: `The night desk of a clinic handles sprains and fevers. Appointments and invoices are day business, and the night nurse has no form for them.`,
      wrongCode: `type Ticket =
  | { status: "open"; openedBy: string }
  | { status: "waiting"; waitingFor: string }
  | { status: "closed"; rating: number };

type ActiveTicket = Extract<Ticket, { status: "open" | "waiting" }>;

const mine: ActiveTicket = { status: "closed", rating: 5 };`,
      compilerError: `index.ts(8,30): error TS2322: Type '"closed"' is not assignable to type '"open" | "waiting"'.`,
      code: `type Ticket =
  | { status: "open"; openedBy: string }
  | { status: "waiting"; waitingFor: string }
  | { status: "closed"; rating: number };

type ActiveTicket = Extract<Ticket, { status: "open" | "waiting" }>;

const isActive = (ticket: Ticket): ticket is ActiveTicket => ticket.status !== "closed";

function nextStep(ticket: ActiveTicket): string {
  switch (ticket.status) {
    case "open":
      return \`answer \${ticket.openedBy}\`;
    case "waiting":
      return \`remind \${ticket.waitingFor}\`;
  }
}

const queue: Ticket[] = [
  { status: "open", openedBy: "Farid" },
  { status: "closed", rating: 4 },
  { status: "waiting", waitingFor: "supplier" },
];
console.log(queue.filter(isActive).map(nextStep));`,
      compilerResult: `No errors.`,
      output: `[ 'answer Farid', 'remind supplier' ]`,
      note: `When the group is "everything but closed", Exclude states the intent better. Choose the one whose list is shorter and less likely to grow.`
    }
  ]
};
