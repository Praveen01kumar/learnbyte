import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. A typed event bus`,
  level: `intermediate`,
  paragraphs: [
    `An event bus connects parts of a program that do not know each other. In plain JavaScript it is a frequent source of silent failures: a misspelled event name, a payload with the wrong shape, and nothing happens. With one generic parameter you eliminate both.`,
    `The idea is an event map, an ordinary interface with event names as keys and payload types as values. The bus takes the map as type parameter. Each method then has its own parameter for the name, bounded by keyof the map, and looks up the payload type with it.`,
    `Internally the listeners are stored in a mapped type: for every name a set of functions that take the matching payload. Thus even the inside of the class manages without casts.`
  ],
  analogy: `A switchboard with labelled sockets: "kitchen", "porter", "lift". If you plug into "lift", you get the lift. A cable for a socket that does not exist cannot be plugged in anywhere.`,
  wrongCode: `class Bus<Events extends object> {
  private listeners: { [Name in keyof Events]?: Set<(payload: Events[Name]) => void> } = {};
  emit<Name extends keyof Events>(name: Name, payload: Events[Name]): void {
    this.listeners[name]?.forEach((listener) => listener(payload));
  }
}

const bus = new Bus<{ delivered: { parcel: string; at: string } }>();
bus.emit("delivered", { parcel: "P-4" });
bus.emit("deliverd", { parcel: "P-4", at: "11:20" });`,
  compilerError: `index.ts(9,23): error TS2345: Argument of type '{ parcel: string; }' is not assignable to parameter of type '{ parcel: string; at: string; }'.
  Property 'at' is missing in type '{ parcel: string; }' but required in type '{ parcel: string; at: string; }'.
index.ts(10,10): error TS2345: Argument of type '"deliverd"' is not assignable to parameter of type '"delivered"'.`,
  code: `class Bus<Events extends object> {
  private listeners: { [Name in keyof Events]?: Set<(payload: Events[Name]) => void> } = {};

  on<Name extends keyof Events>(name: Name, listener: (payload: Events[Name]) => void): () => void {
    const known = (this.listeners[name] ??= new Set());
    known.add(listener);
    return () => known.delete(listener);
  }

  emit<Name extends keyof Events>(name: Name, payload: Events[Name]): void {
    this.listeners[name]?.forEach((listener) => listener(payload));
  }
}

interface CourierEvents {
  delivered: { parcel: string; at: string };
  flatTyre: { courier: string };
}

const bus = new Bus<CourierEvents>();
bus.on("delivered", ({ parcel, at }) => console.log(\`\${parcel} arrived at \${at}\`));
const stop = bus.on("flatTyre", ({ courier }) => console.log(\`\${courier} needs a pump\`));

bus.emit("flatTyre", { courier: "Bo" });
stop();
bus.emit("flatTyre", { courier: "Bo" });
bus.emit("delivered", { parcel: "P-4", at: "11:20" });`,
  compilerResult: `No errors.`,
  output: `Bo needs a pump
P-4 arrived at 11:20`,
  note: `Both mistakes in the first version are reported: the missing at with TS2345 and the misspelled name with TS2345 as well.`,
  mistakes: [
    `Demanding Record<string, unknown> as constraint. An interface has no index signature and does not satisfy it, a type alias would. object accepts both.`,
    `Forgetting to unsubscribe. Types do not prevent memory leaks, returning a stop function makes them less likely.`
  ],
  edgeCases: [
    `An error thrown by one listener stops the loop, and the following listeners hear nothing. In production code, decide whether to catch per listener.`
  ],
  subsections: [
    {
      heading: `4.1 Events without a payload`,
      level: `advanced`,
      paragraphs: [
        `Some events carry nothing: "shift started". With the signature above you would have to pass undefined. A conditional type for the remaining arguments solves that. If the payload type is void, the list of arguments is empty, otherwise it has one element.`,
        `Wrap both sides of the condition in brackets. Otherwise a union payload would be examined member by member, which leads to odd argument lists.`
      ],
      analogy: `When you ring a doorbell you do not hand anything over. When you drop off a parcel you do. A door that insisted on a parcel for every ring would be annoying.`,
      wrongCode: `type Payload<Data> = [Data] extends [void] ? [] : [data: Data];

function emitter<Events extends object>(log: (line: string) => void) {
  return <Name extends keyof Events & string>(name: Name, ...rest: Payload<Events[Name]>): void => {
    log(\`\${name} \${JSON.stringify(rest)}\`);
  };
}

const emit = emitter<{ shiftStarted: void; kmLogged: number }>(console.log);
emit("shiftStarted", 5);
emit("kmLogged");`,
      compilerError: `index.ts(10,22): error TS2554: Expected 1 arguments, but got 2.
index.ts(11,1): error TS2554: Expected 2 arguments, but got 1.`,
      code: `type Payload<Data> = [Data] extends [void] ? [] : [data: Data];

function emitter<Events extends object>(log: (line: string) => void) {
  return <Name extends keyof Events & string>(name: Name, ...rest: Payload<Events[Name]>): void => {
    log(\`\${name} \${JSON.stringify(rest)}\`);
  };
}

const emit = emitter<{ shiftStarted: void; kmLogged: number; noted: string | number }>(console.log);
emit("shiftStarted");
emit("kmLogged", 12);
emit("noted", "wind from the west");`,
      compilerResult: `No errors.`,
      output: `shiftStarted []
kmLogged [12]
noted ["wind from the west"]`,
      note: `The label data in [data: Data] shows up in the editor's parameter hints. Without it you would read rest_0.`
    },
    {
      heading: `4.2 Waiting for one event`,
      level: `advanced`,
      paragraphs: [
        `Tests and scripts often want to wait until something happens once. A helper that turns a subscription into a promise is short and works with every bus that has a matching on function. It does not depend on the class, only on the shape of the subscription.`,
        `This kind of loose coupling is a quality mark of utilities: the fewer of your own types they require, the more often they can be used.`
      ],
      analogy: `"Wake me when we get to Utrecht" is a one-off request. The conductor taps you on the shoulder once, and then you are off his list.`,
      wrongCode: `type Subscribe<Payload> = (listener: (payload: Payload) => void) => () => void;

function once<Payload>(subscribe: Subscribe<Payload>): Promise<Payload> {
  return new Promise((resolve) => {
    const stop = subscribe((payload) => {
      stop();
      resolve();
    });
  });
}`,
      compilerError: `index.ts(7,7): error TS2794: Expected 1 arguments, but got 0. Did you forget to include 'void' in your type argument to 'Promise'?`,
      code: `type Subscribe<Payload> = (listener: (payload: Payload) => void) => () => void;

function nextValue<Payload>(subscribe: Subscribe<Payload>): Promise<Payload> {
  return new Promise((resolve) => {
    const stop = subscribe((payload) => {
      queueMicrotask(() => stop());
      resolve(payload);
    });
  });
}

const listeners = new Set<(platform: number) => void>();
const onPlatformChange: Subscribe<number> = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const waiting = nextValue(onPlatformChange);
listeners.forEach((listener) => listener(14));
listeners.forEach((listener) => listener(3));

console.log("go to platform", (await waiting).toFixed(0));
console.log("listeners left:", listeners.size);`,
      compilerResult: `No errors.`,
      output: `go to platform 14
listeners left: 0`,
      note: `Stopping is postponed by a microtask in case a source calls its listener during subscription. At that moment stop would not have a value yet. A promise ignores the second resolve, so platform 3 does no harm.`
    }
  ]
};
