import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. From string values to template types`,
  level: `intermediate`,
  paragraphs: [
    `So far you wrote the types and the literals followed. In real code the strings are assembled from variables, and the question is which type a template expression has. The answer is string in most places. The compiler widens it on purpose, because nearly all template strings in a program are messages and nobody wants a type for a message.`,
    `There are two situations in which it keeps the shape. The first is context: if the place that receives the value expects a template type or a string literal type, the expression is checked against it. The second is as const after the expression. Then the holes keep the types of the variables, whatever they are.`,
    `Text glued with + never qualifies. "GR-" + n is a string, even next to an annotation that would accept the same thing written as a template.`
  ],
  analogy: `Dictate a phone number to a friend and she writes down digits. Read her a postcard and she remembers "something about the beach". The difference is what she was listening for.`,
  wrongCode: `type GrindSetting = \`grind-\${number}\`;

const clicks = 14;
const setting = \`grind-\${clicks}\`;
const saved: GrindSetting = setting;
const glued: GrindSetting = "grind-" + clicks;`,
  compilerError: `index.ts(5,7): error TS2322: Type 'string' is not assignable to type '\`grind-\${number}\`'.
index.ts(6,7): error TS2322: Type 'string' is not assignable to type '\`grind-\${number}\`'.`,
  code: `type GrindSetting = \`grind-\${number}\`;

function setGrinder(setting: GrindSetting): string {
  return \`grinder set to \${setting.slice(6)}\`;
}

const clicks = 14;
const direct: GrindSetting = \`grind-\${clicks}\`;
const kept = \`grind-\${clicks + 1}\` as const;

console.log(setGrinder(direct));
console.log(setGrinder(kept));`,
  compilerResult: `No errors. kept has the pattern type with a number hole, because clicks + 1 is a number and not a literal.`,
  output: `grinder set to 14
grinder set to 15`,
  note: `as const on a template does not freeze anything. It only tells the compiler to keep the type it would otherwise widen.`,
  mistakes: [
    `Storing the template in an untyped const and passing it on later. The shape is lost at the const, and the error appears somewhere else.`,
    `Silencing that error with as GrindSetting. The assertion accepts every variable of type string, including one with a typo in it.`
  ],
  edgeCases: [
    `A let with as const keeps the template type as its declared type, so you can only assign strings of the same shape afterwards.`
  ],
  subsections: [
    {
      heading: `4.1 A call that captures part of its argument`,
      level: `intermediate`,
      paragraphs: [
        `Write a type parameter in a hole of a parameter type and TypeScript works backwards. It compares the argument with the template, cuts out the text at the hole, and uses it as the type argument. The function can then return exactly that text.`,
        `No conditional type and no infer are needed. The rule for cutting is the one you already know: the first occurrence of the separator wins, and the last hole takes the rest. Give the function a plain string instead of a literal and T becomes string, because there is nothing to capture.`
      ],
      analogy: `You tell the receptionist "parcel for Lindqvist". She does not write down the whole sentence. She keeps the name, because she knows where in the sentence the name stands.`,
      wrongCode: `function frequencyName<Station extends string>(code: \`radio/\${Station}\`): Station {
  return code.slice("radio/".length) as Station;
}

const station: "harbour" = frequencyName("radio/hilltop");
frequencyName("tv/hilltop");`,
      compilerError: `index.ts(5,7): error TS2322: Type '"hilltop"' is not assignable to type '"harbour"'.
index.ts(6,15): error TS2345: Argument of type '"tv/hilltop"' is not assignable to parameter of type '\`radio/\${string}\`'.`,
      code: `function splitCode<Station extends string, Show extends string>(
  code: \`\${Station}/\${Show}\`,
): { station: Station; show: Show } {
  const cut = code.indexOf("/");
  return { station: code.slice(0, cut) as Station, show: code.slice(cut + 1) as Show };
}

const { station, show } = splitCode("hilltop/jazz/late");
const checkedStation: "hilltop" = station;
const checkedShow: "jazz/late" = show;
console.log(checkedStation);
console.log(checkedShow);`,
      compilerResult: `No errors.`,
      output: `hilltop
jazz/late`,
      note: `The body needs assertions, since slice returns string. Cut at the first separator with indexOf, like the type does. split("/") would have dropped "late" here.`
    },
    {
      heading: `4.2 Generic functions that return a template`,
      level: `advanced`,
      paragraphs: [
        `If a function joins two generic strings, a caller would like to see the joined literal and not string. The return type can say so: a template with both type parameters in the holes. The body then only has to return a template expression of the same form, and the annotation supplies the context.`,
        `Without the annotation the inferred return type is string and all callers lose the information. as const in the return statement is the other remedy. I prefer the annotation in shared code because the signature then shows what comes out.`
      ],
      analogy: `Two people tie their boats together. If the harbour log says "Anna's boat and Olu's boat", you can still find both. If it says "some boats", you cannot.`,
      wrongCode: `function cacheKey<Area extends string, Id extends string>(area: Area, id: Id) {
  return \`\${area}#\${id}\`;
}

const key: "menu#lunch" = cacheKey("menu", "lunch");`,
      compilerError: `index.ts(5,7): error TS2322: Type 'string' is not assignable to type '"menu#lunch"'.`,
      code: `function cacheKey<Area extends string, Id extends string | number>(area: Area, id: Id): \`\${Area}#\${Id}\` {
  return \`\${area}#\${id}\`;
}

const key: "menu#lunch" = cacheKey("menu", "lunch");
const pageKey = cacheKey("page", 12);
const pages = new Map<\`page#\${number}\`, string>([[pageKey, "opening hours"]]);

console.log(key);
console.log(pageKey, pages.get("page#12"));`,
      compilerResult: `No errors. pageKey has the literal type "page#12", which fits the pattern used by the Map.`,
      output: `menu#lunch
page#12 opening hours`,
      note: `The body is really checked here. Write a dash in the template instead of the hash sign and the function itself stops compiling, no assertion hides it.`
    }
  ]
};
