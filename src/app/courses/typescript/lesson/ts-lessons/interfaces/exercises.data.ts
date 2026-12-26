import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Describe a podcast episode`,
    task: `Write an interface Episode with a title, a length in minutes and a list of guest names. Then write describeEpisode, which returns a single line with all three. Print it for an episode with two guests and one with none.`,
    hint: `join on an empty array returns an empty string, so treat the case without guests separately.`,
    solution: `interface Episode {
  title: string;
  minutes: number;
  guests: string[];
}

function describeEpisode(episode: Episode): string {
  const guests = episode.guests.length === 0 ? "solo" : \`with \${episode.guests.join(" and ")}\`;
  return \`\${episode.title} (\${episode.minutes} min, \${guests})\`;
}

console.log(describeEpisode({ title: "Soil", minutes: 34, guests: ["Anouk", "Femi"] }));
console.log(describeEpisode({ title: "Rain", minutes: 12, guests: [] }));`,
    expectedOutput: `Soil (34 min, with Anouk and Femi)
Rain (12 min, solo)`
  },
  {
    title: `Swap the storage`,
    task: `Define an interface NoteStore with save(id, text) and load(id), where load may find nothing. Implement it twice, as a class on top of a Map and as an object literal on top of an array of pairs. Write a function that runs the same steps against any NoteStore and print the result for both.`,
    hint: `Let load return string | undefined. Neither implementation has to look like the other inside.`,
    solution: `interface NoteStore {
  save(id: string, text: string): void;
  load(id: string): string | undefined;
}

class MapStore implements NoteStore {
  private readonly notes = new Map<string, string>();
  save(id: string, text: string): void {
    this.notes.set(id, text);
  }
  load(id: string): string | undefined {
    return this.notes.get(id);
  }
}

const pairs: [string, string][] = [];
const pairStore: NoteStore = {
  save: (id, text) => void pairs.unshift([id, text]),
  load: (id) => pairs.find(([savedId]) => savedId === id)?.[1],
};

function tryStore(store: NoteStore): string {
  store.save("n1", "water the ferns");
  store.save("n1", "water the ferns twice");
  return \`\${store.load("n1")} / \${store.load("n2") ?? "nothing"}\`;
}

console.log(tryStore(new MapStore()));
console.log(tryStore(pairStore));`,
    expectedOutput: `water the ferns twice / nothing
water the ferns twice / nothing`
  },
  {
    title: `A callable validator with a memory`,
    task: `Create an interface PinCheck that can be called with a string and returns a boolean, and that also has a failures number and a reset method. Write a factory that accepts the correct PIN and returns such an object. Show two wrong attempts, a right one, and a reset.`,
    hint: `Build the function first, then use Object.assign to attach failures and reset. The function may refer to the finished object, because it only runs later.`,
    solution: `interface PinCheck {
  (attempt: string): boolean;
  failures: number;
  reset(): void;
}

function createPinCheck(correct: string): PinCheck {
  const test = (attempt: string): boolean => {
    const ok = attempt === correct;
    if (!ok) check.failures += 1;
    return ok;
  };
  const check: PinCheck = Object.assign(test, {
    failures: 0,
    reset() {
      check.failures = 0;
    },
  });
  return check;
}

const locker = createPinCheck("4071");
console.log(locker("0000"), locker("1234"), locker("4071"));
console.log("failures:", locker.failures);
locker.reset();
console.log("after reset:", locker.failures);`,
    expectedOutput: `false false true
failures: 2
after reset: 0`
  }
];
