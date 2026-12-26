import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Helpers that work for every class`,
  level: `advanced`,
  paragraphs: [
    `A factory for one class is useful. A helper that works for any class is what frameworks are made of: containers, plugin loaders, object pools. The helper has a type parameter C for the class, takes the class as a value, and types the remaining arguments with ConstructorParameters<C>. The result is InstanceType<C>, the companion helper that gives you the instance type.`,
    `The constraint on C needs any: new (...args: any[]) => object. This is one of the rare honest uses. A constraint with unknown[] would reject classes with specific parameters, because parameters are compared in the opposite direction. The any stays inside the constraint and does not leak to callers, since both the arguments and the result are computed from C.`,
    `Inside the function the compiler cannot evaluate InstanceType<C>, as C is still open. new Ctor(...) gives it an object, and you assert once.`
  ],
  analogy: `A key cutting machine does not know your house. It takes whatever key you clamp in on the left and guides the cutter on the right along the same profile.`,
  wrongCode: `class Courier {
  constructor(readonly name: string, readonly zones: number[]) {}
}

function create<C extends new (...args: any[]) => object>(
  Ctor: C,
  ...args: ConstructorParameters<C>
): InstanceType<C> {
  return new Ctor(...args) as InstanceType<C>;
}

create(Courier, "Ida", 4);`,
  compilerError: `index.ts(12,24): error TS2345: Argument of type 'number' is not assignable to parameter of type 'number[]'.`,
  code: `class Courier {
  constructor(readonly name: string, readonly zones: number[]) {}
}

class Van {
  constructor(readonly plate: string, readonly electric = true) {}
}

function create<C extends new (...args: any[]) => object>(
  Ctor: C,
  ...args: ConstructorParameters<C>
): InstanceType<C> {
  const instance = new Ctor(...args);
  console.log("created", Ctor.name);
  return instance as InstanceType<C>;
}

const ida = create(Courier, "Ida", [4, 7]);
const van = create(Van, "HH-E 512");
console.log(ida.name, ida.zones.length, van.plate, van.electric);`,
  compilerResult: `No errors.`,
  output: `created Courier
created Van
Ida 2 HH-E 512 true`,
  note: `Use object rather than any as the result type in the constraint. Then new Ctor(...) is not any, and a slip inside the helper is still noticed.`,
  mistakes: [
    `Using unknown[] in the constraint. Classes with typed parameters are then rejected, which looks baffling until you remember that parameters are compared the other way round.`,
    `Leaving the instance type as any and passing that problem on to every caller.`
  ],
  edgeCases: [
    `For overloaded classes the helper accepts only the last overload, for the reason described above.`
  ],
  subsections: [
    {
      heading: `5.1 Inferring the arguments directly`,
      level: `advanced`,
      paragraphs: [
        `There is an alternative that needs neither ConstructorParameters nor any. Give the function two type parameters, A for the argument tuple and T for the instance, and type the class as new (...args: A) => T. TypeScript infers both from the class you pass in. The body compiles without an assertion.`,
        `Which one to choose? In functions that receive the class as an argument, this version is usually better. It also treats generic classes properly. ConstructorParameters is for the cases where you need the tuple in a type: a type alias, a field, a map.`
      ],
      analogy: `You can copy the recipe from the menu card first and then cook. Or you stand next to the cook and see what goes in. If you are in the kitchen anyway, the second is easier.`,
      wrongCode: `class Reservation {
  constructor(readonly guest: string, readonly persons: number) {}
}

function timed<A extends unknown[], T>(Ctor: new (...args: A) => T, ...args: A): T {
  return new Ctor(...args);
}

const table = timed(Reservation, "Novak", 4);
console.log(table.time);`,
      compilerError: `index.ts(10,19): error TS2339: Property 'time' does not exist on type 'Reservation'.`,
      code: `class Reservation {
  constructor(readonly guest: string, readonly persons: number) {}
}

class Pair<L, R> {
  constructor(readonly left: L, readonly right: R) {}
}

function build<A extends unknown[], T>(Ctor: new (...args: A) => T, ...args: A): T {
  return new Ctor(...args);
}

const table = build(Reservation, "Novak", 4);
const pair = build(Pair, "table", 12);
console.log(table.guest, table.persons + 1);
console.log(pair.left.toUpperCase(), pair.right.toFixed(1));`,
      compilerResult: `No errors. pair is inferred as Pair<string, number>.`,
      output: `Novak 5
TABLE 12.0`,
      note: `With the ConstructorParameters version pair would be Pair<unknown, unknown>, and toUpperCase would not compile.`
    },
    {
      heading: `5.2 A registry of classes under names`,
      level: `advanced`,
      paragraphs: [
        `Plugin systems often create objects by name: "email" gives an EmailChannel, "sms" an SmsChannel. Put the classes in an object and derive everything else. The name selects the class type, and ConstructorParameters of that type gives the arguments that belong to the name.`,
        `Inside the lookup the compiler cannot connect the chosen class with the chosen arguments, since both are still generic. That costs one assertion on the class. Callers get full checking.`
      ],
      analogy: `In a tool hire shop you say "sander" and get the form for sanders, which asks about grit. Say "ladder" and the form asks about height. One counter, one procedure, different questions.`,
      wrongCode: `class EmailChannel { constructor(readonly address: string) {} }
class SmsChannel { constructor(readonly number: string, readonly country: number) {} }

const channels = { email: EmailChannel, sms: SmsChannel };
type Channels = typeof channels;

declare function open<N extends keyof Channels>(
  name: N,
  ...args: ConstructorParameters<Channels[N]>
): InstanceType<Channels[N]>;

open("sms", "555-0101");`,
      compilerError: `index.ts(12,1): error TS2554: Expected 3 arguments, but got 2.`,
      code: `class EmailChannel {
  constructor(readonly address: string) {}
}
class SmsChannel {
  constructor(readonly number: string, readonly country: number) {}
}

const channels = { email: EmailChannel, sms: SmsChannel };
type Channels = typeof channels;

function open<N extends keyof Channels>(
  name: N,
  ...args: ConstructorParameters<Channels[N]>
): InstanceType<Channels[N]> {
  const Channel = channels[name] as new (...args: ConstructorParameters<Channels[N]>) => InstanceType<Channels[N]>;
  return new Channel(...args);
}

const mail = open("email", "desk@gym.example");
const text = open("sms", "555-0101", 47);
console.log(mail.address);
console.log(\`+\${text.country} \${text.number}\`);`,
      compilerResult: `No errors.`,
      output: `desk@gym.example
+47 555-0101`,
      note: `Adding a class to channels is the only step needed to support a new name. The signature of open follows.`
    }
  ]
};
