import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Fetch several required tags at once`,
    task: `Write requireTags(root, tags) that takes an element and a list of tag names, looks up the first match for each and returns an object whose keys are the tags and whose values have the right element classes. Throw if one is missing. Build a small figure element to try it.`,
    hint: `The result type is { [K in Tag]: HTMLElementTagNameMap[K] }. You will need one assertion when filling the object; keep it inside the function.`,
    solution: `function requireTags<Tag extends keyof HTMLElementTagNameMap>(
  root: ParentNode,
  tags: readonly Tag[],
): { [K in Tag]: HTMLElementTagNameMap[K] } {
  const found: Partial<{ [K in Tag]: HTMLElementTagNameMap[K] }> = {};
  for (const tag of tags) {
    const element = root.querySelector(tag);
    if (!element) throw new Error(\`<\${tag}> is missing\`);
    found[tag] = element;
  }
  return found as { [K in Tag]: HTMLElementTagNameMap[K] };
}

const figure = document.createElement("figure");
figure.innerHTML = '<img alt="Owl at dusk"><figcaption>Owl</figcaption>';

const { img, figcaption } = requireTags(figure, ["img", "figcaption"]);
console.log(img.alt, "|", figcaption.textContent);`,
    expectedOutput: `Owl at dusk | Owl`
  },
  {
    title: `A keyboard shortcut table`,
    task: `Write bindShortcuts(element, table) where table maps strings such as "ctrl+s" or "escape" to functions. Listen for keydown, build the same kind of string from the event, run the function if there is one and prevent the default action. Print whether the default was prevented.`,
    hint: `dispatchEvent returns false when a cancelable event was prevented. Build the key with event.ctrlKey and event.key.toLowerCase().`,
    solution: `type ShortcutTable = Record<string, (() => void) | undefined>;

function bindShortcuts(element: HTMLElement, table: ShortcutTable): void {
  element.addEventListener("keydown", (event) => {
    const combination = (event.ctrlKey ? "ctrl+" : "") + event.key.toLowerCase();
    const action = table[combination];
    if (!action) return;
    event.preventDefault();
    action();
  });
}

const editor = document.createElement("div");
bindShortcuts(editor, {
  "ctrl+s": () => console.log("saved"),
  escape: () => console.log("menu closed"),
});

const press = (key: string, ctrlKey = false): boolean =>
  editor.dispatchEvent(new KeyboardEvent("keydown", { key, ctrlKey, cancelable: true }));
console.log(press("S", true));
console.log(press("Escape"));
console.log(press("s"));`,
    expectedOutput: `saved
false
menu closed
false
true`
  },
  {
    title: `A form reader driven by a description`,
    task: `Write readForm(data, fields) where fields maps names to "text", "number" or "flag". The result type must follow the description: string, number or boolean. Missing texts become "", bad numbers become NaN, and a flag is true when the field is present.`,
    hint: `Map the kinds to types with a small interface, then use a mapped type over the description. The parameter must be inferred with its literal values, so declare the type parameter as const Fields (TypeScript 5.0) or constrain it to the union of kinds.`,
    solution: `interface KindTypes {
  text: string;
  number: number;
  flag: boolean;
}
type Fields = Record<string, keyof KindTypes>;
type Values<F extends Fields> = { [Name in keyof F]: KindTypes[F[Name]] };

function readForm<F extends Fields>(data: FormData, fields: F): Values<F> {
  const values: Record<string, string | number | boolean> = {};
  for (const [name, kind] of Object.entries(fields)) {
    const raw = data.get(name);
    const text = typeof raw === "string" ? raw : "";
    values[name] = kind === "flag" ? raw !== null : kind === "number" ? Number(text || NaN) : text;
  }
  return values as Values<F>;
}

const data = new FormData();
data.set("driver", "Ilse");
data.set("spareSeats", "3");

const ride = readForm(data, { driver: "text", spareSeats: "number", smoking: "flag" });
console.log(ride.driver.toUpperCase(), ride.spareSeats + 1, ride.smoking);`,
    expectedOutput: `ILSE 4 false`
  },
  {
    title: `Wait for one event`,
    task: `Write nextEvent(element, name) that returns a promise for the next event of that name, with the exact event type for known names. Print the coordinates of a simulated click.`,
    hint: `Resolve inside a listener added with { once: true }. The promise type uses the same lookup as the library.`,
    solution: `function nextEvent<K extends keyof HTMLElementEventMap>(
  element: HTMLElement,
  name: K,
): Promise<HTMLElementEventMap[K]> {
  return new Promise((resolve) => {
    element.addEventListener(name, (event) => resolve(event), { once: true });
  });
}

const chart = document.createElement("canvas");
nextEvent(chart, "click").then((event) => {
  console.log(\`first click at \${event.clientX},\${event.clientY}\`);
});
chart.dispatchEvent(new MouseEvent("click", { clientX: 30, clientY: 12 }));
chart.dispatchEvent(new MouseEvent("click", { clientX: 99, clientY: 99 }));`,
    expectedOutput: `first click at 30,12`
  }
];
