import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `A value with a history`,
    task: `Define Tracked<Value> with a current value and a readonly list of earlier ones. Write update(tracked, next), which returns a new object. Use it for a price that changes twice and print the difference between first and current.`,
    hint: `update moves the old current value to the end of the list. Name the literal type of the start object with an annotation.`,
    solution: `interface Tracked<Value> {
  current: Value;
  earlier: readonly Value[];
}

function update<Value>(tracked: Tracked<Value>, next: Value): Tracked<Value> {
  return { current: next, earlier: [...tracked.earlier, tracked.current] };
}

const start: Tracked<number> = { current: 24, earlier: [] };
const price = update(update(start, 26), 31);
console.log(price.earlier, price.current - price.earlier[0]);`,
    expectedOutput: `[ 24, 26 ] 7`
  },
  {
    title: `Localised texts`,
    task: `Define Localised<Content, Language extends string> as an object with one content per language, and a function inLanguage(texts, language). Content may be a string or a list. Missing languages must be a compile error.`,
    hint: `Record<Language, Content> does the main work. For the function, the language can be inferred from the object.`,
    solution: `type Localised<Content, Language extends string> = Readonly<Record<Language, Content>>;

function inLanguage<Content, Language extends string>(texts: Localised<Content, Language>, language: Language): Content {
  return texts[language];
}

const rules: Localised<string[], "en" | "fi"> = {
  en: ["No open fire", "Quiet after ten"],
  fi: ["Ei avotulta", "Hiljaisuus kymmenen jälkeen"],
};

console.log(inLanguage(rules, "en").length);
console.log(inLanguage(rules, "fi")[0]);`,
    expectedOutput: `2
Ei avotulta`
  },
  {
    title: `Find a node`,
    task: `Write a type Outline<Entry> with an entry and optional children, and a function findPath(outline, matches) that returns the entries from the root to the first matching node, or undefined. It must work for outlines of any content.`,
    hint: `Check the node itself first. For the children, call the function recursively and put your own entry in front of a path that was found.`,
    solution: `interface Outline<Entry> {
  entry: Entry;
  children?: readonly Outline<Entry>[];
}

function findPath<Entry>(outline: Outline<Entry>, matches: (entry: Entry) => boolean): Entry[] | undefined {
  if (matches(outline.entry)) return [outline.entry];
  for (const child of outline.children ?? []) {
    const path = findPath(child, matches);
    if (path !== undefined) return [outline.entry, ...path];
  }
  return undefined;
}

const handbook: Outline<string> = {
  entry: "Handbook",
  children: [{ entry: "Safety", children: [{ entry: "Fire" }, { entry: "Water" }] }, { entry: "Prices" }],
};

console.log(findPath(handbook, (title) => title === "Water")?.join(" / "));
console.log(findPath(handbook, (title) => title === "Pets"));`,
    expectedOutput: `Handbook / Safety / Water
undefined`
  },
  {
    title: `Make it strict`,
    task: `Given interface Setting<Value> { value: Value; label: string }, show that a Setting<8 | 10> can be passed to a function which writes 12 into a Setting<number>. Then forbid it with a variance annotation and prove the ban with // @ts-expect-error.`,
    hint: `in out makes the parameter invariant. Put the forbidden call in a function that is never called.`,
    solution: `interface LooseSetting<Value> {
  value: Value;
  label: string;
}
interface StrictSetting<in out Value> {
  value: Value;
  label: string;
}

function raiseLoose(setting: LooseSetting<number>): void {
  setting.value = 12;
}
function raiseStrict(setting: StrictSetting<number>): void {
  setting.value = 12;
}

const opening: LooseSetting<8 | 10> = { value: 8, label: "opens at" };
raiseLoose(opening);
console.log(opening.label, opening.value);

export function mustNotCompile(setting: StrictSetting<8 | 10>): void {
  // @ts-expect-error 8 | 10 is not exactly number
  raiseStrict(setting);
}`,
    expectedOutput: `opens at 12`
  }
];
