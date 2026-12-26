import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `A door with a lock`,
    task: `Create a class CodeLock with a private code and a method matches(attempt), and a class OfficeDoor that has a lock and an open(attempt) method returning "open" or "wrong code". The code must not be reachable from the door.`,
    hint: `The door needs a yes or no from the lock, never the code itself.`,
    solution: `class CodeLock {
  constructor(private readonly code: string) {}
  matches(attempt: string): boolean {
    return attempt === this.code;
  }
}

class OfficeDoor {
  constructor(private readonly lock: CodeLock) {}
  open(attempt: string): string {
    return this.lock.matches(attempt) ? "open" : "wrong code";
  }
}

const door = new OfficeDoor(new CodeLock("4711"));
console.log(door.open("0000"));
console.log(door.open("4711"));`,
    expectedOutput: `wrong code
open`
  },
  {
    title: `Swap the storage`,
    task: `Write a class ScoreKeeper that records points per team through a part with read(team) and write(team, points). Provide one part based on a Map and one that prefixes every key with a season. Show both with the same ScoreKeeper code.`,
    hint: `The second part can itself hold a part of the same interface and delegate to it.`,
    solution: `interface ScoreStore {
  read(team: string): number;
  write(team: string, points: number): void;
}

class MemoryScores implements ScoreStore {
  readonly data = new Map<string, number>();
  read(team: string): number {
    return this.data.get(team) ?? 0;
  }
  write(team: string, points: number): void {
    this.data.set(team, points);
  }
}

class SeasonScores implements ScoreStore {
  constructor(private readonly season: string, private readonly inner: ScoreStore) {}
  read(team: string): number {
    return this.inner.read(\`\${this.season}/\${team}\`);
  }
  write(team: string, points: number): void {
    this.inner.write(\`\${this.season}/\${team}\`, points);
  }
}

class ScoreKeeper {
  constructor(private readonly store: ScoreStore) {}
  add(team: string, points: number): number {
    const total = this.store.read(team) + points;
    this.store.write(team, total);
    return total;
  }
}

const memory = new MemoryScores();
new ScoreKeeper(memory).add("Otters", 3);
const spring = new ScoreKeeper(new SeasonScores("spring", memory));
spring.add("Otters", 1);
console.log(spring.add("Otters", 1));
console.log([...memory.data]);`,
    expectedOutput: `2
[ [ 'Otters', 3 ], [ 'spring/Otters', 2 ] ]`
  },
  {
    title: `Compose validators`,
    task: `Define a type Validator<T> as a function from T to a list of problem texts. Write every(...validators) that returns one validator running all of them, and field(key, validator) that applies a validator to one property of an object. Validate a signup with a name and an age.`,
    hint: `field needs a type parameter for the key: Key extends keyof T, and the inner validator takes T[Key].`,
    solution: `type Validator<T> = (value: T) => string[];

function every<T>(...validators: Validator<T>[]): Validator<T> {
  return (value) => validators.flatMap((validate) => validate(value));
}

function field<T, Key extends keyof T>(key: Key, validate: Validator<T[Key]>): Validator<T> {
  return (value) => validate(value[key]).map((problem) => \`\${String(key)}: \${problem}\`);
}

interface Signup {
  name: string;
  age: number;
}

const checkSignup = every<Signup>(
  field("name", (name) => (name.length < 2 ? ["too short"] : [])),
  field("age", (age) => (age < 16 ? ["must be 16 or older"] : [])),
);

console.log(checkSignup({ name: "K", age: 12 }));
console.log(checkSignup({ name: "Kei", age: 30 }));`,
    expectedOutput: `[ 'name: too short', 'age: must be 16 or older' ]
[]`
  }
];
