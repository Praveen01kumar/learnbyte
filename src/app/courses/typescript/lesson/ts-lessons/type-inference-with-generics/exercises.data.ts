import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Predict, then check`,
    task: `Given function duo<T>(a: T, b: T): T[], decide for these calls what T becomes: duo(1, 2), duo("a", null), duo([1], [2, 3]). Then write the function, assign the results to annotated variables that prove your prediction, and print them.`,
    hint: `In strict mode null is a candidate of its own. It forms a union with the other candidate and is not treated as a contradiction.`,
    solution: `function duo<T>(a: T, b: T): T[] {
  return [a, b];
}

const numbers: number[] = duo(1, 2);
const maybeText: (string | null)[] = duo("a", null);
const lists: number[][] = duo([1], [2, 3]);

console.log(numbers, maybeText, lists.map((list) => list.length));`,
    expectedOutput: `[ 1, 2 ] [ 'a', null ] [ 1, 2 ]`
  },
  {
    title: `Keep the column names`,
    task: `Write defineColumns(names, sortBy) that takes a list of names and one of these names as sort column. Names must be inferred as a union of literals, and a wrong sort column must be rejected. Return both in an object and use the union for a record with a width per column.`,
    hint: `Constrain with string to preserve literals. Protect the second parameter, for instance with a second type parameter.`,
    solution: `function defineColumns<Name extends string, Sort extends Name>(names: Name[], sortBy: Sort) {
  return { names, sortBy };
}

const columns = defineColumns(["hive", "frames", "mood"], "frames");
const widths: Record<(typeof columns.names)[number], number> = { hive: 12, frames: 6, mood: 8 };

console.log(columns.names.map((name) => \`\${name}:\${widths[name]}\`).join(" "));
console.log(columns.sortBy);`,
    expectedOutput: `hive:12 frames:6 mood:8
frames`
  },
  {
    title: `Repair the order`,
    task: `A colleague's function poll(onValue, read) forces callers to annotate the parameter of onValue. read receives an attempt number and returns a value or undefined, poll tries up to three times and passes the first value to onValue. Change the signature so that no annotation is needed.`,
    hint: `The producer has to come before the consumer. Value | undefined in the return type of read removes undefined from the inferred type.`,
    solution: `function poll<Value>(read: (attempt: number) => Value | undefined, onValue: (value: Value) => void): void {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const value = read(attempt);
    if (value !== undefined) {
      onValue(value);
      return;
    }
  }
  console.log("no value after 3 attempts");
}

poll((attempt) => (attempt === 2 ? { celsius: 34.8 } : undefined), (reading) => console.log(reading.celsius.toFixed(1)));
poll((attempt): string | undefined => (attempt > 3 ? "late" : undefined), (word) => console.log(word.length));`,
    expectedOutput: `34.8
no value after 3 attempts`
  },
  {
    title: `Infer a state machine`,
    task: `Write machine(config) with an initial state and a record of transitions, where every state lists the states that may follow it. State names must be inferred from the keys of the transitions, and neither the initial state nor a target may introduce new names. Offer can(from, to).`,
    hint: `Record<State, ...> supplies the candidates. Use State & {} everywhere else.`,
    solution: `function machine<State extends string>(config: {
  transitions: Record<State, readonly (State & {})[]>;
  initial: State & {};
}) {
  return {
    initial: config.initial,
    can: (from: State, to: State): boolean => config.transitions[from].some((target) => target === to),
  };
}

const swarm = machine({
  transitions: { hive: ["branch"], branch: ["box", "gone"], box: ["hive"], gone: [] },
  initial: "hive",
});

console.log(swarm.initial, swarm.can("branch", "box"), swarm.can("gone", "hive"));`,
    expectedOutput: `hive true false`
  }
];
