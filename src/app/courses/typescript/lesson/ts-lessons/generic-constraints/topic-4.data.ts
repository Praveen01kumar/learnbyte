import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Bounds for functions, lists and classes`,
  level: `intermediate`,
  paragraphs: [
    `Three more shapes are useful as constraints. Args extends readonly unknown[] captures a list of arguments or a tuple. Fn extends (...args: never[]) => unknown accepts any function. And new (...args: never[]) => Item describes any class that produces an Item.`,
    `never[] looks odd. Parameters are compared in the opposite direction from return values, so the most general function type is the one with the narrowest parameters. A function that expects a number can be assigned to a type whose arguments are never, but not to one whose arguments are unknown.`,
    `You need the whole function type Fn only if you return it or derive several things from it. If you just call it, separate parameters for arguments and result are easier on everybody, including you when writing the body.`
  ],
  analogy: `A workshop that repairs any instrument must be prepared for everything: strings, valves, bellows. It promises nothing about playing them. For that it would need to know which one lies on the table.`,
  wrongCode: `function register<Fn extends (...args: unknown[]) => unknown>(name: string, action: Fn): Fn {
  console.log(\`registered \${name}\`);
  return action;
}

register("ticketPrice", (age: number) => (age < 18 ? 6 : 14));`,
  compilerError: `index.ts(6,25): error TS2345: Argument of type '(age: number) => 6 | 14' is not assignable to parameter of type '(...args: unknown[]) => unknown'.
  Types of parameters 'age' and 'args' are incompatible.
    Type 'unknown' is not assignable to type 'number'.`,
  code: `function register<Fn extends (...args: never[]) => unknown>(name: string, action: Fn): Fn {
  console.log(\`registered \${name}\`);
  return action;
}

const ticketPrice = register("ticketPrice", (age: number) => (age < 18 ? 6 : 14));
const greeting = register("greeting", (guest: string, language: "de" | "nl") =>
  language === "de" ? \`Willkommen \${guest}\` : \`Welkom \${guest}\`);

console.log(ticketPrice(12) + ticketPrice(40));
console.log(greeting("Anouk", "nl"));`,
  compilerResult: `No errors.`,
  output: `registered ticketPrice
registered greeting
20
Welkom Anouk`,
  note: `Under strictFunctionTypes the unknown[] version refuses every function that expects something specific. The error message says that unknown is not assignable to number.`,
  mistakes: [
    `Using Function as constraint. It accepts classes as well and gives you any when you call it.`,
    `Constraining with any[] to make an error go away, when never[] or a separate tuple parameter expresses the same without any.`
  ],
  edgeCases: [
    `A constraint of readonly unknown[] admits both mutable and readonly arrays, one of unknown[] only mutable ones.`
  ],
  subsections: [
    {
      heading: `4.1 Asking for a tuple instead of an array`,
      level: `intermediate`,
      paragraphs: [
        `Pass [51.5, 4.3] to a function with T extends unknown[], and T becomes number[]. The number of elements is lost. If the constraint mentions a tuple type, even an empty one, inference prefers tuples. That is the purpose of the strange-looking union readonly unknown[] | [].`,
        `It is a hint for inference and does not change which values are accepted. Since version 5.0 a const type parameter can give a similar hint and keeps literal types as well.`
      ],
      analogy: `"Bring some chairs" and "bring the chairs for table 6" may refer to the same four chairs. Only after the second sentence does anybody count them.`,
      wrongCode: `function track<Stops extends readonly unknown[]>(stops: Stops): Stops {
  return stops;
}

const visit = track(["entrance", 3, true]);
const room: number = visit[1];`,
      compilerError: `index.ts(6,7): error TS2322: Type 'string | number | boolean' is not assignable to type 'number'.
  Type 'string' is not assignable to type 'number'.`,
      code: `function track<Stops extends readonly unknown[] | []>(stops: Stops): Stops {
  return stops;
}

const visit = track(["entrance", 3, true]);
const room: number = visit[1];
const [door, , audioGuide] = visit;

console.log(room + 1, door.toUpperCase(), audioGuide ? "with audio" : "silent");`,
      compilerResult: `No errors.`,
      output: `4 ENTRANCE with audio`,
      note: `In the first version visit[1] is string | number | boolean. In the second it is number, because each position kept its own type.`
    },
    {
      heading: `4.2 Demanding a class with certain instances`,
      level: `advanced`,
      paragraphs: [
        `If a function takes a class, two questions arise: what do its instances have to offer, and what does the constructor need? Express the first as constraint on the instance type, the second as a tuple for the constructor arguments. The class itself is then typed with new (...args: Args) => Instance.`,
        `This way the caller has to provide arguments that fit the class, and gets an instance of the exact type.`
      ],
      analogy: `A theatre agency hires "someone who can juggle, whatever they need for it". The contract says that they juggle. The rider, different for each artist, says three clubs or five torches.`,
      wrongCode: `interface Startable {
  start(): string;
}

function launch<Args extends unknown[], Instance extends Startable>(
  Kind: new (...args: Args) => Instance,
  ...args: Args
): Instance {
  const instance = new Kind(...args);
  console.log(instance.start());
  return instance;
}

class Leaflet {
  constructor(readonly pages: number) {}
}
launch(Leaflet, 4);`,
      compilerError: `index.ts(17,8): error TS2345: Argument of type 'typeof Leaflet' is not assignable to parameter of type 'new (args_0: number) => Startable'.
  Types of construct signatures are incompatible.
    Type 'new (pages: number) => Leaflet' is not assignable to type 'new (args_0: number) => Startable'.
      Property 'start' is missing in type 'Leaflet' but required in type 'Startable'.`,
      code: `interface Startable {
  start(): string;
}

function launch<Args extends unknown[], Instance extends Startable>(
  Kind: new (...args: Args) => Instance,
  ...args: Args
): Instance {
  const instance = new Kind(...args);
  console.log(instance.start());
  return instance;
}

class AudioTour {
  constructor(readonly language: string, readonly stops: number) {}
  start(): string {
    return \`tour in \${this.language}\`;
  }
}

const tour = launch(AudioTour, "Frisian", 14);
console.log(tour.stops);`,
      compilerResult: `No errors.`,
      output: `tour in Frisian
14`,
      note: `An abstract class does not match new (...). Write abstract new (...args: Args) => Instance if the function only inspects the class and does not create an instance.`
    }
  ]
};
