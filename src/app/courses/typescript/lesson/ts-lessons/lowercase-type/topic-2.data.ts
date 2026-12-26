import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Requiring a string that is already lower case`,
  level: `beginner`,
  paragraphs: [
    `Often you cannot list the allowed values. A tag, a file extension or a user handle may be any text, as long as it is lower case. Since TypeScript 4.8 the type Lowercase<string> expresses exactly this. It accepts literals without upper case letters and rejects the rest.`,
    `Before 4.8 the same expression quietly became string, so older articles tell you it is useless. Now the checker keeps it as a pattern: when a literal is assigned, it converts the literal and compares the result with the original. Equal means accepted.`,
    `A variable of type string is never accepted, because its content is unknown. That sounds annoying and is the point. The error marks each place where text enters the normalised part of the program without having been normalised.`
  ],
  analogy: `A swimming pool asks you to shower first. The guard can see whether you are wet. If you are still in the car park, the question cannot be answered yet, so you are not inside.`,
  wrongCode: `const extensions = new Set<Lowercase<string>>();

extensions.add("webp");
extensions.add("JPEG");`,
  compilerError: `index.ts(4,16): error TS2345: Argument of type 'string' is not assignable to parameter of type 'Lowercase<string>'.`,
  code: `const extensions = new Set<Lowercase<string>>();
extensions.add("webp").add("jpeg").add("mp4");

function toLower(text: string): Lowercase<string> {
  return text.toLowerCase() as Lowercase<string>;
}

function isAllowed(fileName: string): boolean {
  const extension = toLower(fileName.slice(fileName.lastIndexOf(".") + 1));
  return extensions.has(extension);
}

console.log(isAllowed("Holiday.JPEG"));
console.log(isAllowed("notes.docx"));`,
  compilerResult: `No errors.`,
  output: `true
false`,
  note: `Think of Lowercase<string> as proof that somebody called toLowerCase. It does for casing what a branded type does for validated ids, without inventing an extra property.`,
  mistakes: [
    `Expecting text.toLowerCase() to have the type Lowercase<string>. The library declares the method as returning string, so a helper with an assertion has to connect the two.`,
    `Casting the raw input to Lowercase<string> without converting it. The compiler is satisfied and the lookup still fails.`
  ],
  edgeCases: [
    `Text without letters, such as "2024-03" or an empty string, counts as lower case and as upper case at once.`
  ],
  subsections: [
    {
      heading: `2.1 A predicate that checks instead of converting`,
      level: `beginner`,
      paragraphs: [
        `Converting is not always right. When a configuration file must contain lower case keys, you may want to reject a wrong one so that people fix the file. A type predicate does this: compare the text with its lower case form and tell the compiler what a positive answer means.`,
        `Inside the true branch the variable has type Lowercase<string>. In the other branch it is still a string, and you can report it.`
      ],
      analogy: `A bouncer can lend you a tie or send you home. Both keep the dress code. Only the second teaches you to bring your own next time.`,
      wrongCode: `function register(slug: Lowercase<string>): string {
  return "/blog/" + slug;
}

const fromEditor: string = "Winter-Hikes";
register(fromEditor);`,
      compilerError: `index.ts(6,10): error TS2345: Argument of type 'string' is not assignable to parameter of type 'Lowercase<string>'.`,
      code: `function register(slug: Lowercase<string>): string {
  return "/blog/" + slug;
}

function isLower(text: string): text is Lowercase<string> {
  return text === text.toLowerCase();
}

const submitted: string[] = ["winter-hikes", "Trail-Food"];
for (const slug of submitted) {
  console.log(isLower(slug) ? register(slug) : \`rename "\${slug}" first\`);
}`,
      compilerResult: `No errors.`,
      output: `/blog/winter-hikes
rename "Trail-Food" first`,
      note: `Keep the predicate and the converter next to each other in one module. The choice between fixing and rejecting then becomes a visible decision at each call.`
    },
    {
      heading: `2.2 Mixing the pattern with fixed parts`,
      level: `intermediate`,
      paragraphs: [
        `Lowercase<string> can be used inside a template literal type. An environment variable like APP_PORT starts with a fixed prefix and continues in capitals: APP_\${Uppercase<string>}. A CSS custom property begins with two hyphens and is usually written in lower case.`,
        `Each part is checked separately, so you get a small format description in one line. It is not a regular expression. You cannot say how long the variable part must be or that it may not be empty.`
      ],
      analogy: `A number plate has a country code and then free characters. The officer checks both halves with different rules, although you hand over one plate.`,
      wrongCode: `type AppVariable = \`APP_\${Uppercase<string>}\`;

const keys: AppVariable[] = ["APP_PORT", "APP_region", "PORT"];`,
      compilerError: `index.ts(3,42): error TS2322: Type '"APP_region"' is not assignable to type '\`APP_\${Uppercase<string>}\`'.
index.ts(3,56): error TS2322: Type '"PORT"' is not assignable to type '\`APP_\${Uppercase<string>}\`'.`,
      code: `type AppVariable = \`APP_\${Uppercase<string>}\`;

const environment: { [name: AppVariable]: string } = {
  APP_PORT: "8080",
  APP_REGION: "eu-north",
};

function read(name: AppVariable, fallback: string): string {
  return environment[name] ?? fallback;
}

console.log(read("APP_REGION", "local"));
console.log(read("APP_TIMEOUT", "30"));`,
      compilerResult: `No errors.`,
      output: `eu-north
30`,
      note: `Index signatures with template patterns as keys arrived in 4.4. Reading a missing key is typed as string here although it can be undefined, which is why the function has a fallback.`
    }
  ]
};
