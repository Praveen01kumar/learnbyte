import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A sign-up board for a puppet workshop`,
  description: [
    `The board has a form, a list with remove buttons, and a counter somewhere else on the page. Everything from the lesson appears once: elements fetched with a class check, a form turned into a typed object at the border, delegation for the list, a custom event in the global map to inform the counter, and one signal that shuts the whole thing down.`,
    `Because this jsdom does not know the signal option, the helper listen removes the listener itself when the signal aborts. In a browser project you would pass { signal } and shorten it to one line. The last lines play the user: two valid entries, one bad one, one removal, and a click after closing.`
  ],
  code: `// file: index.html
<!doctype html>
<body>
  <form id="signup"><input name="child"><input name="age" type="number"><button>Add</button></form>
  <ul id="children"></ul>
  <output id="free"></output>
</body>
// file: board.ts
interface Child {
  child: string;
  age: number;
}

declare global {
  interface HTMLElementEventMap {
    "places-changed": CustomEvent<{ taken: number }>;
  }
}

export function need<E extends Element>(selector: string, kind: new () => E): E {
  const found = document.querySelector(selector);
  if (found instanceof kind) return found;
  throw new Error(\`\${selector} is not a \${kind.name}\`);
}

function listen<K extends keyof HTMLElementEventMap>(
  element: HTMLElement,
  name: K,
  handler: (event: HTMLElementEventMap[K]) => void,
  signal: AbortSignal,
): void {
  element.addEventListener(name, handler);
  signal.addEventListener("abort", () => element.removeEventListener(name, handler), { once: true });
}

function parseChild(data: FormData): Child | string {
  const child = data.get("child");
  const age = data.get("age");
  if (typeof child !== "string" || child.trim() === "") return "a name is needed";
  if (typeof age !== "string" || !(Number(age) >= 6)) return \`\${child.trim()} has to be 6 or older\`;
  return { child: child.trim(), age: Number(age) };
}

export function mountBoard(places: number): () => void {
  const form = need("#signup", HTMLFormElement);
  const list = need("#children", HTMLUListElement);
  const free = need("#free", HTMLOutputElement);
  const controller = new AbortController();
  const { signal } = controller;

  const announce = (): void => {
    const detail = { taken: list.children.length };
    list.dispatchEvent(new CustomEvent("places-changed", { detail, bubbles: true }));
  };

  listen(form, "submit", (event) => {
    event.preventDefault();
    const entry = parseChild(new FormData(form));
    if (typeof entry === "string") return console.log("rejected:", entry);
    const row = document.createElement("li");
    const remove = document.createElement("button");
    remove.textContent = "x";
    row.append(\`\${entry.child} (\${entry.age})\`, remove);
    list.append(row);
    announce();
  }, signal);

  listen(list, "click", (event) => {
    if (!(event.target instanceof Element)) return;
    const row = event.target.closest("button")?.closest("li");
    if (!row) return;
    row.remove();
    announce();
  }, signal);

  listen(document.body, "places-changed", ({ detail }) => {
    free.value = \`\${places - detail.taken} places left\`;
    console.log(free.value);
  }, signal);

  return () => controller.abort();
}
// file: index.ts
import { mountBoard, need } from "./board.js";

const close = mountBoard(12);
const form = need("#signup", HTMLFormElement);
const [child, age] = form.querySelectorAll("input");

function signUp(name: string, years: string): void {
  if (!child || !age) return;
  child.value = name;
  age.value = years;
  form.querySelector("button")?.click();
}

signUp("Pim", "8");
signUp("Noor", "11");
signUp("Baby Jo", "2");
document.querySelector("li")?.querySelector("button")?.click();
close();
document.querySelector("li")?.querySelector("button")?.click();
console.log("rows still shown:", document.querySelectorAll("li").length);`,
  compilerResult: `No errors.`,
  output: `11 places left
10 places left
rejected: Baby Jo has to be 6 or older
11 places left
rows still shown: 1`
};
