import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Add a unit`,
    task: `Write a standard decorator kilometres for methods that return a number. It cannot change the return type to string, so let it print the value with " km" and return the number unchanged. Use it on a distance method.`,
    hint: `Save the result in a constant, print it, return it.`,
    solution: `function kilometres<This, Args extends unknown[]>(
  method: (this: This, ...args: Args) => number,
  _context: ClassMethodDecoratorContext,
) {
  return function (this: This, ...args: Args): number {
    const distance = method.call(this, ...args);
    console.log(\`\${distance} km\`);
    return distance;
  };
}

class RoutePlanner {
  @kilometres
  distance(stops: number[]): number {
    return stops.reduce((sum, leg) => sum + leg, 0);
  }
}

console.log(new RoutePlanner().distance([12, 7, 30]) * 2);`,
    expectedOutput: `49 km
98`
  },
  {
    title: `Limit the number of calls`,
    task: `Write a decorator maxThree that allows three calls per instance and throws an error from the fourth call on. Prove with two instances that they do not share the counter.`,
    hint: `Keep the counts in a WeakMap keyed by the instance.`,
    solution: `function maxThree<This extends object, Args extends unknown[], Return>(
  method: (this: This, ...args: Args) => Return,
  context: ClassMethodDecoratorContext<This>,
) {
  const counts = new WeakMap<This, number>();
  return function (this: This, ...args: Args): Return {
    const count = (counts.get(this) ?? 0) + 1;
    if (count > 3) {
      throw new Error(\`\${String(context.name)}: only three calls allowed\`);
    }
    counts.set(this, count);
    return method.call(this, ...args);
  };
}

class GuessingGame {
  constructor(readonly secret: number) {}

  @maxThree
  guess(value: number): boolean {
    return value === this.secret;
  }
}

const first = new GuessingGame(7);
const second = new GuessingGame(2);
console.log(first.guess(1), first.guess(2), first.guess(3), second.guess(2));
try {
  first.guess(7);
} catch (error) {
  console.log(error instanceof Error ? error.message : error);
}`,
    expectedOutput: `false false false true
guess: only three calls allowed`
  },
  {
    title: `Type a legacy decorator properly`,
    task: `With experimentalDecorators, write a decorator sorted for methods that return string[]. It should sort a copy of the result. Use TypedPropertyDescriptor so that it cannot be placed on a method with another return type.`,
    hint: `Save descriptor.value in a constant, check it for undefined, and copy with the spread syntax before sorting.`,
    solution: `function sorted<Args extends unknown[]>(
  _target: object,
  _propertyKey: string,
  descriptor: TypedPropertyDescriptor<(...args: Args) => string[]>,
): void {
  const original = descriptor.value;
  if (original === undefined) {
    return;
  }
  descriptor.value = function (this: unknown, ...args: Args): string[] {
    return [...original.apply(this, args)].sort();
  };
}

class Choir {
  readonly members = ["Tenor Tim", "Alto Ada", "Bass Bo"];

  @sorted
  list(): string[] {
    return this.members;
  }
}

const choir = new Choir();
console.log(choir.list().join(", "));
console.log(choir.members[0]);`,
    expectedOutput: `Alto Ada, Bass Bo, Tenor Tim
Tenor Tim`
  }
];
