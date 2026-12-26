import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Generic helpers that take a class as argument`,
  level: `advanced`,
  paragraphs: [
    `Sooner or later you want a function that receives a class and picks its instances out of a mixed list. To type the parameter you describe "something that can be called with new and gives a T". That is a construct signature.`,
    `Two details make it practical. The parameter list is never[], so that constructors with any parameters are accepted. The word abstract in front of new lets abstract classes through as well, which is fine because you only test with them and do not create anything.`,
    `The return type is a predicate, value is T. TypeScript infers T from the class you pass, so the caller writes no type arguments.`
  ],
  analogy: `You give a sorter a sample button and say "all of these, please". The sorter does not need to know anything about buttons beforehand. The sample is the instruction.`,
  wrongCode: `class Candle {
  readonly burnHours: number = 20;
}
class Lantern {
  readonly watts: number = 5;
}

const box: object[] = [new Candle(), new Lantern()];
const hours = box.filter((item) => item instanceof Candle).map((candle) => candle.burnHours);`,
  compilerError: `index.ts(9,83): error TS2339: Property 'burnHours' does not exist on type 'object'.`,
  code: `type ClassOf<T> = abstract new (...args: never[]) => T;

function onlyInstances<T>(items: readonly unknown[], type: ClassOf<T>): T[] {
  return items.filter((item): item is T => item instanceof type);
}

class Candle {
  constructor(readonly burnHours: number) {}
}
class Lantern {
  constructor(readonly watts: number) {}
}

const box = [new Candle(20), new Lantern(5), new Candle(35), "matches"];
const hours = onlyInstances(box, Candle).map((candle) => candle.burnHours);
console.log(hours);
console.log(onlyInstances(box, Lantern)[0]?.watts);`,
  compilerResult: `No errors.`,
  output: `[ 20, 35 ]
5`,
  note: `The wrong version runs correctly, by the way. Only the type is lost, because filter needs a predicate to change the element type in TypeScript 5.0.`,
  mistakes: [
    `Typing the class parameter as T and testing value instanceof type. The compiler complains, since a T could be anything, not just a constructor.`,
    `Using Function as the parameter type. It accepts every function, and the instance type is lost.`
  ],
  edgeCases: [
    `A class with a private constructor cannot be passed to ClassOf, because its construct signature is not accessible from outside.`
  ],
  subsections: [
    {
      heading: `5.1 Looking up handlers by class`,
      level: `intermediate`,
      paragraphs: [
        `A chain of instanceof checks grows with each new class. A Map from constructor to handler keeps the choice in one table. You find the constructor through value.constructor and look it up.`,
        `The trade-off: a direct lookup matches the exact class only and ignores inheritance. If subclasses should use the handler of their parent, go through the entries and test with instanceof.`
      ],
      analogy: `A workshop has a board with one hook per tool type and the matching instructions next to it. If a new kind of drill arrives without its own hook, you use the instructions for drills in general.`,
      wrongCode: `class Leak {
  constructor(readonly litres: number) {}
}
type Handler<T> = (event: T) => string;

const handlers = new Map<typeof Leak, Handler<Leak>>();
handlers.set(Leak, (event) => \`\${event.litres} litres lost\`);
handlers.set(Date, () => "a date");`,
      compilerError: `index.ts(8,14): error TS2345: Argument of type 'DateConstructor' is not assignable to parameter of type 'typeof Leak'.
  Property 'litres' is missing in type 'Date' but required in type 'Leak'.`,
      code: `abstract class SensorEvent {
  constructor(readonly room: string) {}
}
class Smoke extends SensorEvent {}
class Leak extends SensorEvent {
  constructor(room: string, readonly litres: number) {
    super(room);
  }
}

type EventClass<T> = abstract new (...args: never[]) => T;
const rules: ((event: SensorEvent) => string | undefined)[] = [];

function on<T extends SensorEvent>(type: EventClass<T>, handle: (event: T) => string): void {
  rules.push((event) => (event instanceof type ? handle(event) : undefined));
}

function dispatch(event: SensorEvent): string {
  for (const rule of rules) {
    const answer = rule(event);
    if (answer !== undefined) return answer;
  }
  return "no rule";
}

on(Leak, (leak) => \`close valve, \${leak.litres} l in \${leak.room}\`);
on(SensorEvent, (event) => \`check \${event.room}\`);
console.log(dispatch(new Leak("cellar", 12)));
console.log(dispatch(new Smoke("kitchen")));`,
      compilerResult: `No errors.`,
      output: `close valve, 12 l in cellar
check kitchen`,
      note: `Rules are tried in the order they were added. Register the general rule last, for the same reason you put the general if last.`
    },
    {
      heading: `5.2 Demanding a class or failing loudly`,
      level: `advanced`,
      paragraphs: [
        `Some lookups return a broad type although you know what must be there. In the browser, document.getElementById gives you HTMLElement | null, while you expect an input field. In a registry you get object | undefined. A helper that takes the class, tests the value and throws on a mismatch replaces the cast you would otherwise write.`,
        `Return the value with its precise type and the caller needs no extra variable. The message can mention the expected class through type.name.`
      ],
      analogy: `You send someone to the store room for the ladder. If they come back with a broom, you want to hear about it at the door, not when you are standing on it.`,
      wrongCode: `class PriceBook {
  readonly currency: string = "SEK";
}

const services = new Map<string, object>([["prices", new PriceBook()]]);
console.log(services.get("prices").currency);`,
      compilerError: `index.ts(6,13): error TS2532: Object is possibly 'undefined'.
index.ts(6,36): error TS2339: Property 'currency' does not exist on type 'object'.`,
      code: `class PriceBook {
  readonly currency: string = "SEK";
}
class MailSender {
  readonly from: string = "shop@example.org";
}

function expectInstance<T>(value: unknown, type: abstract new (...args: never[]) => T): T {
  if (!(value instanceof type)) {
    throw new Error(\`expected \${type.name}, got \${value === undefined ? "nothing" : typeof value}\`);
  }
  return value;
}

const services = new Map<string, object>([["prices", new PriceBook()], ["mail", new MailSender()]]);
console.log(expectInstance(services.get("prices"), PriceBook).currency);
try {
  expectInstance(services.get("printer"), MailSender);
} catch (error) {
  console.log(error instanceof Error ? error.message : error);
}`,
      compilerResult: `No errors.`,
      output: `SEK
expected MailSender, got nothing`,
      note: `In browser code the call reads expectInstance(document.getElementById("email"), HTMLInputElement).value. It covers the wrong element and the missing element in one go.`
    }
  ]
};
