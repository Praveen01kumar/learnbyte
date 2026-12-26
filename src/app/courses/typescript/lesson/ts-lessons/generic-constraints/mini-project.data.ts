import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A typed settings form for a museum kiosk`,
  description: [
    `Kiosks in the museum have settings for language, volume and opening hours. A form edits one field at a time, validates it and keeps a history. All the work is done by one class that knows nothing about museums. Its constraints make sure that field names exist, values fit their fields, and validators receive the right type.`,
    `Read the type of the validators first. It is a mapped type over the settings, and every function in it gets the type of its own field. The set method then ties key and value together with a second parameter.`,
    `As a next step add a method reset(key) that restores the initial value of a field. The signature should take you one line, since the constraint already exists.`
  ],
  code: `type Validators<Values extends object> = {
  [Key in keyof Values]?: (value: Values[Key]) => string | undefined;
};

interface Change<Values extends object, Key extends keyof Values = keyof Values> {
  key: Key;
  from: Values[Key];
  to: Values[Key];
}

class SettingsForm<Values extends object> {
  private values: Values;
  private readonly history: Change<Values>[] = [];

  constructor(initial: Values, private readonly validators: Validators<Values> = {}) {
    this.values = { ...initial };
  }

  get<Key extends keyof Values>(key: Key): Values[Key] {
    return this.values[key];
  }

  set<Key extends keyof Values>(key: Key, value: Values[Key]): string | undefined {
    const problem = this.validators[key]?.(value);
    if (problem !== undefined) return problem;
    this.history.push({ key, from: this.values[key], to: value });
    this.values = { ...this.values, [key]: value };
    return undefined;
  }

  undo(): boolean {
    const last = this.history.pop();
    if (last === undefined) return false;
    this.values = { ...this.values, [last.key]: last.from };
    return true;
  }

  changedKeys(): (keyof Values)[] {
    return [...new Set(this.history.map((change) => change.key))];
  }
}

interface KioskSettings {
  language: "en" | "nl" | "de";
  volume: number;
  opensAt: string;
}

const kiosk = new SettingsForm<KioskSettings>(
  { language: "nl", volume: 40, opensAt: "10:00" },
  {
    volume: (percent) => (percent < 0 || percent > 100 ? \`volume \${percent} is out of range\` : undefined),
    opensAt: (time) => (/^\\d\\d:\\d\\d$/.test(time) ? undefined : \`"\${time}" is not a time\`),
  },
);

console.log(kiosk.set("volume", 130) ?? "saved");
console.log(kiosk.set("volume", 65) ?? "saved");
console.log(kiosk.set("opensAt", "nine") ?? "saved");
console.log(kiosk.set("language", "de") ?? "saved");
console.log(kiosk.changedKeys().join(", "), "|", kiosk.get("language"), kiosk.get("volume") / 100);

kiosk.undo();
console.log(kiosk.get("language").toUpperCase(), kiosk.changedKeys().length);`,
  compilerResult: `No errors.`,
  output: `volume 130 is out of range
saved
"nine" is not a time
saved
volume, language | de 0.65
NL 1`
};
