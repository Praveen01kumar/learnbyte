import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. What the DOM library already knows about your page`,
  level: `beginner`,
  paragraphs: [
    `All browser types come from one declaration file, lib.dom.d.ts, which ships with the compiler. It is generated from the same machine-readable descriptions that browser vendors use for the standards, which is why its names match the documentation so well. If your tsconfig has no lib option, it is loaded automatically. As soon as you write a lib list yourself, DOM has to be in it, and DOM.Iterable too if you want to loop over a NodeList or a FormData with for...of (in TypeScript 5.0 that is a separate entry).`,
    `Inside that file sits an interface called HTMLElementTagNameMap. It is a plain lookup table: the key "input" has the type HTMLInputElement, "canvas" has HTMLCanvasElement, and so on. The first overload of querySelector accepts a key of that table and returns the matching class. The same table drives createElement, closest and querySelectorAll.`,
    `Every one of the searching methods adds null to its result, because the element might not be there. That is not pessimism. Scripts run on more than one page, and markup gets edited by people who never read your code.`
  ],
  analogy: `A printed phone directory tells you what a plumber does and what a dentist does. It cannot tell you whether there is a dentist in the village you are driving through. You have to look out of the window for that.`,
  wrongCode: `const heading = document.querySelector("h1");
heading.textContent = "Karaoke Thursday";

const field = document.querySelector(".singer-name");
console.log(field?.value);`,
  compilerError: `index.ts(2,1): error TS18047: 'heading' is possibly 'null'.
index.ts(5,20): error TS2339: Property 'value' does not exist on type 'Element'.`,
  code: `// file: index.html
<!doctype html>
<body>
  <h1>Karaoke</h1>
  <input class="singer-name" value="Odile">
</body>
// file: index.ts
const heading = document.querySelector("h1");
const singer = document.querySelector("input");
const banner = document.querySelector("dialog");

