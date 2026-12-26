import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Literals as function arguments`,
  level: `advanced`,
  paragraphs: [
    `When you pass a literal to a generic function, the compiler must decide again whether to keep it. Two things have an influence: the constraint of the type parameter and the position of the type parameter in the result.`,
    `If the constraint includes a primitive type, as in T extends string, the literal type is kept. The author has shown an interest in text, so the exact text is considered relevant. Without a constraint, T is widened as soon as it appears nested in the result, for example in { value: T } or T[].`,
    `So a function author can often give the callers precise types with a single word in the signature. Callers do not have to do anything.`
  ],
  analogy: `Tell a tailor "some fabric" and he writes "fabric" on the order. Ask him "which colour?" and he writes down "moss green".`,
  wrongCode: `function column<T>(name: T): { name: T; width: number } {
  return { name, width: 12 };
}

const title = column("title");
const name: "title" = title.name;`,
  compilerError: `index.ts(6,7): error TS2322: Type 'string' is not assignable to type '"title"'.`,
  code: `function column<T extends string>(name: T): { name: T; width: number } {
  return { name, width: Math.max(12, name.length) };
}

const title = column("title");
const catalogueNumber = column("catalogue number");

const name: "title" = title.name;
console.log(name, title.width);
console.log(catalogueNumber.name, catalogueNumber.width);`,
  compilerResult: `No errors.`,
  output: `title 12
catalogue number 16`,
  note: `If a caller wants the wide type after all, column<string>("title") does it.`,
  mistakes: [
    `Asking every caller to write as const, although a constraint in the function would be enough.`,
    `Adding T extends string to a function that never uses the exact type. It only makes hover texts longer.`
  ],
  edgeCases: [
    `The constraint affects literals written in the call. An argument that is already typed as string stays string.`
  ],
  subsections: [
    {
      heading: `3.1 Lists of literals`,
      level: `advanced`,
      paragraphs: [
        `For an array parameter the constraint belongs on the element: items: T[] with T extends string. The result is a union of the words in the call. The order and the length are lost, but in many cases the union is all you need.`,
        `This is enough for a function that builds a set of flags, a menu or a picker, and checks later calls against the given names.`
      ],
      analogy: `On the door of the climbing hall there is a list of the ropes that may be used today. In what order they were written down interests nobody.`,
      wrongCode: `function createPicker<T extends string>(options: T[]) {
  return { choose: (option: T) => \`chosen: \${option}\`, count: options.length };
}

const dyes = createPicker(["indigo", "weld", "cochineal"]);
dyes.choose("saffron");`,
      compilerError: `index.ts(6,13): error TS2345: Argument of type '"saffron"' is not assignable to parameter of type '"indigo" | "weld" | "cochineal"'.`,
      code: `function createPicker<T extends string>(options: T[]) {
  return { choose: (option: T) => \`chosen: \${option}\`, count: options.length };
}

const dyes = createPicker(["indigo", "weld", "cochineal"]);
console.log(dyes.choose("weld"));
console.log(dyes.count);`,
      compilerResult: `No errors.`,
      output: `chosen: weld
3`,
      note: `If the options come from a variable declared earlier as string[], T is string and every choice is accepted. The words have to be in the call, or in an as const array with a readonly parameter.`
    },
    {
      heading: `3.2 Literals inside an object argument`,
      level: `advanced`,
      paragraphs: [
        `For objects the constraint has to reach the values. With T extends Record<string, string> the property names are kept, but the values are widened. A second type parameter for the values changes this: V extends string together with T extends Record<string, V>.`,
        `This trick was the standard before TypeScript 5.0, and you will find it in many libraries. V looks superfluous, as it is not used anywhere else. Its only job is to tell the compiler that the values matter as literals.`
      ],
      analogy: `The customs officer first writes "three boxes with labels". Only when the form has a separate line for the label texts does he write those down as well.`,
      wrongCode: `function defineIcons<T extends Record<string, string>>(icons: T): T {
  return icons;
}

const icons = defineIcons({ save: "disk", undo: "arrow" });
const save: "disk" = icons.save;`,
      compilerError: `index.ts(6,7): error TS2322: Type 'string' is not assignable to type '"disk"'.`,
      code: `function defineIcons<V extends string, T extends Record<string, V>>(icons: T): T {
  return icons;
}

const icons = defineIcons({ save: "disk", undo: "arrow" });
const save: "disk" = icons.save;

console.log(save, Object.keys(icons));`,
      compilerResult: `No errors.`,
      output: `disk [ 'save', 'undo' ]`,
      note: `In a project with TypeScript 5.0 or newer, take the const type parameter from the next topic. It says directly what you mean.`
    }
  ]
};
