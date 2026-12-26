import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Greenhouse zone controller`,
  description: [
    `Each zone of a greenhouse has a complete configuration. Staff send adjustments that mention only what should change, and every adjustment has to name its zone. The Adjustment type combines the pieces from the lesson: the zone stays required through Pick, the nested climate section is a Partial of its own, and the date passes through untouched.`,
    `Watch where the loose types end. adjust receives an incomplete value and returns a complete one, so report never sees an optional property. Then try three edits: leave out the zone, misspell humidity, and send humidity as undefined. Two of them fail to compile, and the third is caught by compact.`
  ],
  code: `interface Climate {
  celsius: number;
  humidity: number;
}

interface ZoneConfig {
  readonly zone: string;
  climate: Climate;
  litresPerDay: number;
  checkedAt: Date;
}

type Adjustment = Pick<ZoneConfig, "zone"> &
  Partial<Omit<ZoneConfig, "zone" | "climate">> & { climate?: Partial<Climate> };

const zones = new Map<string, ZoneConfig>();

function compact<T extends object>(patch: Partial<T>): Partial<T> {
  const result: Partial<T> = {};
  for (const key in patch) {
    if (patch[key] !== undefined) result[key] = patch[key];
  }
  return result;
}

function register(zone: string, overrides: Partial<Omit<ZoneConfig, "zone">> = {}): void {
  zones.set(zone, {
    zone,
    climate: { celsius: 20, humidity: 60 },
    litresPerDay: 4,
    checkedAt: new Date("2025-05-01T06:00:00Z"),
    ...overrides,
  });
}

function adjust(change: Adjustment): ZoneConfig {
  const current = zones.get(change.zone);
  if (current === undefined) {
    throw new Error(\`No zone called \${change.zone}\`);
  }
  const next: ZoneConfig = {
    zone: current.zone,
    climate: { ...current.climate, ...compact<Climate>(change.climate ?? {}) },
    litresPerDay: change.litresPerDay ?? current.litresPerDay,
    checkedAt: change.checkedAt ?? current.checkedAt,
  };
  zones.set(next.zone, next);
  return next;
}

function report(config: ZoneConfig): string {
  const { celsius, humidity } = config.climate;
  const day = config.checkedAt.toISOString().slice(0, 10);
  return \`\${config.zone}: \${celsius}C, \${humidity}%, \${config.litresPerDay} l (\${day})\`;
}

register("herbs");
register("orchids", { climate: { celsius: 24, humidity: 70 } });

console.log(report(adjust({ zone: "orchids", climate: { humidity: 80 } })));
console.log(report(adjust({ zone: "herbs", climate: { celsius: 18, humidity: undefined } })));
console.log(report(adjust({ zone: "herbs", litresPerDay: 5, checkedAt: new Date("2025-05-02T06:00:00Z") })));

try {
  adjust({ zone: "cacti" });
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
  compilerResult: `No errors.`,
  output: `orchids: 24C, 80%, 4 l (2025-05-01)
herbs: 18C, 60%, 4 l (2025-05-01)
herbs: 18C, 60%, 5 l (2025-05-02)
No zone called cacti`
};
