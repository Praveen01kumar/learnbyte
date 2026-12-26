import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Typed message catalogue`,
  description: [
    `Translation files are full of placeholders such as {name}, and forgetting to pass one shows up as a raw brace on a customer's screen. This mini-project makes the placeholders part of the type. The catalogue is a plain const object. From it the types derive the message keys, cut the placeholder names out of each text, and build the exact values object that a given message needs.`,
    `Every operator from the lesson has a part: typeof and keyof for the keys, an indexed access for the text, a recursive conditional type with infer for the names, and a mapped type for the values. The implementation is a single replace call plus one assertion, needed because the compiler cannot look inside the still generic argument list.`,
    `Try removing seats from the second call, or adding a placeholder to a message. The call that no longer fits is flagged immediately.`
  ],
  code: `const catalogue = {
  welcome: "Welcome back, {name}!",
  booked: "{name} booked {seats} seats for {film}.",
  closed: "The box office is closed.",
} as const;

type Catalogue = typeof catalogue;
type MessageKey = keyof Catalogue;

// "{name} booked {seats}" -> "name" | "seats"
type Placeholder<Text> =
  Text extends \`\${string}{\${infer Name}}\${infer Rest}\` ? Name | Placeholder<Rest> : never;

type MessageValues<Key extends MessageKey> = {
  [Name in Placeholder<Catalogue[Key]>]: string | number;
};

// messages without placeholders take no second argument
type MessageArgs<Key extends MessageKey> =
  [Placeholder<Catalogue[Key]>] extends [never] ? [] : [values: MessageValues<Key>];

function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\\{(\\w+)\\}/g, (_match, name: string) => String(values[name]));
}

function message<Key extends MessageKey>(key: Key, ...args: MessageArgs<Key>): string {
  const [values] = args as [Record<string, string | number>?];
  return fill(catalogue[key], values ?? {});
}

console.log(message("welcome", { name: "Ilse" }));
console.log(message("booked", { name: "Omar", seats: 3, film: "Low Tide" }));
console.log(message("closed"));

const isEveryKeyListed: Record<MessageKey, number> = { welcome: 1, booked: 3, closed: 0 };
for (const [key, count] of Object.entries(isEveryKeyListed)) {
  console.log(\`\${key} has \${count} placeholder(s)\`);
}`,
  compilerResult: `No errors.`,
  output: `Welcome back, Ilse!
Omar booked 3 seats for Low Tide.
The box office is closed.
welcome has 1 placeholder(s)
booked has 3 placeholder(s)
closed has 0 placeholder(s)`
};
