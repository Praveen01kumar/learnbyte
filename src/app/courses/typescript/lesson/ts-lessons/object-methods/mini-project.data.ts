import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Settings audit for a greenhouse controller`,
  description: [
    `A greenhouse controller has default settings, overrides from a file, and people who change values at the panel. The program builds the effective configuration, refuses unknown keys, locks the result and prints what differs from the defaults.`,
    `Pay attention to where the types help and where runtime checks take over. The overrides arrive as a record with string keys, so only hasOwn and a comparison of typeof can say whether a key and its value are acceptable. After that, the settings are typed and frozen. Extend it by an undo function that returns the settings before the last change.`
  ],
  code: `type Settings = {
  minCelsius: number;
  maxCelsius: number;
  lamps: boolean;
  crop: string;
};
type SettingValue = Settings[keyof Settings];
type Difference = { key: string; from: SettingValue; to: SettingValue };

const defaults: Readonly<Settings> = Object.freeze({
  minCelsius: 12,
  maxCelsius: 28,
  lamps: false,
  crop: "tomato",
});

function isSettingKey(key: string): key is keyof Settings {
  return Object.hasOwn(defaults, key);
}

function screen(overrides: Record<string, SettingValue>): {
  accepted: Partial<Settings>;
  rejected: string[];
} {
  const rejected: string[] = [];
  const good = Object.entries(overrides).filter(([key, value]) => {
    if (!isSettingKey(key)) {
      rejected.push(\`\${key}: unknown\`);
      return false;
    }
    if (typeof value !== typeof defaults[key]) {
      rejected.push(\`\${key}: expected \${typeof defaults[key]}\`);
      return false;
    }
    return true;
  });
  return { accepted: Object.fromEntries(good), rejected };
}

function differences(before: Settings, after: Settings): Difference[] {
  return Object.keys(before)
    .filter(isSettingKey)
    .filter((key) => !Object.is(before[key], after[key]))
    .map((key) => ({ key, from: before[key], to: after[key] }));
}

const fromFile: Record<string, SettingValue> = {
  maxCelsius: 31,
  lamps: "yes",
  crop: "pepper",
  constructor: 1,
  humidity: 60,
};

const { accepted, rejected } = screen(fromFile);
const active: Readonly<Settings> = Object.freeze({ ...defaults, ...accepted });

console.log("rejected:", rejected.join("; "));
for (const { key, from, to } of differences(defaults, active)) {
  console.log(\`\${key.padEnd(11)} \${from} -> \${to}\`);
}

const night: Settings = { ...active, lamps: true };
console.log("night:", differences(active, night).map(({ key }) => key));
console.log(Object.isFrozen(active), Object.isFrozen(night), defaults.crop);`,
  compilerResult: `No errors.`,
  output: `rejected: lamps: expected boolean; constructor: unknown; humidity: unknown
maxCelsius  28 -> 31
crop        tomato -> pepper
night: [ 'lamps' ]
true false tomato`
};
