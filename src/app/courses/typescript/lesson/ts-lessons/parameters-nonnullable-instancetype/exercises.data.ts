import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Repeat a call`,
    task: `Write repeat(times, fn, ...args) that calls fn the given number of times with the same arguments and returns an array of the results. The arguments must be checked against fn. Test it with a function that joins a word and a number.`,
    hint: `A type parameter for the argument list and one for the result are enough. You do not need a utility type.`,
    solution: `function repeat<Args extends unknown[], Result>(times: number, fn: (...args: Args) => Result, ...args: Args): Result[] {
  return Array.from({ length: times }, () => fn(...args));
}

const chime = (note: string, octave: number): string => note + octave;
console.log(repeat(3, chime, "G", 4));`,
    expectedOutput: `[ 'G4', 'G4', 'G4' ]`
  },
  {
    title: `Fill in the gaps`,
    task: `Given an interface with optional and nullable properties, write a type Filled that makes every property required and removes null and undefined. Then write fill(partial, defaults) that returns a Filled object in which null and undefined are replaced by the default.`,
    hint: `Combine -? with NonNullable in a mapped type. In the function, loop over the keys of defaults and use ??.`,
    solution: `interface TentOrder {
  colour?: string | null;
  pegs?: number;
  guest: string;
}

type Filled<T> = { [Key in keyof T]-?: NonNullable<T[Key]> };

function fill<T extends object>(partial: T, defaults: Filled<T>): Filled<T> {
  const result = { ...defaults };
  for (const key of Object.keys(defaults) as (keyof T)[]) {
    result[key] = (partial[key] ?? defaults[key]) as Filled<T>[keyof T];
  }
  return result;
}

const order: TentOrder = { guest: "Sanna", colour: null, pegs: 0 };
console.log(fill(order, { guest: "nobody", colour: "green", pegs: 12 }));`,
    expectedOutput: `{ guest: 'Sanna', colour: 'green', pegs: 0 }`
  },
  {
    title: `A cache of single objects`,
    task: `Write a function single(Class) that creates an object of a class without constructor parameters on the first call and returns the same object on later calls. The return type has to be the type of the object, derived with InstanceType. Show that two calls give the same object.`,
    hint: `Keep a Map from the class to the object. The class itself is a good key, and one assertion is needed when you read from the Map.`,
    solution: `type NoArgClass = new () => object;
const singles = new Map<NoArgClass, object>();

function single<C extends NoArgClass>(Class: C): InstanceType<C> {
  const existing = singles.get(Class) ?? new Class();
  singles.set(Class, existing);
  return existing as InstanceType<C>;
}

class VisitorCounter {
  private visitors = 0;
  enter(): number {
    return (this.visitors += 1);
  }
}

single(VisitorCounter).enter();
console.log(single(VisitorCounter).enter(), single(VisitorCounter) === single(VisitorCounter));`,
    expectedOutput: `2 true`
  },
  {
    title: `Attach a whole table`,
    task: `Write bindAll(tools, target) that takes an object of functions with a declared this and returns an object with the same names, bound to the target. The result type should come from OmitThisParameter. Use at least two functions and call them after destructuring.`,
    hint: `A mapped type with OmitThisParameter describes the result. Build the object from Object.entries and assert its type once at the end.`,
    solution: `interface Lamp { watts: number }
type LampTool = (this: Lamp, ...args: never[]) => unknown;
type Bound<Tools> = { [Name in keyof Tools]: OmitThisParameter<Tools[Name]> };

function bindAll<Tools extends Record<string, LampTool>>(tools: Tools, target: Lamp): Bound<Tools> {
  const entries = Object.entries(tools).map(([name, tool]) => [name, tool.bind(target)]);
  return Object.fromEntries(entries) as Bound<Tools>;
}

const lampTools = {
  dim(this: Lamp, by: number): number { return (this.watts -= by); },
  describe(this: Lamp): string { return \`\${this.watts} W\`; },
};

const { dim, describe } = bindAll(lampTools, { watts: 60 });
console.log(dim(15), describe());`,
    expectedOutput: `45 45 W`
  }
];
