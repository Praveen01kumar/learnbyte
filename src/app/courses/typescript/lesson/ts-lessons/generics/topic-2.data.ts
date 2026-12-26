import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Reading generic code without fear`,
  level: `beginner`,
  paragraphs: [
    `There are two moments to keep apart. The declaration introduces a type parameter, the use supplies a type argument. It is the same relationship as between a function parameter and the argument you pass, one level up.`,
    `For functions you rarely see the type argument, because the compiler reads it from the values. For a generic type there are no values to look at. When you annotate a variable with such a type, you write the argument yourself.`,
    `Reading works by substitution. Take Shelf<string>, open the declaration, and replace the parameter with string everywhere. What you get is an ordinary object type without any brackets, and that is also how the checker treats it.`
  ],
  analogy: `A recipe says "add the fish, fry the fish for four minutes". Decide that tonight the fish is trout, read the recipe again, and every sentence is about trout.`,
  wrongCode: `interface Shelf<Product> {
  label: string;
  products: Product[];
}

const oils: Shelf = { label: "A3", products: ["olive", "sesame"] };`,
  compilerError: `index.ts(6,13): error TS2314: Generic type 'Shelf<Product>' requires 1 type argument(s).`,
  code: `interface Shelf<Product> {
  label: string;
  products: Product[];
}

const oils: Shelf<string> = { label: "A3", products: ["olive", "sesame"] };
const weights: Shelf<number> = { label: "B1", products: [250, 500, 1000] };

console.log(\`\${oils.label}: \${oils.products.join(" and ")}\`);
console.log(\`\${weights.label}: \${weights.products.reduce((sum, grams) => sum + grams, 0)} g\`);`,
  compilerResult: `No errors.`,
  output: `A3: olive and sesame
B1: 1750 g`,
  note: `TS2314 means you used a generic type without its arguments. The message counts them for you: "requires 1 type argument(s)".`,
  mistakes: [
    `Mixing up Shelf and Shelf<string>. The first is a template, not a type you can give to a variable.`,
    `Skipping the angle brackets when reading a signature. They tell you how many blanks there are, and everything after them only makes sense once you know that.`
  ],
  edgeCases: [
    `Shelf<string> and Shelf<number> do not fit each other. The checker compares their products arrays and finds string where number is required.`
  ],
  subsections: [
    {
      heading: `2.1 Templates you already use: Map and Promise`,
      level: `beginner`,
      paragraphs: [
        `Library types become much easier once you read them as templates with blanks. Map<K, V> has two: the keys and the values. Promise<T> has one: what you get after await. Array<T> is the long spelling of T[].`,
        `The blanks explain the return types of their methods. A map from string to number has a get method that returns number | undefined, because the declaration in the library file says V | undefined. No special rule about maps is involved.`
      ],
      analogy: `A dictionary on a shelf says "Portuguese to Finnish" on its spine. You know which language to look up and which one to expect before you open it.`,
      wrongCode: `const stockByCode = new Map([["TX-1", 40], ["TX-2", 0]]);
const left: number = stockByCode.get("TX-1");`,
      compilerError: `index.ts(2,7): error TS2322: Type 'number | undefined' is not assignable to type 'number'.
  Type 'undefined' is not assignable to type 'number'.`,
      code: `const stockByCode = new Map([["TX-1", 40], ["TX-2", 0]]);

async function reserve(code: string, amount: number): Promise<string> {
  const left = stockByCode.get(code) ?? 0;
  if (left < amount) return \`\${code}: only \${left} left\`;
  stockByCode.set(code, left - amount);
  return \`\${code}: reserved \${amount}\`;
}

console.log(await reserve("TX-1", 5));
console.log(await reserve("TX-2", 1));
console.log(stockByCode.get("TX-1"));`,
      compilerResult: `No errors.`,
      output: `TX-1: reserved 5
TX-2: only 0 left
35`,
      note: `Jump to the definition of Map in your editor once. The interface is short, and reading it teaches more about generics than most tutorials.`
    },
    {
      heading: `2.2 Saying a signature out loud`,
      level: `intermediate`,
      paragraphs: [
        `Dense signatures scare people because they try to take them in at a glance. Read them in three passes. First the brackets: which blanks are there? Then the parameters: where does each blank get its value? Last the return type: which blanks come back out?`,
        `Take <Item, Label>(items: Item[], toLabel: (item: Item) => Label): Label[]. There are two blanks. Item is learned from the array, and the callback receives one of those. Label is whatever the callback returns. You get back a list of those. Without seeing the body you already know that this function converts every element.`
      ],
      analogy: `Assembly instructions look like chaos until you do what the first page says: lay out the parts, count them, and only then look at which part goes where.`,
      wrongCode: `function labelAll<Item, Label>(items: Item[], toLabel: (item: Item) => Label): Label[] {
  return items.map(toLabel);
}

const stops = [{ stop: "Harbour", minutes: 4 }, { stop: "Museum", minutes: 11 }];
const signs: string[] = labelAll(stops, (stop) => stop.minutes);`,
      compilerError: `index.ts(6,7): error TS2322: Type 'number[]' is not assignable to type 'string[]'.
  Type 'number' is not assignable to type 'string'.`,
      code: `function labelAll<Item, Label>(items: Item[], toLabel: (item: Item) => Label): Label[] {
  return items.map(toLabel);
}

const stops = [{ stop: "Harbour", minutes: 4 }, { stop: "Museum", minutes: 11 }];
const signs = labelAll(stops, (stop) => \`\${stop.stop} in \${stop.minutes} min\`);
const waits = labelAll(stops, (stop) => stop.minutes);

console.log(signs.join(" | "));
console.log(Math.max(...waits));`,
      compilerResult: `No errors.`,
      output: `Harbour in 4 min | Museum in 11 min
11`,
      note: `Pretend the names are concrete words. "A list of items and a way to turn an item into a label gives a list of labels" is a full sentence, and the signature says nothing else.`
    }
  ]
};
