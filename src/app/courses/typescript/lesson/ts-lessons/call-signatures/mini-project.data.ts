import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A feature flag client you can call`,
  description: [
    `Feature flags decide whether part of a program is active. The client in this project is a callable: flag("newCheckout") answers the usual question. Everything else hangs on it: flag.variant for flags with several values, flag.override for tests, flag.log for what was asked.`,
    `The interface uses most of the lesson. Two call signatures separate the simple question from the version with a user, for whom a percentage rollout applies. A generic signature on variant ties the result to the options you pass. The factory assembles the client with Object.assign, so the compiler checks that nothing is missing.`,
    `Remove override from the object after running it and read the error. Then try flag("newChekout") with the typo.`
  ],
  code: `interface Rule {
  enabled: boolean;
  percent?: number;
}

const rules = {
  newCheckout: { enabled: true, percent: 50 },
  darkMode: { enabled: true },
  betaSearch: { enabled: false },
} satisfies Record<string, Rule>;

type FlagName = keyof typeof rules;

interface FlagClient {
  (name: FlagName): boolean;
  (name: FlagName, userId: string): boolean;
  variant<Option extends string>(name: FlagName, userId: string, options: readonly Option[]): Option;
  override(name: FlagName, value: boolean): () => void;
  readonly log: readonly string[];
}

function bucket(text: string): number {
  let sum = 0;
  for (const char of text) {
    sum = (sum * 31 + char.charCodeAt(0)) % 100;
  }
  return sum;
}

function createFlags(table: Record<FlagName, Rule>): FlagClient {
  const overrides = new Map<FlagName, boolean>();
  const log: string[] = [];

  const check = (name: FlagName, userId?: string): boolean => {
    const { enabled, percent = 100 } = table[name];
    const reached = userId === undefined ? percent === 100 : bucket(name + userId) < percent;
    const answer = overrides.get(name) ?? (enabled && reached);
    log.push(\`\${name}\${userId ? "@" + userId : ""}=\${answer}\`);
    return answer;
  };

  return Object.assign(check, {
    log,
    variant: <Option extends string>(name: FlagName, userId: string, options: readonly Option[]) =>
      options[bucket(name + userId) % options.length],
    override: (name: FlagName, value: boolean) => {
      overrides.set(name, value);
      return () => {
        overrides.delete(name);
      };
    },
  });
}

const flag = createFlags(rules);

console.log("dark mode:", flag("darkMode"));
for (const user of ["u1", "u2", "u3", "u4"]) {
  console.log(user, flag("newCheckout", user) ? "new" : "old");
}

const colour: "green" | "blue" = flag.variant("newCheckout", "u1", ["green", "blue"]);
console.log("button:", colour);

const restore = flag.override("betaSearch", true);
console.log("search in test:", flag("betaSearch"));
restore();
console.log("search after test:", flag("betaSearch"));
console.log(flag.log.length, "questions, last:", flag.log[flag.log.length - 1]);`,
  compilerResult: `No errors.`,
  output: `dark mode: true
u1 old
u2 old
u3 new
u4 new
button: green
search in test: true
search after test: false
7 questions, last: betaSearch=false`
};
