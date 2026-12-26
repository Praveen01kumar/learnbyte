import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Select keys by what they hold`,
  level: `advanced`,
  paragraphs: [
    `Often "any key" is too generous. A function that toggles something should accept only boolean properties, one that adds up only numeric ones. For that you compute a subset of keyof T.`,
    `The pattern maps each key either to itself or to never and then reads all values with [keyof T]. The nevers vanish from the union, and the names of the matching properties are left. The -? in the mapped type matters: optional properties would otherwise bring undefined into the result.`,
    `Give the helper a name such as KeysMatching and use it in signatures. For concrete types this works very well. In a generic body the compiler does not understand that T[KeysMatching<T, boolean>] is a boolean, and you need an assertion or another formulation.`
  ],
  analogy: `In the fuse box, only the switches flip. The labels, the meter and the seal are in the same box, and you would not try to switch them on.`,
  wrongCode: `type KeysMatching<T, Wanted> = {
  [K in keyof T]-?: T[K] extends Wanted ? K : never;
}[keyof T];

interface Lamp {
  room: string;
  on: boolean;
  dimmed: boolean;
}

const switches: KeysMatching<Lamp, boolean>[] = ["on", "room"];`,
  compilerError: `index.ts(11,56): error TS2322: Type '"room"' is not assignable to type 'KeysMatching<Lamp, boolean>'.`,
  code: `type KeysMatching<T, Wanted> = {
  [K in keyof T]-?: T[K] extends Wanted ? K : never;
}[keyof T];

interface Lamp {
  room: string;
  on: boolean;
  dimmed: boolean;
}

function toggle(lamp: Lamp, property: KeysMatching<Lamp, boolean>): Lamp {
  return { ...lamp, [property]: !lamp[property] };
}

const hall: Lamp = { room: "Hall", on: false, dimmed: false };
console.log(toggle(hall, "on"));
console.log(toggle(toggle(hall, "dimmed"), "dimmed").dimmed);`,
  compilerResult: `No errors.`,
  output: `{ room: 'Hall', on: true, dimmed: false }
false`,
  note: `For a single concrete interface the plain union "on" | "dimmed" is also fine. The helper pays off when the interface keeps growing.`,
  mistakes: [
    `Forgetting that T[K] extends Wanted tests one direction only. A property of type string | number does not match string.`,
    `Leaving out -? and finding undefined in the list of keys.`
  ],
  edgeCases: [
    `A property of type any or never matches every Wanted, so an untyped field slips into the selection.`
  ],
  subsections: [
    {
      heading: `5.1 Take names out of the union`,
      level: `intermediate`,
      paragraphs: [
        `A keyof union can be reduced with Exclude. That is good for "every field except the id", such as in an edit form or for sorting by all columns but one.`,
        `Exclude does not check whether the name you remove exists. After a rename it silently removes nothing. If that worries you, write a stricter variant with a constraint, as in the example.`
      ],
      analogy: `"Everyone except Tom may come in" lets Tom in as soon as he introduces himself as Thomas.`,
      wrongCode: `interface Boat {
  id: string;
  name: string;
  berths: number;
}

type KeysExcept<T, Unwanted extends keyof T> = Exclude<keyof T, Unwanted>;

type Editable = KeysExcept<Boat, "ID">;`,
      compilerError: `index.ts(9,34): error TS2344: Type '"ID"' does not satisfy the constraint 'keyof Boat'.`,
      code: `interface Boat {
  id: string;
  name: string;
  berths: number;
}

type KeysExcept<T, Unwanted extends keyof T> = Exclude<keyof T, Unwanted>;
type Editable = KeysExcept<Boat, "id">;

const hints: Record<Editable, string> = {
  name: "as painted on the hull",
  berths: "sleeping places",
};
console.log(Object.keys(hints).length);
console.log(\`Berths: \${hints.berths}\`);`,
      compilerResult: `No errors.`,
      output: `2
Berths: sleeping places`,
      note: `With plain Exclude<keyof Boat, "ID"> there would be no error, and id would turn up as an editable field.`
    },
    {
      heading: `5.2 Keys that build new names`,
      level: `advanced`,
      paragraphs: [
        `keyof unions can be used in template literal types. Each name is processed, so keyof Sensor with the prefix "min" and a capitalised name yields a union of new names. This way a filter object can offer minTemperature and minHumidity without anybody listing them.`,
        `Combine it with the previous idea and only the numeric properties get a minimum. The operators remain small, and the name of each alias says what it does.`
      ],
      analogy: `For each jar on the shelf there is a lid. Whoever knows the jars knows the lids.`,
      wrongCode: `interface Sensor {
  room: string;
  temperature: number;
  humidity: number;
}

type NumberKeys = Exclude<keyof Sensor, "room">;
type MinimumName = \`min\${Capitalize<NumberKeys>}\`;

const filter: Partial<Record<MinimumName, number>> = { minTemperatur: 18 };`,
      compilerError: `index.ts(10,56): error TS2322: Type '{ minTemperatur: number; }' is not assignable to type 'Partial<Record<"minTemperature" | "minHumidity", number>>'.
  Object literal may only specify known properties, but 'minTemperatur' does not exist in type 'Partial<Record<"minTemperature" | "minHumidity", number>>'. Did you mean to write 'minTemperature'?`,
      code: `interface Sensor {
  room: string;
  temperature: number;
  humidity: number;
}

type NumberKeys = Exclude<keyof Sensor, "room">;
type MinimumName = \`min\${Capitalize<NumberKeys>}\`;
type Minimums = Partial<Record<MinimumName, number>>;

function matches(sensor: Sensor, limits: Minimums): boolean {
  return (
    sensor.temperature >= (limits.minTemperature ?? -Infinity) &&
    sensor.humidity >= (limits.minHumidity ?? -Infinity)
  );
}

const cellar: Sensor = { room: "Cellar", temperature: 11, humidity: 78 };
console.log(matches(cellar, { minHumidity: 60 }), matches(cellar, { minTemperature: 18 }));`,
      compilerResult: `No errors.`,
      output: `true false`,
      note: `Capitalize wants strings. NumberKeys consists only of string literals here, in a generic helper you would add & string.`
    }
  ]
};
