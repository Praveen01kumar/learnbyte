import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. What happens when properties overlap`,
  level: `intermediate`,
  paragraphs: [
    `If both parts have a property of the same name, its type is the intersection of the two types. Nothing is overridden. This single rule explains all cases, the pleasant and the unpleasant ones.`,
    `Identical types give the same type, and nobody notices. A wide and a narrow type give the narrow one: string & "studio" is "studio". Two object types are merged further inside. Two types without a common value give never, and then no value can be created.`,
    `Compare that with a spread, where the last one wins. The type operator is about both conditions being true, the runtime operator is about writing properties one after another. They agree only if no name occurs twice.`
  ],
  analogy: `Two people tell the painter their wishes for the same wall. "Something light" and "sky blue" go together, and sky blue it is. "Black" and "white" do not, and the painter goes home.`,
  wrongCode: `type FromForm = { seats: string; row: string };
type FromDatabase = { seats: number; row: string };

const reservation: FromForm & FromDatabase = { seats: 4, row: "C" };`,
  compilerError: `index.ts(4,48): error TS2322: Type 'number' is not assignable to type 'never'.`,
  code: `type AnyStage = { stage: string; seats: number };
type StudioOnly = { stage: "studio"; heating: boolean };

const night: AnyStage & StudioOnly = { stage: "studio", seats: 80, heating: true };

function capacity(event: AnyStage & StudioOnly): string {
  const stage: "studio" = event.stage;
  return \`\${stage} holds \${event.seats}\`;
}

console.log(capacity(night));`,
  compilerResult: `No errors. The property stage has the type string & "studio", which is "studio".`,
  output: `studio holds 80`,
  note: `Error messages for conflicts say never on the property and do not mention the intersection. Look for the name in each part.`,
  mistakes: [
    `Trying to change a property's type by adding a second definition with &.`,
    `Assuming that the right side wins because it does in { ...a, ...b }.`
  ],
  edgeCases: [
    `any on one side hides the conflict: any & number is any. A single careless any can make a contradictory type look usable.`
  ],
  subsections: [
    {
      heading: `2.1 Optional and readonly`,
      level: `intermediate`,
      paragraphs: [
        `An intersection keeps the stricter side for optional and the looser side for readonly. If one part requires a property, it is required, even though the other part marks it as optional. If one part allows writing, writing is allowed, even though the other says readonly.`,
        `The first is useful: you can make a single optional property mandatory by intersecting with a small type that contains it. The second is a trap if you hoped to protect something by adding Readonly at the end.`
      ],
      analogy: `One house rule says "shoes off if you like", another says "shoes off". Together, the shoes come off. If one sign forbids walking on the lawn and another invites you to a picnic on it, people will walk on it.`,
      wrongCode: `interface Prop {
  label: string;
  weightKg?: number;
}
type Weighed = Prop & { weightKg: number };

const sofa: Weighed = { label: "red sofa" };`,
      compilerError: `index.ts(7,7): error TS2322: Type '{ label: string; }' is not assignable to type 'Weighed'.
  Property 'weightKg' is missing in type '{ label: string; }' but required in type '{ weightKg: number; }'.`,
      code: `interface Prop {
  label: string;
  weightKg?: number;
}
type Weighed = Prop & { weightKg: number };

function crewFor(prop: Weighed): number {
  return Math.ceil(prop.weightKg / 25);
}

type Locked = { readonly label: string } & { label: string };
const lamp: Locked = { label: "lamp" };
lamp.label = "stage lamp";

console.log(crewFor({ label: "red sofa", weightKg: 60 }));
console.log(lamp.label);`,
      compilerResult: `No errors. The write to lamp.label compiles because one of the two parts allows it.`,
      output: `3
stage lamp`,
      note: `To make everything readonly, wrap the finished type: Readonly<A & B>.`
    },
    {
      heading: `2.2 Nested objects are combined, not replaced`,
      level: `intermediate`,
      paragraphs: [
        `When both parts contain a nested object under the same name, the inner types are intersected as well. The result needs the inner properties of both. For configuration types spread over several modules that is precisely what you want.`,
        `Runtime merging does not follow. { ...a, ...b } replaces the entire nested object with the one from b, and TypeScript notices if you declared the full type as the result. Merge the inner level separately.`
      ],
      analogy: `Two departments each send a list for the props trolley. The trolley must hold both lists. If the second list is stuck over the first, half of the props are missing on stage.`,
      wrongCode: `type Sound = { cue: { volume: number } };
type Light = { cue: { colour: string } };

function merge(sound: Sound, light: Light): Sound & Light {
  return { ...sound, ...light };
}`,
      compilerError: `index.ts(5,3): error TS2322: Type '{ cue: { colour: string; }; }' is not assignable to type 'Sound & Light'.
  Type '{ cue: { colour: string; }; }' is not assignable to type 'Sound'.
    Types of property 'cue' are incompatible.
      Property 'volume' is missing in type '{ colour: string; }' but required in type '{ volume: number; }'.`,
      code: `type Sound = { cue: { volume: number } };
type Light = { cue: { colour: string } };

function merge(sound: Sound, light: Light): Sound & Light {
  return { cue: { ...sound.cue, ...light.cue } };
}

const thunder = merge({ cue: { volume: 9 } }, { cue: { colour: "blue" } });
console.log(thunder.cue.volume, thunder.cue.colour);`,
      compilerResult: `No errors.`,
      output: `9 blue`,
      note: `It is a good example of a type error that finds a real bug. The volume would have been lost without a sound.`
    }
  ]
};
