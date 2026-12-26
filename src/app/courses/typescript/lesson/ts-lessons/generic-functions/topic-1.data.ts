import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. The syntax in every kind of function`,
  level: `beginner`,
  paragraphs: [
    `Type parameters sit directly in front of the parameter list. For a function declaration that means after the name, for an anonymous function expression after the keyword function, for an arrow function before the opening parenthesis, and for a method after the method name. One rule covers all four: brackets touch the parentheses.`,
    `From that point on, the names can be used in the parameters, in the return type and inside the body. They are not visible outside. Two functions in the same file can both use T without having anything to do with each other.`,
    `Default to inferring the return type while you experiment, then write it down for anything you export. With generics an explicit return type is more than documentation: it is a promise the compiler checks the body against, for every possible type.`
  ],
  analogy: `A concert ticket has the seat printed in the same corner whether it was bought online, at the box office or from a machine. Once you know the corner, any ticket is readable.`,
  wrongCode: `function everyNth(items: Item[], step: number): Item[] {
  return items.filter((_, index) => index % step === 0);
}

console.log(everyNth(["Fri", "Sat", "Sun"], 2));`,
  compilerError: `index.ts(1,26): error TS2304: Cannot find name 'Item'.
index.ts(1,49): error TS2304: Cannot find name 'Item'.`,
  code: `function everyNth<Item>(items: Item[], step: number): Item[] {
  return items.filter((_, index) => index % step === 0);
}

const reversed = function <Item>(items: Item[]): Item[] {
  return [...items].reverse();
};

const nights = ["Thu", "Fri", "Sat", "Sun"];
console.log(everyNth(nights, 2).join(" "));
console.log(reversed([1, 2, 3]).join(" "));`,
  compilerResult: `No errors.`,
  output: `Thu Sat
3 2 1`,
  note: `Forgetting the declaration gives TS2304, "Cannot find name 'Item'". The compiler takes Item for a type you should have defined or imported.`,
  mistakes: [
    `Putting the brackets in front of the name, as Java does. In TypeScript they belong after it.`,
    `Reusing the name of a real type, such as function wrap<String>(...). Inside that function, String is now a blank and no longer the built-in.`
  ],
  edgeCases: [
    `Function declarations are hoisted and generic ones are no exception, while the arrow and expression forms must be defined before the line that calls them runs.`
  ],
  subsections: [
    {
      heading: `1.1 Arrow functions and the .tsx trap`,
      level: `beginner`,
      paragraphs: [
        `A generic arrow function has the brackets at the very start: const only = <T>(value: T) => [value]. In a .ts file this is unambiguous. In a .tsx file the parser reads <T> as the start of a JSX element and reports a confusing syntax error.`,
        `The usual workaround is a trailing comma, <T,>(value: T) => ..., which no JSX element can contain. It looks like a typo and is valid in .ts files too, so you will run into it in shared code.`
      ],
      analogy: `In some towns a road sign with a P means parking, in others it means the police station. A small extra symbol below it settles the matter.`,
      wrongCode: `const toSet = <Genre>(genres: Genre[]): Set<Genre> => new Set(genres);

const lineup = toSet(["folk", "jazz", "folk"]);
lineup.has(3);`,
      compilerError: `index.ts(4,12): error TS2345: Argument of type 'number' is not assignable to parameter of type 'string'.`,
      code: `const toSet = <Genre,>(genres: Genre[]): Set<Genre> => new Set(genres);

const lineup = toSet(["folk", "jazz", "folk"]);
const stages = toSet([1, 2, 2]);

console.log(lineup.size, lineup.has("jazz"));
console.log([...stages].reduce((sum, stage) => sum + stage, 0));`,
      compilerResult: `No errors.`,
      output: `2 true
3`,
      note: `If a formatter removes the comma from your .tsx file, switch to a function declaration. It never has this problem.`
    },
    {
      heading: `1.2 Methods in object literals`,
      level: `intermediate`,
      paragraphs: [
        `Helper objects often group functions under one name. Each method can be generic on its own, using the method shorthand with the brackets after the name. The object itself is not generic, so you create it once and every call picks its own type.`,
        `That is a useful pattern when a few helpers share a prefix or some private state, and a class would be too much.`
      ],
      analogy: `A post office counter offers weighing, stamping and tracking. The counter exists once, yet each service is performed on whatever you put down in front of it.`,
      wrongCode: `const listTools = {
  without<Entry>(entries: Entry[], unwanted: Entry): Entry[] {
    return entries.filter((entry) => entry !== unwanted);
  },
};

listTools.without([101, 102, 103], "102");`,
      compilerError: `index.ts(7,36): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
      code: `const listTools = {
  without<Entry>(entries: Entry[], unwanted: Entry): Entry[] {
    return entries.filter((entry) => entry !== unwanted);
  },
  insertAfter<Entry>(entries: Entry[], anchor: Entry, added: Entry): Entry[] {
    const at = entries.indexOf(anchor);
    return at < 0 ? [...entries, added] : [...entries.slice(0, at + 1), added, ...entries.slice(at + 1)];
  },
};

console.log(listTools.without([101, 102, 103], 102));
console.log(listTools.insertAfter(["soundcheck", "doors"], "soundcheck", "dinner"));`,
      compilerResult: `No errors.`,
      output: `[ 101, 103 ]
[ 'soundcheck', 'dinner', 'doors' ]`,
      note: `without compares by identity. Two objects with the same content are different entries, whatever the types say.`
    }
  ]
};
