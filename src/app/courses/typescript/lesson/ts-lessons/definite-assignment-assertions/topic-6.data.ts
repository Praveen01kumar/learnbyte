import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Making an unavoidable promise safe`,
  level: `advanced`,
  paragraphs: [
    `Some assertions stay. Test files with a beforeEach hook, classes managed by a framework, code that is set up in phases. In these places you can reduce the damage if the promise is ever broken.`,
    `The aim is an early and clear failure. "Cannot read properties of undefined" fifty lines later costs an hour. "Turntable used before connect()" costs a minute.`,
    `A private optional field behind a throwing getter does exactly that. You check once, at one place, and all other code uses a type without undefined.`
  ],
  analogy: `A fuse does not make faulty wiring safe. It makes sure that you notice at the fuse box, and not by the smell in the attic.`,
  wrongCode: `class Turntable {
  motor!: { rpm: number };

  connect(): void {
    this.motor = { rpm: 33 };
  }
}

const deck = new Turntable();
console.log(deck.motor.rpm);`,
  compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'rpm')`,
  code: `class Turntable {
  private connectedMotor?: { rpm: number };

  connect(): void {
    this.connectedMotor = { rpm: 33 };
  }

  get motor(): { rpm: number } {
    if (this.connectedMotor === undefined) {
      throw new Error("Turntable used before connect()");
    }
    return this.connectedMotor;
  }
}

const deck = new Turntable();
try {
  console.log(deck.motor.rpm);
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}
deck.connect();
console.log(deck.motor.rpm);`,
  compilerResult: `No errors.`,
  output: `Turntable used before connect()
33`,
  note: `The getter gives callers the same comfortable type as the mark, and it costs one comparison.`,
  mistakes: [
    `Adding a comment "is always set" beside the mark but no word about who sets it. Name the method or the hook.`,
    `Reading an asserted field in a field initialiser or in the constructor, long before the framework had a chance to set it.`
  ],
  edgeCases: [
    `The rule no-non-null-assertion of typescript-eslint covers the mark behind expressions. It does not report definite assignment assertions in declarations, so search for them by other means, for example with the pattern !: in your editor.`
  ],
  subsections: [
    {
      heading: `6.1 Set-up hooks in tests`,
      level: `intermediate`,
      paragraphs: [
        `Test files are the friendliest place for this feature. The runner guarantees that the hook runs before each test, the variable is needed in several functions, and a broken promise fails at once, in front of the person who wrote it.`,
        `The runner in this example consists of a few lines, so that it runs without a package. Jasmine, Jest and node:test work on the same principle.`
      ],
      analogy: `In a cooking class the bowls are on the table when the course begins. The cook does not start each recipe with "in case there is a bowl".`,
      code: `const hooks: (() => void)[] = [];
const beforeEach = (hook: () => void): void => {
  hooks.push(hook);
};
const test = (name: string, body: () => boolean): void => {
  hooks.forEach((hook) => hook());
  console.log(body() ? "pass" : "FAIL", name);
};

let basket!: string[];

beforeEach(() => {
  basket = ["pears"];
});

test("adds an item", () => {
  basket.push("plums");
  return basket.length === 2;
});
test("starts fresh every time", () => basket.length === 1);`,
      compilerResult: `No errors.`,
      output: `pass adds an item
pass starts fresh every time`,
      note: `Strictly speaking the mark is optional in this file, because all reads happen inside functions. Many people write it anyway to show that the variable is filled by the hook.`
    },
    {
      heading: `6.2 Checking a whole phase at once`,
      level: `advanced`,
      paragraphs: [
        `If an object goes through phases, for instance configured, then started, a single check at the transition can replace many small ones. Validate all late fields in one method and return an object whose type has them as required.`,
        `After that the remaining program works with the finished type, and the half-ready one is only known to the start-up code.`
      ],
      analogy: `At the airport your documents are checked once before the gate. In the plane nobody asks for the passport again, since the people in it have all been through the check.`,
      code: `interface RadioDraft {
  frequency?: number;
  host?: string;
}

type RadioShow = Required<RadioDraft>;

function goLive(draft: RadioDraft): RadioShow {
  const { frequency, host } = draft;
  if (frequency === undefined || host === undefined) {
    throw new Error("Cannot go live: frequency and host are needed");
  }
  return { frequency, host };
}

const show = goLive({ frequency: 101.3, host: "Zeynep" });
console.log(\`\${show.host} on \${show.frequency.toFixed(1)}\`);
try {
  goLive({ host: "Zeynep" });
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
      compilerResult: `No errors.`,
      output: `Zeynep on 101.3
Cannot go live: frequency and host are needed`,
      note: `Two types for two phases may look like more work. In return neither of them needs a promise.`
    }
  ]
};
