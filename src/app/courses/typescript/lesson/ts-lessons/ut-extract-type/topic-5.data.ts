import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Filtering keys and string patterns`,
  level: `advanced`,
  paragraphs: [
    `keyof produces a union, so its result can go through Extract as well. Two tasks come up again and again: getting rid of the non-string part of a key type, and selecting keys by the way they are written.`,
    `The first one surprises people. For an unknown T, keyof T is string | number | symbol, because all three are legal property keys in JavaScript. Hand such a key to something that wants a string and the compiler refuses. Extract<keyof T, string> keeps the string keys, which is what your code meant.`,
    `The second uses template literal types. A pattern written as \${string}Id between backticks stands for every string that ends in Id, and a literal key is assignable to it if it matches.`
  ],
  analogy: `A keyring holds house keys, a padlock key and a plastic card. For the engraving machine you first take off everything that is not made of metal.`,
  wrongCode: `function describeField<T extends object>(record: T, key: keyof T): string {
  return \`\${key}: \${String(record[key])}\`;
}`,
  compilerError: `index.ts(2,13): error TS2731: Implicit conversion of a 'symbol' to a 'string' will fail at runtime. Consider wrapping this expression in 'String(...)'.`,
  code: `function describeField<T extends object>(record: T, key: Extract<keyof T, string>): string {
  return \`\${key.padEnd(8, ".")} \${String(record[key])}\`;
}

const lighthouse = { name: "Skerry", heightM: 41, manned: false };

console.log(describeField(lighthouse, "name"));
console.log(describeField(lighthouse, "heightM"));`,
  compilerResult: `No errors.`,
  output: `name.... Skerry
heightM. 41`,
  note: `The for...in loop uses the same type: its variable over a T is Extract<keyof T, string>. You have probably seen it in a tooltip already.`,
  mistakes: [
    `Calling String(key) or adding an assertion to silence the symbol error when the parameter type could be tightened once.`,
    `Forgetting that Extract<keyof T, string> on a type with numeric keys drops those keys entirely.`
  ],
  edgeCases: [
    `Pattern matching on key names is only as good as your naming discipline. A property called "paid" ends in id too, but not in Id, because the match is case sensitive.`
  ],
  subsections: [
    {
      heading: `5.1 Keys that follow a naming scheme`,
      level: `advanced`,
      paragraphs: [
        `Component props are a natural candidate: everything that starts with on is a handler. With a template literal as the sieve you can collect these keys, and Pick then turns them back into an object type.`,
        `It is a compile-time match on the declared names. No regular expression runs, and strings that are computed at runtime take no part in it.`
      ],
      analogy: `In the phone book of a company, all extensions of the workshop start with 7. You can print the workshop list without asking who works there.`,
      wrongCode: `interface SliderProps {
  min: number;
  max: number;
  onMove: (value: number) => void;
  onRelease: () => void;
}

type HandlerName = Extract<keyof SliderProps, \`on\${string}\`>;
const names: HandlerName[] = ["onMove", "max"];`,
      compilerError: `index.ts(9,41): error TS2322: Type '"max"' is not assignable to type 'HandlerName'.`,
      code: `interface SliderProps {
  min: number;
  max: number;
  onMove: (value: number) => void;
  onRelease: () => void;
}

type HandlerName = Extract<keyof SliderProps, \`on\${string}\`>;
type SliderHandlers = Pick<SliderProps, HandlerName>;

const handlers: SliderHandlers = {
  onMove: (value) => console.log("moved to", value),
  onRelease: () => console.log("released"),
};

handlers.onMove(30);
handlers.onRelease();`,
      compilerResult: `No errors.`,
      output: `moved to 30
released`,
      note: `A property named "once" would match as well. If that can happen, match on followed by Capitalize<string> instead (it needs TypeScript 4.8 or newer).`
    },
    {
      heading: `5.2 Namespaced strings`,
      level: `advanced`,
      paragraphs: [
        `Permissions, translation keys and message names are often written with a prefix, such as "report:read". When all of them live in one union, a template literal selects a family. Add a new permission to the big union and it joins its family without further work.`,
        `This beats a separate union per prefix as long as the naming scheme is strict. The compiler enforces nothing about the scheme itself, only what you match against.`
      ],
      analogy: `Library shelf marks begin with a letter for the subject. "Everything under H" is an instruction a new colleague can follow on the first day, and next year's books will be included.`,
      wrongCode: `type Permission = "report:read" | "report:export" | "user:invite" | "user:block";
type UserPermission = Extract<Permission, \`user:\${string}\`>;

function requireForUsers(permission: UserPermission): string {
  return \`needs \${permission}\`;
}

requireForUsers("report:export");`,
      compilerError: `index.ts(8,17): error TS2345: Argument of type '"report:export"' is not assignable to parameter of type 'UserPermission'.`,
      code: `type Permission = "report:read" | "report:export" | "user:invite" | "user:block";
type UserPermission = Extract<Permission, \`user:\${string}\`>;

const userLabels: Record<UserPermission, string> = {
  "user:invite": "Invite colleagues",
  "user:block": "Block an account",
};

function isUserPermission(permission: Permission): permission is UserPermission {
  return permission.startsWith("user:");
}

const granted: Permission[] = ["report:read", "user:block"];
console.log(granted.filter(isUserPermission).map((permission) => userLabels[permission]));`,
      compilerResult: `No errors.`,
      output: `[ 'Block an account' ]`,
      note: `The runtime test repeats the prefix from the type. Keep the two next to each other, since nothing links them.`
    }
  ]
};
