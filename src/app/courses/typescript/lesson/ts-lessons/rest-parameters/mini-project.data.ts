import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Message bus for a stage crew`,
  description: [
    `Lights, sound and curtain are controlled by cues. A cue has a name and its own argument list, all noted in a single interface. The bus checks each call against this table, records what happened, can repeat the record, and accepts any number of listeners at once.`,
    `Find the places with three dots and decide each time whether it is rest or spread. Then add a cue for fog with a duration in seconds and see that the compiler demands nothing except the entry in the listener table.`
  ],
  code: `interface Cues {
  lights: [scene: string, percent: number];
  sound: [file: string, volume?: number];
  curtain: [];
}

type CueName = keyof Cues;
type Handler<Name extends CueName> = (...args: Cues[Name]) => void;
type HandlerTable = { [Name in CueName]: Handler<Name>[] };

class StageBus {
  private readonly handlers: HandlerTable = { lights: [], sound: [], curtain: [] };
  private readonly replays: Array<() => void> = [];
  private readonly log: string[] = [];

  on<Name extends CueName>(name: Name, ...handlers: Handler<Name>[]): this {
    this.handlers[name].push(...handlers);
    return this;
  }

  cue<Name extends CueName>(name: Name, ...args: Cues[Name]): void {
    this.fire(name, ...args);
    this.replays.push(() => this.fire(name, ...args));
  }

  rehearseAgain(): number {
    this.replays.forEach((replay) => replay());
    return this.log.length;
  }

  history(...only: CueName[]): string[] {
    return only.length === 0
      ? [...this.log]
      : this.log.filter((line) => only.some((name) => line.startsWith(name)));
  }

  private fire<Name extends CueName>(name: Name, ...args: Cues[Name]): void {
    this.log.push([name, ...args].join(" "));
    for (const handler of this.handlers[name]) {
      handler(...args);
    }
  }
}

function brightest(first: number, ...others: number[]): number {
  return Math.max(first, ...others);
}

const levels: number[] = [];
const bus = new StageBus()
  .on(
    "lights",
    (scene, percent) => console.log(\`lights: \${scene} at \${percent}%\`),
    (_scene, percent) => levels.push(percent),
  )
  .on("sound", (file, volume = 5) => console.log(\`sound: \${file}, volume \${volume}\`))
  .on("curtain", () => console.log("curtain moves"));

bus.cue("curtain");
bus.cue("lights", "dawn", 35);
bus.cue("sound", "gulls.wav");
bus.cue("lights", "noon", 90);

console.log("history:", bus.history("lights", "curtain").join("; "));
console.log("all cues:", bus.history().length);
console.log("brightest:", brightest(0, ...levels));
console.log("log after rehearsal:", bus.rehearseAgain());`,
  compilerResult: `No errors.`,
  output: `curtain moves
lights: dawn at 35%
sound: gulls.wav, volume 5
lights: noon at 90%
history: curtain; lights dawn 35; lights noon 90
all cues: 4
brightest: 90
curtain moves
lights: dawn at 35%
sound: gulls.wav, volume 5
lights: noon at 90%
log after rehearsal: 8`
};
