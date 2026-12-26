import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Rebuild objects with mapped types`,
  level: `advanced`,
  paragraphs: [
    `Once you have a set of keys you can produce a new object type from it. The syntax { [K in Keys]: Something } visits each key and writes one property. Something may mention K, so the property type can depend on where it came from.`,
    `This is how you express "the same shape, except". Every field optional, every field wrapped in a list of errors, every field turned into a function. The original interface remains the only place that lists the fields.`,
    `A type like that usually pairs with a small function that builds the object at runtime. Be ready for one honest assertion there: Object.keys returns string[], because an object may have more keys at runtime than its type mentions.`
  ],
  analogy: `A dressmaker's pattern lets you cut the same coat from wool, raincoat fabric or paper. The outline is reused, the material is your choice.`,
  wrongCode: `interface SignUp {
  email: string;
  age: number;
}

type FieldErrors<T> = { [K in keyof T]: string[] };

const errors: FieldErrors<SignUp> = { email: ["missing @"], age: "too young" };`,
  compilerError: `index.ts(8,61): error TS2322: Type 'string' is not assignable to type 'string[]'.`,
  code: `interface SignUp {
  email: string;
  age: number;
}

type Rules<T> = { [K in keyof T]: (value: T[K]) => string | undefined };

const rules: Rules<SignUp> = {
  email: (value) => (value.includes("@") ? undefined : "missing @"),
  age: (value) => (value >= 16 ? undefined : \`\${16 - value} years too early\`),
};

const form: SignUp = { email: "nadia.example.org", age: 14 };
console.log(rules.email(form.email));
console.log(rules.age(form.age));`,
  compilerResult: `No errors. value is string in the first rule and number in the second, both inferred from the mapped type.`,
  output: `missing @
2 years too early`,
  note: `Add a field to SignUp and the rules object stops compiling until it has a rule for it. That missing-rule error is the whole reason to derive the type.`,
  mistakes: [
    `Using Record<keyof T, X> when the property type should depend on the key. Record gives every key the same type.`,
    `Building the mapped object with a loop and expecting the compiler to follow. It checks the finished object literal well and a gradually filled one badly.`
  ],
  edgeCases: [
    `A mapped type written as [K in keyof T] keeps the readonly and optional marks of T. One that loops over an unrelated union of keys has nothing to copy them from.`
  ],
  subsections: [
    {
      heading: `3.1 Rename keys while mapping`,
      level: `advanced`,
      paragraphs: [
        `An as clause (TypeScript 4.1) lets the mapped type choose a new name for each key. Combined with a template literal type and Capitalize, humidity becomes onHumidityChange. The names follow a rule, so the compiler can apply the rule for you.`,
        `The string & K part is there because keyof may also contain numbers and symbols, and Capitalize only takes strings. The intersection keeps the string keys and drops the others.`
      ],
      analogy: `Name badges at a conference are printed from the attendee file with "Speaker:" in front. Nobody retypes the names, and nobody ends up with a badge for a person who is not coming.`,
      wrongCode: `interface Greenhouse {
  humidity: number;
  vent: "open" | "closed";
}

type Listeners<T> = {
  [K in keyof T as \`on\${Capitalize<string & K>}Change\`]?: (value: T[K]) => void;
};

const listeners: Listeners<Greenhouse> = { onHumidtyChange: () => {} };`,
      compilerError: `index.ts(10,44): error TS2322: Type '{ onHumidtyChange: () => void; }' is not assignable to type 'Listeners<Greenhouse>'.
  Object literal may only specify known properties, but 'onHumidtyChange' does not exist in type 'Listeners<Greenhouse>'. Did you mean to write 'onHumidityChange'?`,
      code: `interface Greenhouse {
  humidity: number;
  vent: "open" | "closed";
}

type Listeners<T> = {
  [K in keyof T as \`on\${Capitalize<string & K>}Change\`]?: (value: T[K]) => void;
};

const listeners: Listeners<Greenhouse> = {
  onHumidityChange: (value) => console.log(\`humidity \${value.toFixed(0)}%\`),
  onVentChange: (value) => console.log(\`vent is \${value.toUpperCase()}\`),
};

listeners.onHumidityChange?.(61.7);
listeners.onVentChange?.("open");`,
      compilerResult: `No errors.`,
      output: `humidity 62%
vent is OPEN`,
      note: `The compiler computes the names, your code still has to build matching strings at runtime. Keep the runtime helper next to the type so they change together.`
    },
    {
      heading: `3.2 Keep only the keys you want`,
      level: `advanced`,
      paragraphs: [
        `Returning never from the as clause removes a key. Put a conditional type in there and you have a filter: keep the key if the value type matches, drop it otherwise. Now three operators work in one line, and each does a separate job.`,
        `The result is a new object type, so you can apply keyof to it and get "all keys of T whose value is a number". That is a handy constraint for functions that sum or compare.`
      ],
      analogy: `Sorting a toolbox with a magnet: what sticks goes into one tray, what does not stays behind. You never had to write down which tools are made of steel.`,
      wrongCode: `type NumericPart<T> = { [K in keyof T as T[K] extends number ? K : never]: T[K] };

interface Harvest {
  field: string;
  tonnes: number;
  hours: number;
}

const column: keyof NumericPart<Harvest> = "field";`,
      compilerError: `index.ts(9,7): error TS2322: Type '"field"' is not assignable to type '"tonnes" | "hours"'.`,
      code: `type NumericPart<T> = { [K in keyof T as T[K] extends number ? K : never]: T[K] };

interface Harvest {
  field: string;
  tonnes: number;
  hours: number;
}

function sumBy(rows: Harvest[], column: keyof NumericPart<Harvest>): number {
  return rows.reduce((sum, row) => sum + row[column], 0);
}

const season: Harvest[] = [
  { field: "Low Meadow", tonnes: 12, hours: 9 },
  { field: "Mill Slope", tonnes: 7, hours: 6 },
];
console.log(sumBy(season, "tonnes"), sumBy(season, "hours"));`,
      compilerResult: `No errors.`,
      output: `19 15`,
      note: `Inside a concrete function like this row[column] is a number. In a fully generic version the compiler cannot prove it, and you would need a different constraint.`
    }
  ]
};
