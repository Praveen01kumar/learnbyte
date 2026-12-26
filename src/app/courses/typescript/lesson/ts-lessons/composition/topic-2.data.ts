import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Delegation: passing the work to a part`,
  level: `beginner`,
  paragraphs: [
    `Delegation is a method that hands its job to a part and returns the answer. From the outside, the whole looks as if it can do everything. Inside it is a coordinator, and most of its methods are two or three lines long.`,
    `You could skip this and let callers write studio.mixer.channels.mute(2). That works until you change the mixer. Every caller knows the path through your object, so every caller breaks. With studio.mute(2) the path is your secret.`,
    `There is a price. Each forwarded method is a line you write and maintain, and TypeScript has no keyword that generates them. For a part with twenty methods that gets dull, and dullness is a hint: maybe the caller should be given that part directly, or the whole should offer three meaningful operations and not twenty copied ones.`
  ],
  analogy: `You ask the hotel reception for a taxi. They ring the taxi company. You never learn the number, and when the hotel switches companies next year your habit does not change.`,
  wrongCode: `class Mixer {
  private readonly muted = new Set<number>();
  mute(channel: number): void {
    this.muted.add(channel);
  }
}

class RadioStudio {
  private readonly mixer = new Mixer();
}

const studio = new RadioStudio();
studio.mixer.mute(2);`,
  compilerError: `index.ts(13,8): error TS2341: Property 'mixer' is private and only accessible within class 'RadioStudio'.`,
  code: `class Mixer {
  private readonly muted = new Set<number>();
  mute(channel: number): void {
    this.muted.add(channel);
  }
  mutedChannels(): number[] {
    return [...this.muted];
  }
}

class OnAirLamp {
  private lit = false;
  set(on: boolean): string {
    this.lit = on;
    return this.lit ? "lamp on" : "lamp off";
  }
}

class RadioStudio {
  private readonly mixer = new Mixer();
  private readonly lamp = new OnAirLamp();

  startInterview(guestChannel: number): string {
    this.mixer.mute(guestChannel + 1);
    return \`\${this.lamp.set(true)}, muted \${this.mixer.mutedChannels().join(",")}\`;
  }
}

console.log(new RadioStudio().startInterview(3));`,
  compilerResult: `No errors.`,
  output: `lamp on, muted 4`,
  note: `startInterview is better than two forwarded methods. It names what the caller wants and hides that two parts take part in it.`,
  mistakes: [
    `Forwarding every method of a part one by one. You have rebuilt the part's interface and gained nothing but typing.`,
    `Returning the part from a getter to save effort. The caller can now change the internals without the whole noticing.`
  ],
  edgeCases: [
    `A forwarded call is one extra function call. Engines inline short ones, so do not avoid delegation for speed.`
  ],
  subsections: [
    {
      heading: `2.1 Handing out a read-only view`,
      level: `beginner`,
      paragraphs: [
        `Sometimes callers do need to look at the contents of a part. Give them a type without the mutating methods. For arrays that is readonly string[], for maps ReadonlyMap, for your own class a smaller interface.`,
        `Keep in mind what this does and what it does not. The compiler refuses the changing calls. The object behind the type is still the live one, so later changes by the owner are visible, and a cast gets around the type.`
      ],
      analogy: `The museum shows you the coin through glass. You can study every scratch on it. You cannot spend it.`,
      wrongCode: `class GuestBook {
  private readonly entries: string[] = [];
  sign(name: string): void {
    this.entries.push(name);
  }
  all(): readonly string[] {
    return this.entries;
  }
}

const book = new GuestBook();
book.all().push("Nobody");`,
      compilerError: `index.ts(12,12): error TS2339: Property 'push' does not exist on type 'readonly string[]'.`,
      code: `class GuestBook {
  private readonly entries: string[] = [];
  sign(name: string): void {
    this.entries.push(name);
  }
  all(): readonly string[] {
    return this.entries;
  }
  snapshot(): string[] {
    return [...this.entries];
  }
}

const book = new GuestBook();
book.sign("Amina");
const live = book.all();
const copy = book.snapshot();
book.sign("Joost");
console.log(live.length, copy.length);`,
      compilerResult: `No errors.`,
      output: `2 1`,
      note: `Return a copy when the caller keeps the result for later. Return the readonly view when they look at it once.`
    },
    {
      heading: `2.2 Borrowing method types from the part`,
      level: `intermediate`,
      paragraphs: [
        `When you do forward a method, repeating its parameter list by hand creates two places to maintain. An indexed access type copies the signature from the part. Change the part, and the forwarded method follows or fails to compile.`,
        `The same idea works for a group of methods. Pick selects the ones the whole wants to offer, and implements checks that you have written them all. Types only, though: Pick does not create a single method at runtime.`
      ],
      analogy: `The branch office does not retype the head office's price list. It pins up a copy with three products circled.`,
      wrongCode: `class SearchIndex {
  find(term: string, limit: number): string[] {
    return [\`\${term}:\${limit}\`];
  }
  rebuild(): void {}
}

class HelpCentre implements Pick<SearchIndex, "find"> {
  private readonly index = new SearchIndex();
  search(term: string): string[] {
    return this.index.find(term, 3);
  }
}`,
      compilerError: `index.ts(8,7): error TS2420: Class 'HelpCentre' incorrectly implements interface 'Pick<SearchIndex, "find">'.
  Property 'find' is missing in type 'HelpCentre' but required in type 'Pick<SearchIndex, "find">'.`,
      code: `class SearchIndex {
  private readonly pages = ["refund rules", "refund form", "opening hours"];
  find(term: string, limit: number): string[] {
    return this.pages.filter((page) => page.includes(term)).slice(0, limit);
  }
  rebuild(): void {
    this.pages.sort();
  }
}

class HelpCentre implements Pick<SearchIndex, "find"> {
  private readonly index = new SearchIndex();
  readonly find: SearchIndex["find"] = (term, limit) => {
    return this.index.find(term.trim().toLowerCase(), limit);
  };
}

const help = new HelpCentre();
console.log(help.find("  Refund ", 5));`,
      compilerResult: `No errors.`,
      output: `[ 'refund rules', 'refund form' ]`,
      note: `The arrow function gets the types of term and limit from SearchIndex["find"]. Nothing is written twice.`
    }
  ]
};
