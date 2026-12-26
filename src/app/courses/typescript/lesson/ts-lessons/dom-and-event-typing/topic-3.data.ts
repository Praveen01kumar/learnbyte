import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. One listener for a whole list`,
  level: `intermediate`,
  paragraphs: [
    `Rows get added and removed, and attaching a listener to each one means attaching again after every change. Delegation puts a single listener on the container and works out which row was meant. Clicks bubble, so the container hears all of them.`,
    `The working-out part is one call: closest, which starts at the element that was hit and climbs until a selector matches. Its types follow the same rules as querySelector. A bare tag name gives the specific class, anything longer gives Element, and null is always possible, here for a click into the gap between rows.`,
    `Two tests make it complete. First narrow event.target to Element, because EventTarget has no closest. Then check that the match lies inside your container; closest does not stop there and may return a list item further out.`
  ],
  analogy: `A cloakroom has one attendant, not one per coat. You hand over the ticket, the attendant reads the number and finds the hook. New hooks need no new staff.`,
  wrongCode: `const list = document.querySelector("ul");
list?.addEventListener("click", (event) => {
  const row = event.target.closest("li");
  row.remove();
});`,
  compilerError: `index.ts(3,15): error TS18047: 'event.target' is possibly 'null'.
index.ts(3,28): error TS2339: Property 'closest' does not exist on type 'EventTarget'.`,
  code: `// file: index.html
<!doctype html>
<body><ul>
  <li>Runner beans <button>swap</button></li>
  <li>Black kale <button>swap</button></li>
</ul></body>
// file: index.ts
const list = document.querySelector("ul");

list?.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest("button");
  const row = button?.closest("li");
  if (!row || !list.contains(row)) return;
  row.remove();
  console.log("gone:", row.firstChild?.textContent?.trim(), "| left:", list.children.length);
});

list?.insertAdjacentHTML("beforeend", "<li>Sweet peas <button>swap</button></li>");
list?.querySelector("li:last-child button")?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
list?.click();
list?.querySelector("button")?.click();`,
  compilerResult: `No errors.`,
  output: `gone: Sweet peas | left: 2
gone: Runner beans | left: 1`,
  note: `The third row was added after the listener and still works. The click on the empty list does nothing, which is the null case doing its job.`,
  mistakes: [
    `Comparing event.target === button. It fails the day somebody puts an icon or a <b> into the button.`,
    `Delegating focus or blur. They do not bubble; use focusin and focusout, which do and which are in the event map as well.`
  ],
  edgeCases: [
    `Delegation costs one closest call per click, which is nothing. For mousemove or scroll it runs hundreds of times a second, so listen closer to the element there.`
  ],
  subsections: [
    {
      heading: `3.1 dataset gives you strings, or nothing`,
      level: `beginner`,
      paragraphs: [
        `Every data attribute arrives through element.dataset, typed as DOMStringMap: an index signature with string | undefined. The attribute data-starts-at becomes dataset.startsAt. There is no way to declare "this button has data-dome with one of three values", because the HTML is outside the compiler's view.`,
        `So treat dataset like any other outside input. Read, test, convert, and let a type predicate turn the string into your union.`
      ],
      analogy: `Whatever you write on a luggage label is ink. "23 kg" on the label does not weigh anything, and a label may have fallen off.`,
      wrongCode: `type Dome = "north" | "south";

const button = document.createElement("button");
const dome: Dome = button.dataset.dome;
const minutes: number = button.dataset.minutes;`,
      compilerError: `index.ts(4,7): error TS2322: Type 'string | undefined' is not assignable to type 'Dome'.
  Type 'undefined' is not assignable to type 'Dome'.
index.ts(5,7): error TS2322: Type 'string | undefined' is not assignable to type 'number'.
  Type 'undefined' is not assignable to type 'number'.`,
      code: `// file: index.html
<!doctype html>
<body>
  <button data-dome="south" data-minutes="45">Saturn tonight</button>
  <button data-dome="attic">Mystery show</button>
</body>
// file: index.ts
const domes = ["north", "south"] as const;
type Dome = (typeof domes)[number];

function isDome(text: string | undefined): text is Dome {
  return domes.some((dome) => dome === text);
}

function readShow(button: HTMLElement): { dome: Dome; minutes: number } | undefined {
  const { dome, minutes } = button.dataset;
  if (!isDome(dome)) return undefined;
  return { dome, minutes: Number(minutes ?? 30) };
}

document.querySelectorAll("button").forEach((button) => console.log(button.textContent, readShow(button)));`,
      compilerResult: `No errors.`,
      output: `Saturn tonight { dome: 'south', minutes: 45 }
Mystery show undefined`,
      note: `A data attribute that is present but empty gives "", and Number("") is 0. Test for the empty string if zero would be a wrong answer.`
    },
    {
      heading: `3.2 A delegation helper typed by tag name`,
      level: `advanced`,
      paragraphs: [
        `The narrowing steps are the same every time, so write them once. The tag is a type parameter constrained to the keys of HTMLElementTagNameMap, and the event name one constrained to the keys of HTMLElementEventMap. Both are inferred from the strings you pass, and the callback gets a precise element and a precise event.`,
        `An optional extra selector narrows the match further. It stays a string: the tag decides the type, the filter decides which ones, and neither lies.`
      ],
      analogy: `A good receptionist asks two questions, "who for?" and "what about?", and then connects you. Nobody else in the building has to ask again.`,
      wrongCode: `function delegate<Tag extends keyof HTMLElementTagNameMap>(
  root: HTMLElement,
  tag: Tag,
  handler: (element: HTMLElementTagNameMap[Tag]) => void,
): void {}

delegate(document.body, "button", (machine) => console.log(machine.href));
delegate(document.body, "washer", (machine) => console.log(machine.id));`,
      compilerError: `index.ts(7,68): error TS2339: Property 'href' does not exist on type 'HTMLButtonElement'.
index.ts(8,25): error TS2345: Argument of type '"washer"' is not assignable to parameter of type 'keyof HTMLElementTagNameMap'.`,
      code: `// file: index.html
<!doctype html>
<body><section>
  <button value="A1">Washer A1</button>
  <button value="A2" disabled>Washer A2</button>
  <a href="/prices">Prices</a>
</section></body>
// file: index.ts
function delegate<Tag extends keyof HTMLElementTagNameMap, Name extends keyof HTMLElementEventMap>(
  root: HTMLElement,
  name: Name,
  tag: Tag,
  handler: (element: HTMLElementTagNameMap[Tag], event: HTMLElementEventMap[Name]) => void,
): void {
  root.addEventListener(name, (event) => {
    if (!(event.target instanceof Element)) return;
    const match = event.target.closest(tag);
    if (match && root.contains(match)) handler(match, event);
  });
}

const room = document.querySelector("section");
if (room) {
  delegate(room, "click", "button", (washer) => console.log("start", washer.value));
  delegate(room, "click", "a", (link, event) => {
    event.preventDefault();
    console.log("open", link.pathname);
  });
  room.querySelectorAll("button").forEach((button) => button.click());
  room.querySelector("a")?.click();
}`,
      compilerResult: `No errors.`,
      output: `start A1
open /prices`,
      note: `Washer A2 prints nothing, because calling click() on a disabled button dispatches no event. That is browser behaviour, not something your helper did.`
    }
  ]
};
