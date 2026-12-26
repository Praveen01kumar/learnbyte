import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A tiny command bus with bound handlers`,
  description: [
    `A smart-home hub receives text commands such as "dim 40" and calls the function registered for them. Each handler works on a room. In JavaScript people would hope that this is right when the handler runs. In this project the handler type says that this is a Room, the hub supplies it with call, and everything else follows from that declaration.`,
    `Three ideas from the lesson appear side by side. Handler declares its this. The reply callback is declared with this: void, so nobody can hand in a method that declares a need for its object. And Room uses the return type this for chained setup, which keeps the additional methods of Studio available.`,
    `Replace this.brightness by this.bright in a handler after running it. Then pass log.write directly as the reply function and read the message.`
  ],
  code: `class Room {
  brightness = 0;
  readonly scenes = new Map<string, number>();

  constructor(readonly name: string) {}

  scene(title: string, brightness: number): this {
    this.scenes.set(title, brightness);
    return this;
  }
}

class Studio extends Room {
  recording = false;

  onAir(): this {
    this.recording = true;
    return this;
  }
}

type Handler = (this: Room, argument: string) => string;
type Reply = (this: void, message: string) => void;

const handlers: Record<string, Handler> = {
  dim(argument) {
    const level = Number(argument);
    if (!Number.isInteger(level) || level < 0 || level > 100) {
      return \`"\${argument}" is not a level from 0 to 100\`;
    }
    this.brightness = level;
    return \`\${this.name} is at \${this.brightness}%\`;
  },
  scene(argument) {
    const level = this.scenes.get(argument);
    if (level === undefined) {
      return \`\${this.name} knows \${[...this.scenes.keys()].join(", ") || "no scenes"}\`;
    }
    this.brightness = level;
    return \`\${this.name} switched to \${argument} (\${level}%)\`;
  },
};

class Hub {
  constructor(private readonly room: Room, private readonly reply: Reply) {}

  run(line: string): void {
    const [command = "", argument = ""] = line.split(" ");
    const handler = Object.hasOwn(handlers, command) ? handlers[command] : undefined;
    const { reply } = this;
    reply(handler ? handler.call(this.room, argument) : \`unknown command "\${command}"\`);
  }
}

class Log {
  private count = 0;
  write(this: Log, message: string): void {
    this.count += 1;
    console.log(\`\${this.count}. \${message}\`);
  }
}

const log = new Log();
const studio = new Studio("Studio").scene("interview", 70).onAir().scene("night", 5);
const hub = new Hub(studio, (message) => log.write(message));

for (const line of ["dim 40", "scene night", "scene party", "dim full", "open door"]) {
  hub.run(line);
}
console.log(studio.brightness, studio.recording);`,
  compilerResult: `No errors.`,
  output: `1. Studio is at 40%
2. Studio switched to night (5%)
3. Studio knows interview, night
4. "full" is not a level from 0 to 100
5. unknown command "open"
5 true`
};
