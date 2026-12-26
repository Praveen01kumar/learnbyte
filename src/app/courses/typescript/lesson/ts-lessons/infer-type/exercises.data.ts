import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Second parameter`,
    task: `Write a type SecondInput that gives the type of a function's second parameter. Use it for the options of a print function, and create a constant with these options.`,
    hint: `Two parameters in the pattern, of which only the second has a hole. never fits for the first.`,
    solution: `type SecondInput<F> = F extends (first: never, second: infer Second, ...rest: never[]) => unknown ? Second : never;

function printLabel(text: string, options: { copies: number; large: boolean }): string {
  const line = options.large ? text.toUpperCase() : text;
  return Array.from({ length: options.copies }, () => line).join(" | ");
}

const forJars: SecondInput<typeof printLabel> = { copies: 2, large: true };
console.log(printLabel("plum jam", forJars));`,
    expectedOutput: `PLUM JAM | PLUM JAM`
  },
  {
    title: `Value of a state container`,
    task: `A class Signal<T> has a method get and a method set. Write ValueOf<S> for it and a function snapshot that turns an object of signals into an object with their values.`,
    hint: `A mapped type over the object, with ValueOf applied to each property.`,
    solution: `class Signal<T> {
  constructor(private value: T) {}
  get(): T {
    return this.value;
  }
  set(next: T): void {
    this.value = next;
  }
}

type ValueOf<S> = S extends Signal<infer Value> ? Value : never;
type Snapshot<Group> = { [K in keyof Group]: ValueOf<Group[K]> };

const mixer = { volume: new Signal(4), muted: new Signal(false) };

function snapshot(group: typeof mixer): Snapshot<typeof mixer> {
  return { volume: group.volume.get(), muted: group.muted.get() };
}

mixer.volume.set(7);
console.log(snapshot(mixer), snapshot(mixer).volume + 1);`,
    expectedOutput: `{ volume: 7, muted: false } 8`
  },
  {
    title: `File extension`,
    task: `Write a type ExtensionOf that extracts the extension of a file name literal, also for names with more than one dot such as "scan.2024.pdf". Add a function with the same behaviour.`,
    hint: `As long as the rest still contains a dot, continue with the rest.`,
    solution: `type ExtensionOf<Name extends string> =
  Name extends \`\${string}.\${infer Rest}\`
    ? Rest extends \`\${string}.\${string}\` ? ExtensionOf<Rest> : Rest
    : "none";

function extensionOf<Name extends string>(name: Name): ExtensionOf<Name> {
  const at = name.lastIndexOf(".");
  return (at === -1 ? "none" : name.slice(at + 1)) as ExtensionOf<Name>;
}

const scan: "pdf" = extensionOf("scan.2024.pdf");
const readme: "none" = extensionOf("README");
console.log(scan, readme, extensionOf("photo.webp"));`,
    expectedOutput: `pdf none webp`
  },
  {
    title: `Remove the callback`,
    task: `Older functions take a callback as the last parameter. Write a type WithoutCallback that gives the remaining parameters as a tuple, and use it in a function that turns such a function into one returning a promise.`,
    hint: `[...infer Rest, unknown] separates the last element. The callback receives a result.`,
    solution: `type WithoutCallback<Args extends unknown[]> = Args extends [...infer Rest, (result: never) => void] ? Rest : never;
type CallbackValue<Args extends unknown[]> = Args extends [...unknown[], (result: infer Value) => void] ? Value : never;

function promisify<Args extends unknown[]>(
  run: (...args: Args) => void,
): (...args: WithoutCallback<Args>) => Promise<CallbackValue<Args>> {
  return (...args) =>
    new Promise((resolve) => {
      run(...([...args, resolve] as unknown as Args));
    });
}

function measureDepth(place: string, samples: number, done: (metres: number) => void): void {
  done(place.length + samples / 10);
}

const depth = await promisify(measureDepth)("Loch", 5);
console.log(depth.toFixed(2));`,
    expectedOutput: `4.50`
  }
];
