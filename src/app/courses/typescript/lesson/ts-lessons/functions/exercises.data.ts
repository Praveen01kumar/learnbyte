import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Type a conversion function`,
    task: `Write litresPer100Km(litres, km) with typed parameters and a written return type. It returns undefined when km is zero or negative, and otherwise the consumption rounded to one decimal. Print the result for 42 litres on 700 km and for 5 litres on 0 km.`,
    hint: `The return type is number | undefined. toFixed gives a string, so convert it back.`,
    solution: `function litresPer100Km(litres: number, km: number): number | undefined {
  if (km <= 0) return undefined;
  return Number(((litres / km) * 100).toFixed(1));
}

console.log(litresPer100Km(42, 700));
console.log(litresPer100Km(5, 0));`,
    expectedOutput: `6
undefined`
  },
  {
    title: `Pass the comparison in`,
    task: `Write pickBest(numbers, better) where better is a callback that receives two numbers and says whether the first beats the second. Use it to find the largest and the smallest value of the same list.`,
    hint: `Start with the first element and walk through the rest with for...of. Give the callback the type (candidate: number, current: number) => boolean.`,
    solution: `type Beats = (candidate: number, current: number) => boolean;

function pickBest(numbers: readonly number[], better: Beats): number | undefined {
  let best = numbers[0];
  for (const candidate of numbers) {
    if (better(candidate, best)) best = candidate;
  }
  return best;
}

const jumps = [5.82, 6.14, 5.97];
console.log(pickBest(jumps, (candidate, current) => candidate > current));
console.log(pickBest(jumps, (candidate, current) => candidate < current));`,
    expectedOutput: `6.14
5.82`
  },
  {
    title: `Dispatch commands from a table`,
    task: `Build a tiny command handler for a music player. The commands are play, pause and louder. Each handler receives the current volume and returns a message. Unknown commands must be refused without throwing.`,
    hint: `Store the handlers in a Record keyed by the union. Check the input with a function that returns text is Command.`,
    solution: `type Command = "play" | "pause" | "louder";
type Handler = (volume: number) => string;

const handlers: Record<Command, Handler> = {
  play: (volume) => \`playing at \${volume}\`,
  pause: () => "paused",
  louder: (volume) => \`volume \${Math.min(volume + 1, 10)}\`,
};

function isCommand(text: string): text is Command {
  return Object.hasOwn(handlers, text);
}

function handle(text: string, volume: number): string {
  return isCommand(text) ? handlers[text](volume) : \`unknown command "\${text}"\`;
}

for (const input of ["play", "louder", "toString"]) {
  console.log(handle(input, 10));
}`,
    expectedOutput: `playing at 10
volume 10
unknown command "toString"`
  },
  {
    title: `Remember results`,
    task: `Write remember(work) that takes a function from string to number and returns a function with the same signature that computes each input only once. Prove it by counting the real computations.`,
    hint: `Keep a Map in the outer function. Compare the cached value with undefined, because a cached 0 is a valid result.`,
    solution: `function remember(work: (input: string) => number): (input: string) => number {
  const cache = new Map<string, number>();
  return (input) => {
    const known = cache.get(input);
    if (known !== undefined) return known;
    const fresh = work(input);
    cache.set(input, fresh);
    return fresh;
  };
}

let computations = 0;
const vowels = remember((word) => {
  computations += 1;
  return (word.match(/[aeiou]/g) ?? []).length;
});

console.log(vowels("lighthouse"), vowels("rhythm"), vowels("lighthouse"));
console.log("computed:", computations);`,
    expectedOutput: `4 0 4
computed: 2`
  }
];
