import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. When the brackets are worth writing`,
  level: `beginner`,
  paragraphs: [
    `Three situations justify them. The values say nothing: an empty collection, a state that starts with null. The values say too little: the first element is "draft", but later "sent" should be possible as well. Or you want to be told if the values do not match your intention, and an explicit type is the yardstick.`,
    `In all other cases leave them out. A call such as wrap<number>(3) repeats what the reader can see, and if the 3 becomes a string some day, you have to change two places.`,
    `What does the compiler do with a written argument? It skips inference for this call, checks the argument against the constraint, substitutes it in the signature and compares all values with the result. The written type thus becomes a requirement for the values.`
  ],
  analogy: `A caterer looks at the guests and counts them herself. You only have to tell her a number if nobody has arrived yet, or if you know that more are coming.`,
  wrongCode: `const observations = new Map();
observations.set("M31", 4.5);

for (const [target, magnitude] of observations) {
  console.log(target.toLowerCase(), magnitude.toFixd(1));
}
const brightest: Map<string, number> = new Map([["M31", "4.5"]]);`,
  compilerError: `index.ts(7,7): error TS2322: Type 'Map<string, string>' is not assignable to type 'Map<string, number>'.
  Type 'string' is not assignable to type 'number'.`,
  code: `const observations = new Map<string, number>();
observations.set("M31", 3.4);
observations.set("M42", 4);

for (const [target, magnitude] of observations) {
  console.log(target.toLowerCase(), magnitude.toFixed(1));
}`,
  compilerResult: `No errors.`,
  output: `m31 3.4
m42 4.0`,
  note: `Look at the wrong version closely. toFixd is a typo, yet the compiler reports only the last line. An empty new Map() is a Map<any, any>, so nothing in the loop is checked.`,
  mistakes: [
    `Writing type arguments at every call to be on the safe side. An inferred type is checked just as strictly.`,
    `Forgetting them at an empty Map and thus working with any without noticing. No strict option warns about it.`
  ],
  edgeCases: [
    `For your own classes, a missing argument without evidence becomes unknown and not any. Map is a special case because its declaration contains an overload for it.`
  ],
  subsections: [
    {
      heading: `1.1 When the first value is too narrow`,
      level: `beginner`,
      paragraphs: [
        `A state often begins with one of several possible values. The compiler sees only this one and takes its type. For null it is null, for an object without the optional fields it is an object without them.`,
        `The explicit argument names the full range. The initial value is then merely one permitted value among others.`
      ],
      analogy: `If you put up a coat rack and hang only a child's jacket on it, a visitor might think that the rack is for children. A sign clears that up.`,
      wrongCode: `function createState<Value>(initial: Value) {
  let current = initial;
  return { read: () => current, write: (next: Value) => void (current = next) };
}

const selected = createState(null);
selected.write("M42");`,
      compilerError: `index.ts(7,16): error TS2345: Argument of type '"M42"' is not assignable to parameter of type 'null'.`,
      code: `function createState<Value>(initial: Value) {
  let current = initial;
  return { read: () => current, write: (next: Value) => void (current = next) };
}

const selected = createState<string | null>(null);
console.log(selected.read()?.length ?? "nothing selected");

selected.write("M42");
console.log(selected.read()?.length);`,
      compilerResult: `No errors.`,
      output: `nothing selected
3`,
      note: `You will meet the same pattern in every state library: the initial value is null, and the type argument says what may come later.`
    },
    {
      heading: `1.2 A type argument instead of an assertion`,
      level: `intermediate`,
      paragraphs: [
        `When a result has the wrong type, an assertion is tempting: toList(...) as Sighting[]. But an assertion is a claim that is hardly checked. A type argument is a requirement: the compiler tests the values against it and reports those that do not fit.`,
        `So if you find yourself writing as after a generic call, first try whether the type can go between the angle brackets.`
      ],
      analogy: `You can tell the customs officer "believe me, there is only tea in it". Or you can hand him the list and ask him to compare.`,
      wrongCode: `interface Sighting {
  target: string;
  minutes: number;
}

function toList<Item>(...items: Item[]): Item[] {
  return items;
}

const asserted = toList({ target: "Vega" }) as Sighting[];
const required = toList<Sighting>({ target: "Vega" });`,
      compilerError: `index.ts(11,35): error TS2345: Argument of type '{ target: string; }' is not assignable to parameter of type 'Sighting'.
  Property 'minutes' is missing in type '{ target: string; }' but required in type 'Sighting'.`,
      code: `interface Sighting {
  target: string;
  minutes: number;
  note?: string;
}

function toList<Item>(...items: Item[]): Item[] {
  return items;
}

const night = toList<Sighting>({ target: "Vega", minutes: 40 }, { target: "M13", minutes: 25 });
night.push({ target: "Saturn", minutes: 15, note: "hazy" });

console.log(night.reduce((sum, sighting) => sum + sighting.minutes, 0));
console.log(night.filter((sighting) => sighting.note !== undefined).length);`,
      compilerResult: `No errors.`,
      output: `80
1`,
      note: `In the wrong version there is only one error, for the last line. The assertion hid the missing minutes.`
    }
  ]
};
