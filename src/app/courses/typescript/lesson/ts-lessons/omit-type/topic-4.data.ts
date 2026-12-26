import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. How Omit is built, and why typos pass`,
  level: `intermediate`,
  paragraphs: [
    `The definition in lib.es5.d.ts combines two other utilities: Pick<T, Exclude<keyof T, K>>. First take all keys of T, remove those in K, then pick what is left. Reading it once explains everything Omit does and does not do.`,
    `Look at the constraint on K. It is keyof any, meaning any string, number or symbol, and not keyof T. So the compiler accepts keys that do not exist in T. Exclude then has nothing to remove, and you get the complete type back.`,
    `That was a decision, not an accident. There are generic situations in which the key is not known to be part of T, and a strict constraint would make those impossible. The price is that a typo is silent.`
  ],
  analogy: `You tell the caterer "no celery, please" and they nod. If there never was any celery, nobody mentions it. If you mumbled and meant "salary", nobody notices either.`,
  wrongCode: `interface Patient {
  name: string;
  insuranceNo: string;
}

type Shared = Omit<Patient, "insuranceNr">;

const shared: Shared = { name: "J. Okafor" };`,
  compilerError: `index.ts(8,7): error TS2741: Property 'insuranceNo' is missing in type '{ name: string; }' but required in type 'Shared'.`,
  code: `interface Patient {
  name: string;
  insuranceNo: string;
}

type HandMade = Pick<Patient, Exclude<keyof Patient, "insuranceNo">>;
type BuiltIn = Omit<Patient, "insuranceNo">;

const first: BuiltIn = { name: "J. Okafor" };
const second: HandMade = first;
console.log(second, Object.keys(second).length);`,
  compilerResult: `No errors.`,
  output: `{ name: 'J. Okafor' } 1`,
  note: `In the wrong version the error is about a missing property, not about the misspelled key. When an Omit seems to have no effect, check the spelling before anything else.`,
  mistakes: [
    `Renaming a property in the base type and forgetting the string inside Omit. The compiler will not remind you, and the property you meant to hide is back.`,
    `Assuming that Omit is strict because Pick is.`
  ],
  edgeCases: [
    `keyof lists only public members of a class. Omit on a class type therefore also drops private and protected members, and the result is a plain object type.`
  ],
  subsections: [
    {
      heading: `4.1 A strict variant`,
      level: `intermediate`,
      paragraphs: [
        `Changing one constraint gives you an Omit that rejects unknown keys. Most teams have such an alias somewhere, usually named StrictOmit. The lesson on creating types from utility types develops it further, but it is short enough to show here.`
      ],
      analogy: `The second caterer asks back: "There is no celery on this menu. Did you mean celeriac?" A tiny bit more friction, and one fewer surprise.`,
      wrongCode: `type StrictOmit<T, K extends keyof T> = Omit<T, K>;

interface Parcel {
  weight: number;
  customsCode: string;
}

type Domestic = StrictOmit<Parcel, "customCode">;`,
      compilerError: `index.ts(8,36): error TS2344: Type '"customCode"' does not satisfy the constraint 'keyof Parcel'.`,
      code: `type StrictOmit<T, K extends keyof T> = Omit<T, K>;

interface Parcel {
  weight: number;
  customsCode: string;
}

type Domestic = StrictOmit<Parcel, "customsCode">;

function postage(parcel: Domestic): string {
  return parcel.weight > 2 ? "6.99" : "4.50";
}

console.log(postage({ weight: 1.2 }), postage({ weight: 5 }));`,
      compilerResult: `No errors.`,
      output: `4.50 6.99`,
      note: `Use the strict one for concrete types and the built-in one inside generic helpers. That split avoids most friction.`
    },
    {
      heading: `4.2 Types with an index signature lose their named keys`,
      level: `advanced`,
      paragraphs: [
        `Here is a surprise in the other direction, where Omit removes too much. Take a type that has some named properties and an index signature for all others. keyof of that type is string | number, because every string is a valid key. The named ones are swallowed by it.`,
        `Exclude<string | number, "timeout"> takes nothing away, and Pick over string | number rebuilds only the index signature. All named properties are gone, including those you wanted to keep.`,
        `A mapped type with an as clause does better, since it visits each property and the index signature separately.`
      ],
      analogy: `A guest list says "Ana, Ben, and anybody else who turns up". Ask someone to copy it without Ben and you may get back just "anybody who turns up".`,
      wrongCode: `interface Settings {
  [option: string]: string | number;
  host: string;
  timeout: number;
}

const settings: Omit<Settings, "timeout"> = { host: "db1" };
const upper: string = settings.host;`,
      compilerError: `index.ts(8,7): error TS2322: Type 'string | number' is not assignable to type 'string'.
  Type 'number' is not assignable to type 'string'.`,
      code: `interface Settings {
  [option: string]: string | number;
  host: string;
  timeout: number;
}

type OmitNamed<T, K extends PropertyKey> = {
  [P in keyof T as P extends K ? never : P]: T[P];
};

const settings: OmitNamed<Settings, "timeout"> = { host: "db1", retries: 3 };
const host: string = settings.host;
console.log(host.toUpperCase(), settings.retries);`,
      compilerResult: `No errors.`,
      output: `DB1 3`,
      note: `The as clause in mapped types needs TypeScript 4.1. If you control the type, moving the open part into its own property, such as extra: Record<string, string>, avoids the whole issue.`
    }
  ]
};
