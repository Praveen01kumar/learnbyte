import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Paths that know their parameters`,
  level: `intermediate`,
  paragraphs: [
    `A path such as /plots/:plotId/bookings/:year contains the names of its parameters. A recursive template literal type can read them, as the Infer Type lesson shows in detail. In short: find a colon, take the text up to the next slash, continue with the rest.`,
    `What the client needs from this is an object type with exactly these keys. For a path without parameters the union of names is never, and Record<never, ...> is an empty object type. The function that fills in the values replaces each :name by the value from the object.`,
    `Rename a parameter in the table, and every call with the old name becomes an error. That alone is worth the few lines.`
  ],
  analogy: `A form letter with gaps: "Dear ..., your plot ... is free from ...". The secretary sees by the gaps what she has to ask for, and does not need a separate list.`,
  wrongCode: `type ParamNames<P extends string> =
  P extends \`\${string}:\${infer Name}/\${infer Rest}\` ? Name | ParamNames<Rest> :
  P extends \`\${string}:\${infer Name}\` ? Name : never;

function fillPath<P extends string>(path: P, params: Record<ParamNames<P>, string | number>): string {
  return path;
}

fillPath("/plots/:plotId/bookings/:year", { plotId: "N7", yaer: 2027 });`,
  compilerError: `index.ts(9,59): error TS2345: Argument of type '{ plotId: string; yaer: number; }' is not assignable to parameter of type 'Record<"plotId" | "year", string | number>'.
  Object literal may only specify known properties, and 'yaer' does not exist in type 'Record<"plotId" | "year", string | number>'.`,
  code: `type ParamNames<P extends string> =
  P extends \`\${string}:\${infer Name}/\${infer Rest}\` ? Name | ParamNames<Rest> :
  P extends \`\${string}:\${infer Name}\` ? Name : never;

type PathParams<P extends string> = Record<ParamNames<P>, string | number>;

function fillPath<P extends string>(path: P, params: PathParams<P>): string {
  const values = new Map<string, string | number>(Object.entries(params));
  return path.replace(/:(\\w+)/g, (_match, name: string) => {
    const value = values.get(name);
    if (value === undefined) throw new Error(\`no value for :\${name}\`);
    return String(value);
  });
}

console.log(fillPath("/plots/:plotId/bookings/:year", { plotId: "N7", year: 2027 }));
console.log(fillPath("/plots", {}));`,
  compilerResult: `No errors.`,
  output: `/plots/N7/bookings/2027
/plots`,
  note: `The run-time check for a missing value looks superfluous next to the type. It is for callers from JavaScript, and for values that are undefined although their type says otherwise.`,
  mistakes: [
    `Building the address with a template string at the call site. The parameter names are lost, and so is the encoding.`,
    `Declaring params as Record<string, string>. It accepts everything, and a missing name shows up as /plots/undefined in the server log.`
  ],
  edgeCases: [
    `The type looks at literals only. A path of type string gives never as names, so the call would accept an empty object. as const on the table prevents that.`
  ],
  subsections: [
    {
      heading: `2.1 Values that would change the address`,
      level: `intermediate`,
      paragraphs: [
        `The value of a parameter may contain characters with a meaning in URLs. A plot called "N/7" turns one segment into two. A question mark cuts the path off. encodeURIComponent handles these.`,
        `One case it leaves alone: two dots. ".." is legal text for it, and when the URL is put together, the segment before it disappears. If values come from users, refuse it.`
      ],
      analogy: `You dictate a street name over the phone, and it happens to be "Stop". Without saying "quote, unquote" the other side puts the pen down.`,
      wrongCode: `const host = "http://garden.example.test";
const tapUrl = (plot: string): string => new URL(\`\${host}/plots/\${encodeURIComponent(plot)}/tap\`).pathname;

console.log(tapUrl("N/7"));
console.log(tapUrl(".."));`,
      compilerError: `No compiler error. At runtime:
/plots/N%2F7/tap
/tap`,
      code: `const host = "http://garden.example.test";

function segment(value: string | number): string {
  const text = String(value);
  if (text === "" || text === "." || text === "..") {
    throw new RangeError(\`"\${text}" cannot be part of a path\`);
  }
  return encodeURIComponent(text);
}

const tapUrl = (plot: string): string => new URL(\`\${host}/plots/\${segment(plot)}/tap\`).pathname;

for (const plot of ["N/7", "herb corner?", ".."]) {
  try {
    console.log(tapUrl(plot));
  } catch (error) {
    console.log(String(error));
  }
}`,
      compilerResult: `No errors.`,
      output: `/plots/N%2F7/tap
/plots/herb%20corner%3F/tap
RangeError: ".." cannot be part of a path`,
      note: `In the wrong version the second request goes to /tap, a different resource. With DELETE as the method this would be an unpleasant surprise.`
    },
    {
      heading: `2.2 Filters as a typed query`,
      level: `intermediate`,
      paragraphs: [
        `The part after the question mark is optional by nature. Describe the filters as an interface with optional properties and convert them in one function. URLSearchParams takes care of the encoding. Its constructor wants strings, so numbers and booleans need a conversion, and that is where undefined should be sorted out too. Otherwise String(undefined) ends up as text in the address.`,
        `For lists, repeat the key. Many servers understand that form, but check with yours, since there is no standard for it.`
      ],
      analogy: `At the plant market you tell the seller only what matters to you: sunny, under ten euros. You do not add "colour: undefined".`,
      wrongCode: `interface PlotFilter {
  minArea?: number;
  shade?: boolean;
}

const filter: PlotFilter = { minArea: 80 };
const query = new URLSearchParams({ minArea: filter.minArea });`,
      compilerError: `index.ts(7,35): error TS2345: Argument of type '{ minArea: number | undefined; }' is not assignable to parameter of type 'string | string[][] | Record<string, string> | URLSearchParams | undefined'.
  Types of property 'minArea' are incompatible.
    Type 'number | undefined' is not assignable to type 'string | undefined'.
      Type 'number' is not assignable to type 'string'.`,
      code: `type QueryValue = string | number | boolean | undefined | readonly string[];

interface PlotFilter {
  minArea?: number;
  shade?: boolean;
  feature?: readonly string[];
}

function toQuery(filter: { [K in keyof PlotFilter]: QueryValue }): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries<QueryValue>(filter)) {
    if (value === undefined) continue;
    const items = typeof value === "object" ? value : [String(value)];
    for (const item of items) query.append(key, item);
  }
  const text = query.toString();
  return text === "" ? "" : \`?\${text}\`;
}

console.log(toQuery({ minArea: 80, shade: false }));
console.log(toQuery({ feature: ["water tap", "shed"], shade: undefined }));
console.log(\`[\${toQuery({})}]\`);`,
      compilerResult: `No errors.`,
      output: `?minArea=80&shade=false
?feature=water+tap&feature=shed
[]`,
      note: `shade: false is sent, because false is an answer. Skipping values with if (!value) would drop it, and a zero as well.`
    }
  ]
};
