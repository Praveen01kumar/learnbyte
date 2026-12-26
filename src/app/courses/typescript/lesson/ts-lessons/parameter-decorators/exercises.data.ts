import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Count decorated parameters`,
    task: `Write a parameter decorator Counted that counts how many parameters per method carry it, in a Map with the method name as key. Decorate two parameters of one method and one of another and print the counts.`,
    hint: `You only need the second argument. The index does not matter here.`,
    solution: `const countPerMethod = new Map<string, number>();

function Counted(_target: object, method: string, _index: number): void {
  countPerMethod.set(method, (countPerMethod.get(method) ?? 0) + 1);
}

class Ferry {
  board(@Counted name: string, @Counted cabin: number): string {
    return \`\${name} in \${cabin}\`;
  }

  leave(@Counted port: string): string {
    return \`left at \${port}\`;
  }
}

console.log([...countPerMethod].map(([method, count]) => \`\${method}=\${count}\`).join(" "));
console.log(new Ferry().board("Jonas", 12));`,
    expectedOutput: `board=2 leave=1
Jonas in 12`
  },
  {
    title: `Trim marked arguments`,
    task: `Build a pair: Trimmed marks a parameter, and TrimArguments on the method trims the marked string arguments before the call. Unmarked arguments must arrive unchanged.`,
    hint: `Parameter decorators have run when the method decorator is applied, so it can read the set of indexes there.`,
    solution: `const trimmedAt = new Map<string, Set<number>>();

function Trimmed(_target: object, method: string, index: number): void {
  trimmedAt.set(method, (trimmedAt.get(method) ?? new Set<number>()).add(index));
}

function TrimArguments(_target: object, method: string, descriptor: PropertyDescriptor): void {
  const original = descriptor.value;
  const indexes = trimmedAt.get(method) ?? new Set<number>();
  descriptor.value = function (...args: unknown[]) {
    return original.apply(
      this,
      args.map((arg, index) => (indexes.has(index) && typeof arg === "string" ? arg.trim() : arg)),
    );
  };
}

class NameTag {
  @TrimArguments
  print(@Trimmed name: string, spacer: string): string {
    return \`[\${spacer}\${name}\${spacer}]\`;
  }
}

console.log(new NameTag().print("  Mirela ", " "));`,
    expectedOutput: `[ Mirela ]`
  },
  {
    title: `Share instances in an injector`,
    task: `Write an injector for classes that are noted with a decorator From(type) on constructor parameters. It creates each class only once and reuses the instance. Show that two consumers get the same store.`,
    hint: `Keep a Map from class to instance and call the function recursively for the noted classes.`,
    solution: `type Type = new (...args: any[]) => object;
const sources = new Map<object, Type[]>();
const instances = new Map<Type, object>();

function From(type: Type) {
  return (target: object, _key: string | undefined, index: number): void => {
    const list = sources.get(target) ?? [];
    list[index] = type;
    sources.set(target, list);
  };
}

function resolve(type: Type): object {
  const existing = instances.get(type);
  if (existing !== undefined) {
    return existing;
  }
  const created = new type(...(sources.get(type) ?? []).map(resolve));
  instances.set(type, created);
  return created;
}

class SampleStore {
  readonly samples: string[] = [];
}
class Collector {
  constructor(@From(SampleStore) readonly store: SampleStore) {}
}
class Analyst {
  constructor(@From(SampleStore) readonly store: SampleStore) {}
}

const collector = resolve(Collector);
const analyst = resolve(Analyst);
if (collector instanceof Collector && analyst instanceof Analyst) {
  collector.store.samples.push("soil 7");
  console.log(analyst.store.samples, collector.store === analyst.store);
}`,
    expectedOutput: `[ 'soil 7' ] true`
  }
];