if (heading && singer) {
  heading.textContent = \`Next up: \${singer.value}\`;
  console.log(heading.textContent, heading.tagName);
}
console.log(banner === null ? "no dialog on this page" : "dialog found");`,
  compilerResult: `No errors.`,
  output: `Next up: Odile H1
no dialog on this page`,
  note: `Tag names in a selector are lower case in the table, while the tagName property gives you upper case for HTML elements. Compare against "H1", not "h1".`,
  mistakes: [
    `Adding ! after every query to silence the null error. The lesson on the non-null assertion operator shows what that costs you half a year later.`,
    `Setting lib to ["ES2022"] in a browser project and then wondering why document cannot be found. A lib list replaces the default one.`,
    `Fixing a missing property by asserting HTMLInputElement without looking at the HTML. The compiler believes you, the browser does not.`
  ],
  edgeCases: [
    `Each query walks the document. One lookup is cheap, a lookup inside an event that fires on every mouse move is not. Look elements up once and keep them in a const.`
  ],
  subsections: [
    {
      heading: `1.1 A type argument is a claim, a class is a check`,
      level: `beginner`,
      paragraphs: [
        `The table only helps if the whole selector is a tag name. For "#ticket-code" or "input.wide" the compiler does not take the string apart; it answers Element | null. You can write querySelector<HTMLInputElement>("#ticket-code") and get the type you want, but look at what you did: nothing on the page was inspected. It is an assertion in the shape of a generic call.`,
        `A small helper turns the claim into evidence. It takes the class itself as an argument, since element classes are real values in the browser, and tests the result with instanceof. The type parameter is then inferred from the class, and you never write it by hand.`
      ],
      analogy: `Writing "fragile" on a parcel does not make it glass. Lifting the lid does settle the matter, and it takes three seconds.`,
      wrongCode: `// file: index.html
<!doctype html>
<body><span id="ticket-code">R-19</span></body>
// file: index.ts
const code = document.querySelector<HTMLInputElement>("#ticket-code");
if (code) {
  console.log(code.value.trim());
}`,
      compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'trim')`,
      code: `// file: index.html
<!doctype html>
<body>
  <form id="skates"><input id="shoe-size" value="41"></form>
  <span id="deposit">15</span>
</body>
// file: index.ts
function need<E extends Element>(selector: string, kind: new () => E, root: ParentNode = document): E {
  const found = root.querySelector(selector);
  if (found instanceof kind) return found;
  const actual = found ? found.tagName.toLowerCase() : "nothing";
  throw new Error(\`\${selector}: expected \${kind.name}, found \${actual}\`);
}

console.log(need("#shoe-size", HTMLInputElement).value);
try {
  console.log(need("#deposit", HTMLInputElement).value);
} catch (error) {
  console.log(error instanceof Error ? error.message : "failed");
}`,
      compilerResult: `No errors. The first call returns HTMLInputElement without a type argument.`,
      output: `41
#deposit: expected HTMLInputElement, found span`,
      note: `The parameter root has the type ParentNode, the interface shared by documents, fragments and elements. That lets you search inside one widget instead of the whole page.`
    },
    {
      heading: `1.2 The class tree behind an element`,
      level: `beginner`,
      paragraphs: [
        `Elements inherit in layers. Node is anything in the tree, including text and comments. Element adds attributes, classList and closest. HTMLElement adds dataset, focus, hidden and style. The specific classes at the bottom add what is special about them, such as value or checked. SVG elements branch off at Element and never pass through HTMLElement.`,
        `When you see "Property 'value' does not exist on type 'HTMLElement'", you are standing one layer too high. The cure is to go down a layer with instanceof, and TypeScript narrows with you.`
      ],
      analogy: `Everybody in a hospital has a badge. Only staff badges open the office doors, and only a pharmacist's badge opens the medicine cabinet. Knowing that somebody has a badge tells you little about which doors work.`,
      diagram: `Node ── Text, Comment
 └─ Element ── SVGElement ── SVGPathElement ...
     └─ HTMLElement
         ├─ HTMLInputElement     value, checked, valueAsNumber
         ├─ HTMLSelectElement    value, selectedOptions
         └─ HTMLDivElement       (nothing you will miss)`,
      wrongCode: `const rounds = document.getElementById("rounds");
if (rounds) {
  console.log(rounds.value);
}`,
      compilerError: `index.ts(3,22): error TS2339: Property 'value' does not exist on type 'HTMLElement'.`,
      code: `// file: index.html
<!doctype html>
<body><main>
  <input id="seeded" type="checkbox" checked>
  <select id="format"><option>knockout</option><option selected>league</option></select>
  <textarea id="notes">bring paddles</textarea>
  <p id="hint">All fields optional</p>
</main></body>
// file: index.ts
function readControl(element: Element): string | boolean | undefined {
  if (element instanceof HTMLInputElement) {
    return element.type === "checkbox" ? element.checked : element.value;
  }
  if (element instanceof HTMLSelectElement || element instanceof HTMLTextAreaElement) {
    return element.value;
  }
  return undefined;
}

for (const element of document.querySelector("main")?.children ?? []) {
  console.log(element.id, "->", readControl(element));
}`,
      compilerResult: `No errors.`,
      output: `seeded -> true
format -> league
notes -> bring paddles
hint -> undefined`,
      note: `Element classes belong to a window. An element from an iframe fails instanceof HTMLInputElement of the outer page, although it is an input. Compare tagName in that rare case.`
    },
    {
      heading: `1.3 Lists that are not arrays, and lists that move`,
      level: `intermediate`,
      paragraphs: [
        `querySelectorAll gives you NodeListOf<HTMLLIElement> for "li". It has forEach, a length and an index, but no map or filter, and the compiler tells you so. Convert it with Array.from or a spread and you get an ordinary typed array.`,
        `Older methods such as getElementsByClassName return an HTMLCollection, and that one is live: it changes while you loop over it. The types cannot warn you about that. A NodeList from querySelectorAll is a snapshot, so it stays put.`
      ],
      analogy: `A photograph of a queue keeps showing nine people. A window onto the queue shows whoever is standing there now, and if you count while people leave, you will get it wrong.`,
      wrongCode: `const weights = document.querySelectorAll("li").map((item) => item.textContent);`,
      compilerError: `index.ts(1,49): error TS2339: Property 'map' does not exist on type 'NodeListOf<HTMLLIElement>'.
index.ts(1,54): error TS7006: Parameter 'item' implicitly has an 'any' type.`,
      code: `// file: index.html
<!doctype html>
<body><ul>
  <li class="bin">glass</li><li class="bin">paper</li><li class="bin">tins</li><li class="bin">cork</li>
</ul></body>
// file: index.ts
const names = Array.from(document.querySelectorAll("li"), (item) => item.textContent ?? "");
console.log(names.filter((name) => name.length > 4));

const live = document.getElementsByClassName("bin");
for (let i = 0; i < live.length; i++) {
  live[i]?.classList.remove("bin");
}
console.log("live list, still marked:", live.length);

document.querySelectorAll(".bin").forEach((bin) => bin.classList.remove("bin"));
console.log("snapshot, still marked:", live.length);`,
      compilerResult: `No errors.`,
      output: `[ 'glass', 'paper' ]
live list, still marked: 2
snapshot, still marked: 0`,
      note: `textContent has the type string | null because it is declared on Node, where a document returns null. For an element it is always a string, so ?? "" is only there for the checker.`
    }
  ]
};
