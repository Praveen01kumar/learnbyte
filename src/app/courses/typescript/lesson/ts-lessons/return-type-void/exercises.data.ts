import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Repeat an action`,
    task: `Write times(count, action) which calls action with 1, 2, 3 and so on up to count. It must accept callbacks with any return type and must not return anything itself. Use it to fill an array with squares through a one-line push callback, then print the array.`,
    hint: `Give the callback the return type void, so that the result of push does not get in the way.`,
    solution: `function times(count: number, action: (round: number) => void): void {
  for (let round = 1; round <= count; round += 1) {
    action(round);
  }
}

const squares: number[] = [];
times(5, (round) => squares.push(round * round));
console.log(squares.join(" "));`,
    expectedOutput: `1 4 9 16 25`
  },
  {
    title: `Fix the lost work`,
    task: `A colleague saves notes with notes.forEach(async (note) => save(note)) and then prints how many were saved. It always prints 0. Write saveAll(notes) so that the count is right and the notes are saved in order.`,
    hint: `The type of save is (note: string) => Promise<void>. Something has to await each of its promises.`,
    solution: `const store: string[] = [];

async function save(note: string): Promise<void> {
  await Promise.resolve();
  store.push(note);
}

async function saveAll(notes: string[]): Promise<void> {
  for (const note of notes) {
    await save(note);
  }
}

await saveAll(["buy rope", "call Ana", "oil hinges"]);
console.log(store.length, "saved, first:", store[0]);`,
    expectedOutput: `3 saved, first: buy rope`
  },
  {
    title: `A lock with a waiting list`,
    task: `Write a class Gate with a method opened() that returns Promise<void> and a method open() that lets all waiting callers continue. Anyone who calls opened() after the gate is open must not wait. Print the order of events with two waiting visitors and a late one.`,
    hint: `Keep an array of functions of type () => void. The resolve function of a Promise<void> fits into it.`,
    solution: `class Gate {
  private isOpen = false;
  private waiting: (() => void)[] = [];

  opened(): Promise<void> {
    if (this.isOpen) {
      return Promise.resolve();
    }
    return new Promise<void>((resolve) => {
      this.waiting.push(resolve);
    });
  }

  open(): void {
    this.isOpen = true;
    this.waiting.forEach((release) => release());
    this.waiting = [];
  }
}

const gate = new Gate();
const visit = async (name: string): Promise<void> => {
  await gate.opened();
  console.log(name, "walks in");
};

const early = [visit("Pia"), visit("Rui")];
console.log("gate opens");
gate.open();
await Promise.all(early);
await visit("Late Lou");`,
    expectedOutput: `gate opens
Pia walks in
Rui walks in
Late Lou walks in`
  }
];
