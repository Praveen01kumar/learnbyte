import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Combine two small types`,
    task: `Define HasTitle and HasDuration, write a function trailer that needs both, and call it with an object that has a third property as well. Store the object in a variable first.`,
    hint: `Take HasTitle & HasDuration as the parameter. Values from variables may have additional properties.`,
    solution: `type HasTitle = { title: string };
type HasDuration = { seconds: number };

function trailer(clip: HasTitle & HasDuration): string {
  return \`\${clip.title} in \${clip.seconds} seconds\`;
}

const clip = { title: "Backstage", seconds: 45, format: "mp4" };
console.log(trailer(clip));`,
    expectedOutput: `Backstage in 45 seconds`
  },
  {
    title: `Dates in place of strings`,
    task: `An API returns { id: number; startsAt: string; endsAt: string }. Write a type in which both times are Date objects, without repeating id, and a function convert that performs the change. Print the duration in minutes.`,
    hint: `Omit both names in a single step, then intersect with the new versions.`,
    solution: `interface RawSlot {
  id: number;
  startsAt: string;
  endsAt: string;
}
type Slot = Omit<RawSlot, "startsAt" | "endsAt"> & { startsAt: Date; endsAt: Date };

function convert(raw: RawSlot): Slot {
  return { ...raw, startsAt: new Date(raw.startsAt), endsAt: new Date(raw.endsAt) };
}

const slot = convert({ id: 3, startsAt: "2025-01-10T18:00:00Z", endsAt: "2025-01-10T19:45:00Z" });
console.log(slot.id, (slot.endsAt.getTime() - slot.startsAt.getTime()) / 60000);`,
    expectedOutput: `3 105`
  },
  {
    title: `A branded e-mail`,
    task: `Create the type Email as a branded string and a function toEmail that throws unless the text contains one @ with text on both sides. Write sendTo(address: Email) and show a valid and an invalid case.`,
    hint: `The assertion belongs in toEmail and nowhere else. A simple regular expression is enough.`,
    solution: `type Email = string & { readonly brand: "Email" };

function toEmail(text: string): Email {
  if (!/^[^@\\s]+@[^@\\s]+$/.test(text)) {
    throw new Error(\`"\${text}" is not an e-mail address\`);
  }
  return text as Email;
}

function sendTo(address: Email): string {
  return \`sent to \${address.toLowerCase()}\`;
}

console.log(sendTo(toEmail("Box.Office@example.org")));
try {
  sendTo(toEmail("box office"));
} catch (error) {
  console.log(error instanceof Error ? error.message : error);
}`,
    expectedOutput: `sent to box.office@example.org
"box office" is not an e-mail address`
  },
  {
    title: `A memo function with a cache`,
    task: `Write memo(calculate) for functions from number to number. The result should be callable and have a Map called cache and a method clear(). Give it an intersection type and show that the second call does not calculate again.`,
    hint: `Create the Map first, then use Object.assign(function, { cache, clear }).`,
    solution: `type Memo = ((input: number) => number) & { cache: Map<number, number>; clear(): void };

function memo(calculate: (input: number) => number): Memo {
  const cache = new Map<number, number>();
  const run = (input: number): number => {
    const known = cache.get(input);
    if (known !== undefined) return known;
    const result = calculate(input);
    cache.set(input, result);
    return result;
  };
  return Object.assign(run, { cache, clear: () => cache.clear() });
}

let runs = 0;
const cube = memo((input) => {
  runs += 1;
  return input ** 3;
});
console.log(cube(4), cube(4), "runs", runs, "cached", cube.cache.size);
cube.clear();
console.log(cube(4), "runs", runs);`,
    expectedOutput: `64 64 runs 1 cached 1
64 runs 2`
  }
];
