import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Settings panel with tracked fields`,
  description: [
    `A desktop app has a settings panel. Values have to stay in range, changes have to be listed for an undo button, and one field must never be printed. Everything here uses the standard system with one decorator per job.`,
    `inRange covers the initial value through init and later writes through set. tracked stands above it, so it sees the value the user asked for and then reads back what was really stored. Look at the zoom entry in the history: the user asked for 900 and the history shows the limited value. masked is a marker and works on a plain field.`
  ],
  code: `interface Change {
  field: string;
  from: number;
  to: number;
}

const history: Change[] = [];
const maskedNames = new Set<string>();

type NumberTarget<This> = ClassAccessorDecoratorTarget<This, number>;
type NumberContext<This> = ClassAccessorDecoratorContext<This, number>;
type NumberResult<This> = ClassAccessorDecoratorResult<This, number>;

function inRange(low: number, high: number) {
  const fit = (value: number): number => Math.min(high, Math.max(low, value));
  return <This>(target: NumberTarget<This>, _context: NumberContext<This>): NumberResult<This> => ({
    init: fit,
    set(value) {
      target.set.call(this, fit(value));
    },
  });
}

function tracked<This>(target: NumberTarget<This>, context: NumberContext<This>): NumberResult<This> {
  return {
    set(value) {
      const from = target.get.call(this);
      target.set.call(this, value);
      const to = target.get.call(this);
      if (from !== to) {
        history.push({ field: String(context.name), from, to });
      }
    },
  };
}

function masked(_value: undefined, context: ClassFieldDecoratorContext): void {
  maskedNames.add(String(context.name));
}

class Settings {
  @tracked @inRange(50, 400) accessor zoom = 100;
  @tracked @inRange(8, 32) accessor fontSize = 4;
  @masked syncPhrase = "paper lantern";
  language = "en";

  print(): string {
    const plain = Object.entries(this).map(([key, value]) => \`\${key}=\${maskedNames.has(key) ? "***" : value}\`);
    return [\`zoom=\${this.zoom}\`, \`fontSize=\${this.fontSize}\`, ...plain].join(" ");
  }

  undo(): void {
    const last = history.pop();
    if (last?.field === "zoom") {
      this.zoom = last.from;
    } else if (last?.field === "fontSize") {
      this.fontSize = last.from;
    }
    history.pop();
  }
}

const settings = new Settings();
console.log(settings.print());
settings.zoom = 900;
settings.fontSize = 14;
settings.fontSize = 14;
console.log(history.map((change) => \`\${change.field}: \${change.from} -> \${change.to}\`).join(", "));
settings.undo();
console.log(settings.print(), "| changes left:", history.length);`,
  compilerResult: `No errors.`,
  output: `zoom=100 fontSize=8 syncPhrase=*** language=en
zoom: 100 -> 400, fontSize: 8 -> 14
zoom=400 fontSize=8 syncPhrase=*** language=en | changes left: 1`
};
