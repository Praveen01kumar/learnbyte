import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Weekday headings`,
    task: `Create a union of three lower case weekdays and a Record that maps the capitalised version of each to a number of opening hours. Print all entries.`,
    hint: `Record<Capitalize<Weekday>, number> gives you the keys. No mapped type is needed.`,
    solution: `type Weekday = "monday" | "tuesday" | "friday";

const openingHours: Record<Capitalize<Weekday>, number> = {
  Monday: 8,
  Tuesday: 8,
  Friday: 5,
};

for (const [day, hours] of Object.entries(openingHours)) {
  console.log(\`\${day}: \${hours}h\`);
}`,
    expectedOutput: `Monday: 8h
Tuesday: 8h
Friday: 5h`
  },
  {
    title: `Question methods`,
    task: `Write a type FlagsOf<T> that turns every boolean property of T into a method with an is prefix, so visible becomes isVisible(): boolean. Leave out properties of other types. Implement it by hand for one object and print two results.`,
    hint: `Put a conditional type in the as clause: T[K] extends boolean gives the new name, otherwise never.`,
    solution: `type FlagsOf<T> = {
  [K in keyof T as T[K] extends boolean ? \`is\${Capitalize<string & K>}\` : never]: () => boolean;
};

interface Poster {
  title: string;
  visible: boolean;
  soldOut: boolean;
}

const poster: Poster = { title: "Jazz night", visible: true, soldOut: false };
const flags: FlagsOf<Poster> = {
  isVisible: () => poster.visible,
  isSoldOut: () => poster.soldOut,
};

console.log(flags.isVisible(), flags.isSoldOut());`,
    expectedOutput: `true false`
  },
  {
    title: `Title case for a whole phrase`,
    task: `Build a type Words<S> that capitalises every word of a space-separated phrase, and a function titleCase that does the same at runtime with a matching return type. Test it on "slow cooked beans".`,
    hint: `Split with infer at the first space, capitalise the first part, recurse on the second. At runtime split, map and join.`,
    solution: `type Words<S extends string> = S extends \`\${infer First} \${infer Rest}\`
  ? \`\${Capitalize<First>} \${Words<Rest>}\`
  : Capitalize<S>;

function titleCase<S extends string>(phrase: S): Words<S> {
  return phrase
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ") as Words<S>;
}

const dish: "Slow Cooked Beans" = titleCase("slow cooked beans");
console.log(dish);`,
    expectedOutput: `Slow Cooked Beans`
  },
  {
    title: `Watchable record`,
    task: `Write watch(target, handlers) where handlers may contain on<Key>Change methods for the properties of target, each receiving the new value. Return an update function that sets one property and calls the matching handler.`,
    hint: `The type is a mapped type with on\${Capitalize<string & K>}Change. Make update generic in K extends string & keyof T, and annotate the handlers with ChangeHandlers<typeof target> so that their parameters get types.`,
    solution: `type ChangeHandlers<T> = {
  [K in keyof T as \`on\${Capitalize<string & K>}Change\`]?: (value: T[K]) => void;
};

function watch<T extends object>(target: T, handlers: ChangeHandlers<T>) {
  return <K extends string & keyof T>(key: K, value: T[K]): void => {
    target[key] = value;
    const name = \`on\${key.charAt(0).toUpperCase()}\${key.slice(1)}Change\`;
    const table = handlers as Record<string, ((value: T[K]) => void) | undefined>;
    table[name]?.(value);
  };
}

const lamp = { colour: "amber", level: 2 };
const handlers: ChangeHandlers<typeof lamp> = {
  onLevelChange: (level) => console.log("level is now", level.toFixed(1)),
};
const update = watch(lamp, handlers);

update("level", 5);
update("colour", "blue");
console.log(lamp);`,
    expectedOutput: `level is now 5.0
{ colour: 'blue', level: 5 }`
  }
];
