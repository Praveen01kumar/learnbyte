import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. What the composed version costs`,
  level: `advanced`,
  paragraphs: [
    `Refactoring advice rarely mentions the bill. There is one. You get more objects, more names, and an assembly somewhere that connects them. To answer "what happens when I call total?" you no longer read one file from top to bottom. You first find out which parts were passed in.`,
    `Go-to-definition lands on an interface, and you need "find implementations" to continue. Stack traces show wrappers called rate, rate and rate. Newcomers feel lost in a code base where everything is a small part and nothing seems to do the work.`,
    `The question is therefore not which style is nobler. It is whether the freedom you gain gets used. A hierarchy with two subclasses that has not changed in three years does not owe anybody a refactoring.`
  ],
  analogy: `A modular kitchen lets you move each cupboard. If you never move one, you have paid for a lot of screws.`,
  code: `class PlainGreeting {
  constructor(private readonly name: string) {}
  text(): string {
    return \`Welcome back, \${this.name}\`;
  }
}

interface Salutation {
  open(): string;
}
interface NameFormat {
  format(name: string): string;
}
class ConfigurableGreeting {
  constructor(
    private readonly salutation: Salutation,
    private readonly format: NameFormat,
    private readonly name: string,
  ) {}
  text(): string {
    return \`\${this.salutation.open()}, \${this.format.format(this.name)}\`;
  }
}

const flexible = new ConfigurableGreeting(
  { open: () => "Welcome back" },
  { format: (name) => name },
  "Hana",
);
console.log(new PlainGreeting("Hana").text());
console.log(new PlainGreeting("Hana").text() === flexible.text());`,
  compilerResult: `No errors.`,
  output: `Welcome back, Hana
true`,
  note: `Same output, triple the code. The second version is only better if a second salutation or name format exists.`,
  mistakes: [
    `Introducing an interface for each class in advance. TypeScript lets you extract one later without touching the implementing class.`,
    `Hiding the assembly in many places. When five files each build their own stack of wrappers, no one can say what runs in production.`
  ],
  edgeCases: [
    `Memory grows with the number of objects per item. Share stateless parts between all wholes instead of creating them for each.`
  ],
  subsections: [
    {
      heading: `5.1 The lost self-call`,
      level: `advanced`,
      paragraphs: [
        `One behaviour does not survive the move. In a hierarchy, when the parent calls this.priceOf(), it reaches the override in the subclass. With a wrapper, the inner object's this is the inner object. Its internal calls never pass through the wrapper.`,
        `Sometimes that is an improvement, since surprises through self-calls are a main weakness of inheritance. But if you relied on it, the refactored program compiles and does something else. Look for calls on this in the parent before you convert.`
      ],
      analogy: `You hire an assistant to screen your phone calls. Calls you make yourself from your own desk do not go through the assistant.`,
      wrongCode: `class Quote {
  hourly(): number {
    return 60;
  }
  forHours(hours: number): number {
    return hours * this.hourly();
  }
}

class WeekendQuote {
  constructor(private readonly inner: Quote) {}
  hourly(): number {
    return this.inner.hourly() * 2;
  }
  forHours(hours: number): number {
    return this.inner.forHours(hours);
  }
}

const weekend = new WeekendQuote(new Quote());
console.log(\`hourly \${weekend.hourly()}, two hours \${weekend.forHours(2)}\`);`,
      compilerError: `No compiler error. At runtime:
hourly 120, two hours 120`,
      code: `type HourlyRate = () => number;

const weekdayRate: HourlyRate = () => 60;
const doubled = (rate: HourlyRate): HourlyRate => () => rate() * 2;

class Quote {
  constructor(private readonly hourlyRate: HourlyRate) {}
  hourly(): number {
    return this.hourlyRate();
  }
  forHours(hours: number): number {
    return hours * this.hourly();
  }
}

const weekend = new Quote(doubled(weekdayRate));
console.log(\`hourly \${weekend.hourly()}, two hours \${weekend.forHours(2)}\`);`,
      compilerResult: `No errors.`,
      output: `hourly 120, two hours 240`,
      note: `The rule: wrap when the change is around the whole call, pass a strategy when the change is inside it. The rate is used inside forHours, so it belongs in a strategy.`
    },
    {
      heading: `5.2 Forwarding code and how much is acceptable`,
      level: `intermediate`,
      paragraphs: [
        `Every forwarded method is a line that can be forgotten or go stale. implements catches the forgotten ones as soon as the interface grows. It cannot catch a method that forwards to the wrong place.`,
        `Count the lines. Two or three forwarded methods are nothing. Fifteen mean that the interface is too wide for its users. Split it so that each wrapper deals with the part it changes, and hand the rest to callers directly.`
      ],
      analogy: `An interpreter who translates every "hm" and "aha" earns the same as one who translates what matters. The second meeting is shorter.`,
      wrongCode: `interface Playback {
  play(track: string): string;
  stop(): string;
}

class ParentalPlayback implements Playback {
  constructor(private readonly inner: Playback) {}
  play(track: string): string {
    return track.includes("explicit") ? "blocked" : this.inner.play(track);
  }
}`,
      compilerError: `index.ts(6,7): error TS2420: Class 'ParentalPlayback' incorrectly implements interface 'Playback'.
  Property 'stop' is missing in type 'ParentalPlayback' but required in type 'Playback'.`,
      code: `interface TrackStarter {
  play(track: string): string;
}
interface VolumeControl {
  setVolume(level: number): string;
}

class Speaker implements TrackStarter, VolumeControl {
  play(track: string): string {
    return \`playing \${track}\`;
  }
  setVolume(level: number): string {
    return \`volume \${level}\`;
  }
}

class ParentalFilter implements TrackStarter {
  constructor(private readonly inner: TrackStarter) {}
  play(track: string): string {
    return track.includes("explicit") ? "blocked" : this.inner.play(track);
  }
}

const speaker = new Speaker();
const childRemote = { starter: new ParentalFilter(speaker), volume: speaker };
console.log(childRemote.starter.play("Lullaby"));
console.log(childRemote.starter.play("Rant (explicit)"));
console.log(childRemote.volume.setVolume(4));`,
      compilerResult: `No errors.`,
      output: `playing Lullaby
blocked
volume 4`,
      note: `The filter implements one method, because that is the only one it has an opinion on.`
    }
  ]
};
