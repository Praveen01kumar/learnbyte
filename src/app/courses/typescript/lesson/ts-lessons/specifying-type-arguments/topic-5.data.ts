import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Instantiation expressions`,
  level: `advanced`,
  paragraphs: [
    `Since version 4.7 you can give type arguments to a generic function or class without calling it. createCache<Star> is then an expression whose value is the function itself, and whose type no longer has a blank. This is called an instantiation expression.`,
    `It used to require a wrapper: const createStarCache = () => createCache<Star>(). That creates another function and repeats the parameters. The new form creates nothing. The JavaScript output contains only the original name.`,
    `It is suitable for passing on specialised versions, for example as a callback, for giving a class with fixed arguments a name, and in types behind typeof.`
  ],
  analogy: `You buy an adjustable ring spanner, set it to 13 millimetres and lock it. It is still the same tool, only that from now on it fits one size.`,
  wrongCode: `function createCache<Key, Value>(entries: [Key, Value][] = []): Map<Key, Value> {
  return new Map(entries);
}

const createStarCache = createCache<string, { parsecs: number }>;
createStarCache([["Vega", { parsec: 7.7 }]]);`,
  compilerError: `index.ts(6,29): error TS2322: Type '{ parsec: number; }' is not assignable to type '{ parsecs: number; }'.
  Object literal may only specify known properties, but 'parsec' does not exist in type '{ parsecs: number; }'. Did you mean to write 'parsecs'?`,
  code: `function createCache<Key, Value>(entries: [Key, Value][] = []): Map<Key, Value> {
  return new Map(entries);
}

const createStarCache = createCache<string, { parsecs: number }>;
const MagnitudeMap = Map<string, number>;

const cache = createStarCache([["Vega", { parsecs: 7.7 }]]);
const magnitudes = new MagnitudeMap([["Vega", 0.03]]);

console.log(cache.get("Vega")?.parsecs, magnitudes.get("Vega"));
console.log(MagnitudeMap === Map);`,
  compilerResult: `No errors.`,
  emittedJs: `function createCache(entries = []) {
    return new Map(entries);
}
const createStarCache = (createCache);
const MagnitudeMap = (Map);
const cache = createStarCache([["Vega", { parsecs: 7.7 }]]);
const magnitudes = new MagnitudeMap([["Vega", 0.03]]);
console.log(cache.get("Vega")?.parsecs, magnitudes.get("Vega"));
console.log(MagnitudeMap === Map);`,
  output: `7.7 0.03
true`,
  note: `The comparison at the end prints true. MagnitudeMap is Map, not a copy and not a subclass.`,
  mistakes: [
    `Expecting instanceof MagnitudeMap to recognise only maps with numbers. It is the ordinary Map at runtime.`,
    `Reading a property directly from such an expression, as in createCache<string, number>.name. That is not allowed, put it in a variable or in parentheses.`
  ],
  edgeCases: [
    `The rule of completeness applies here too. A partial list is only possible if the remaining parameters have defaults.`
  ],
  subsections: [
    {
      heading: `5.1 Types from a fixed function`,
      level: `advanced`,
      paragraphs: [
        `typeof with an instantiation expression answers a question that was previously cumbersome: what does this generic function return for this type? ReturnType<typeof build<Star>> yields the type without a call.`,
        `Without the argument, ReturnType replaces the open parameter with its constraint or unknown. This makes the result vague and is easily overlooked.`
      ],
      analogy: `Instead of baking a cake to learn how big it gets with a 26 centimetre tin, you look it up in the table under 26.`,
      wrongCode: `function observationLog<Target>(target: Target) {
  return { target, startedAt: 0, frames: [] as number[] };
}

type VagueLog = ReturnType<typeof observationLog>;

function describeLog(log: VagueLog): string {
  return log.target.name;
}`,
      compilerError: `index.ts(8,10): error TS18046: 'log.target' is of type 'unknown'.`,
      code: `function observationLog<Target>(target: Target) {
  return { target, startedAt: 0, frames: [] as number[] };
}

type StarLog = ReturnType<typeof observationLog<{ name: string }>>;

function describeLog(log: StarLog): string {
  return \`\${log.target.name}: \${log.frames.length} frames\`;
}

const log: StarLog = observationLog({ name: "Altair" });
log.frames.push(1, 2);
console.log(describeLog(log));`,
      compilerResult: `No errors.`,
      output: `Altair: 2 frames`,
      note: `This makes it unnecessary to write a separate interface for the return value of a factory just because others need its type.`
    },
    {
      heading: `5.2 Which signatures survive`,
      level: `advanced`,
      paragraphs: [
        `Overloaded functions may have several signatures. An instantiation expression keeps those whose number of type parameters fits, and drops the others. If none fits, TS2635 is reported.`,
        `Properties of a function object are retained. The expression changes only the call and construct signatures.`
      ],
      analogy: `If you ask the choir for "everyone who sings tenor", you get two people. If you ask for "everyone who plays the tuba", you get an embarrassed silence.`,
      wrongCode: `function magnitudeOf(name: string): number {
  return name.length;
}

const forStars = magnitudeOf<string>;`,
      compilerError: `index.ts(5,30): error TS2635: Type '(name: string) => number' has no signatures for which the type argument list is applicable.`,
      code: `interface Converter {
  <Value>(value: Value): { value: Value; unit: string };
  unit: string;
}

const inParsecs: Converter = Object.assign(<Value,>(value: Value) => ({ value, unit: "pc" }), { unit: "pc" });

const convertNumber = inParsecs<number>;
const labels = [7.7, 5.1].map((distance) => convertNumber(distance)).map(({ value, unit }) => \`\${value} \${unit}\`);

console.log(labels.join(", "));
console.log(convertNumber.unit);`,
      compilerResult: `No errors.`,
      output: `7.7 pc, 5.1 pc
pc`,
      note: `TS2635 says "has no signatures for which the type argument list is applicable". In plain words: this function is not generic, or has a different number of parameters.`
    }
  ]
};
