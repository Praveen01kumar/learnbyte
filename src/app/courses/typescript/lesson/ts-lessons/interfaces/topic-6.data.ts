import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Declaration merging: interfaces that grow`,
  level: `advanced`,
  paragraphs: [
    `Here is a behaviour other object types do not have. Declare the same interface name twice in the same scope and you do not get an error. You get one interface with the members of both declarations.`,
    `Merging exists so that descriptions can be extended from outside. Browsers gain features, and libraries such as Express allow plugins to add a property to the request object. The original author cannot know those properties, but you can reopen the interface and add them.`,
    `When both declarations list the same property, the types must be identical, otherwise you get TS2717. Methods are treated differently: same-named methods become overloads, with those from later declarations placed first. Inside one file, though, a repeated interface name is nearly always an accident, and the compiler will not warn you about it.`
  ],
  analogy: `The guest book at a mountain hut has one section per year, all under the same hut's name. Nobody rewrites earlier pages. The full story is all the pages together.`,
  wrongCode: `interface TrailReport {
  trail: string;
  open: boolean;
}

interface TrailReport {
  open: string;
}`,
  compilerError: `index.ts(7,3): error TS2717: Subsequent property declarations must have the same type.  Property 'open' must be of type 'boolean', but here has type 'string'.`,
  code: `interface TrailReport {
  trail: string;
  open: boolean;
}

interface TrailReport {
  snowDepthCm: number;
}

const ridge: TrailReport = { trail: "Ridge Loop", open: false, snowDepthCm: 85 };

const status = ridge.open ? "open" : \`closed, \${ridge.snowDepthCm} cm of snow\`;
console.log(\`\${ridge.trail}: \${status}\`);`,
  compilerResult: `No errors.`,
  output: `Ridge Loop: closed, 85 cm of snow`,
  note: `Suddenly missing a property you never declared? Search the project for a second interface with the same name. In files without imports or exports, all of them share the global scope.`,
  mistakes: [
    `Naming your own interface Event, Request, Node or Response in a file without imports or exports. It merges with the browser's global interface and produces baffling errors.`,
    `Using merging inside one codebase to spread an interface over several places. Readers will find one half and believe it is the whole.`
  ],
  edgeCases: [
    `Merging needs the same scope. Two modules that each declare interface Settings have two unrelated types, since every module has its own scope.`
  ],
  subsections: [
    {
      heading: `6.1 Adding a member to a global interface`,
      level: `advanced`,
      paragraphs: [
        `From inside a module you reach a global interface with a declare global block. Whatever you write inside is merged into the global declaration of that name. For the types of an npm package there is a matching form, declare module followed by the package name, covered in the lesson on ambient modules.`,
        `Remember that you are only changing the description. If you tell the compiler that every array has a method named lastItem, you must also install that method at runtime, or the call will compile and crash.`
      ],
      analogy: `Writing "swimming pool" into the hotel brochure does not dig a hole in the garden. The brochure and the building have to be changed together.`,
      wrongCode: `declare global {
  interface Array<T> {
    lastItem(): T | undefined;
  }
}

const stops = ["Harbour", "Market", "Depot"];
console.log(stops.lastItem());`,
      compilerError: `No compiler error. At runtime:
TypeError: stops.lastItem is not a function`,
      code: `declare global {
  interface Map<K, V> {
    getOr(key: K, fallback: V): V;
  }
}

Map.prototype.getOr = function (key, fallback) {
  return this.has(key) ? this.get(key) : fallback;
};

const minutesTo = new Map([["Harbour", 6], ["Market", 11]]);
console.log(minutesTo.getOr("Market", 0));
console.log(minutesTo.getOr("Airport", -1));`,
      compilerResult: `No errors.`,
      output: `11
-1`,
      note: `Patching a built-in prototype makes the mechanism visible here. In application code write a plain helper function instead, since a future JavaScript version may add a method with the same name.`
    },
    {
      heading: `6.2 A registry that modules fill in`,
      level: `advanced`,
      paragraphs: [
        `Merging has one use inside your own code that is worth knowing: an open registry. A core module declares an interface that maps names to types, possibly empty, and every feature adds its own line. Functions typed with keyof that interface learn about each new entry automatically.`,
        `In a real project the additions sit in separate files and use declare module with the path of the core file. The single-file version below shows the principle without the ceremony. The payload type is looked up by name, so sending the wrong payload is an error.`
      ],
      analogy: `A noticeboard in the stairwell starts out blank. Each tenant pins up one card with a name and a phone number, and the caretaker never has to maintain a list.`,
      wrongCode: `interface SignalMap {
  doorOpened: { door: string };
}
interface SignalMap {
  smoke: { room: string; level: number };
}

function send<Name extends keyof SignalMap>(name: Name, payload: SignalMap[Name]): void {
  console.log(name, payload);
}

send("smoke", { room: "Kitchen" });`,
      compilerError: `index.ts(12,15): error TS2345: Argument of type '{ room: string; }' is not assignable to parameter of type '{ room: string; level: number; }'.
  Property 'level' is missing in type '{ room: string; }' but required in type '{ room: string; level: number; }'.`,
      code: `interface SignalMap {
  doorOpened: { door: string };
}
interface SignalMap {
  smoke: { room: string; level: number };
}

const sent: string[] = [];
function send<Name extends keyof SignalMap>(name: Name, payload: SignalMap[Name]): void {
  sent.push(\`\${name} \${JSON.stringify(payload)}\`);
}

send("doorOpened", { door: "Cellar" });
send("smoke", { room: "Kitchen", level: 3 });
console.log(sent.join("\\n"));`,
      compilerResult: `No errors.`,
      output: `doorOpened {"door":"Cellar"}
smoke {"room":"Kitchen","level":3}`,
      note: `If all entries live in one file, list them in one interface. The registry pays off only when the core must not know its features.`
    }
  ]
};
