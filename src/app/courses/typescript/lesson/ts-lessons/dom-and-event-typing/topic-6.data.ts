import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Observers and cleaning up after yourself`,
  level: `advanced`,
  paragraphs: [
    `An observer calls you back with a list of records. The callback parameters are typed from the constructor, so you rarely annotate anything: MutationObserver passes MutationRecord[], IntersectionObserver passes IntersectionObserverEntry[], and ResizeObserver passes ResizeObserverEntry[].`,
    `What surprises people is how wide the types inside are. addedNodes is a NodeList of Node, not of elements, because line breaks and text are nodes as well. record.target is a Node, and in the other two observers entry.target is an Element. You narrow, as you did with events.`,
    `Observers and listeners also outlive the code that created them. A panel that is closed and opened ten times has ten listeners on window if nobody takes them away. The types say nothing here, so you need a habit.`
  ],
  analogy: `A security camera records the postman, the cat and a plastic bag. Whoever reviews the tape has to pick out the people. And somebody has to switch the camera off when the shop moves out.`,
  wrongCode: `new MutationObserver((records) => {
  for (const node of records[0]?.addedNodes ?? []) {
    console.log(node.classList);
  }
}).observe(document.body, { childList: true });`,
  compilerError: `index.ts(3,22): error TS2339: Property 'classList' does not exist on type 'Node'.`,
  code: `const notices = document.createElement("section");

const watcher = new MutationObserver((records) => {
  for (const record of records) {
    const added = Array.from(record.addedNodes);
    const cards = added.filter((node): node is HTMLElement => node instanceof HTMLElement);
    console.log(\`\${added.length} nodes, \${cards.length} cards:\`, cards.map((card) => card.id));
  }
  watcher.disconnect();
});
watcher.observe(notices, { childList: true });

const lost = document.createElement("article");
lost.id = "lost-umbrella";
notices.append("New today: ", lost);
console.log("appended");`,
  compilerResult: `No errors.`,
  output: `appended
2 nodes, 1 cards: [ 'lost-umbrella' ]`,
  note: `"appended" is printed first. Mutation records are delivered after the current code has finished, never in the middle of it.`,
  mistakes: [
    `Creating an observer inside a function and keeping no reference. Without one you cannot call disconnect later.`,
    `Changing the observed element inside its own MutationObserver callback without a stop condition. Each change triggers the next callback.`
  ],
  edgeCases: [
    `One observer can watch many elements. A single IntersectionObserver for two hundred pictures is much cheaper than two hundred observers.`
  ],
  subsections: [
    {
      heading: `6.1 One signal to remove every listener`,
      level: `advanced`,
      paragraphs: [
        `removeEventListener only works with the very same function object. Pass a fresh arrow function, even with identical text, and nothing is removed. The types accept it without a word.`,
        `AbortController avoids the bookkeeping. Give each addEventListener call the option { signal }, and one abort() removes all of them at once, whatever element they sit on. The option is in the DOM types as part of AddEventListenerOptions and works in all current browsers. Node's EventTarget supports it as well, which is what this example uses, because the jsdom version behind the other examples is too old for it.`
      ],
      analogy: `You can walk through the house and switch off each lamp, trying to remember them all. Or you can flip the main switch by the door on your way out.`,
      wrongCode: `const thermostat = new EventTarget();

thermostat.addEventListener("tick", () => console.log("reading"));
thermostat.removeEventListener("tick", () => console.log("reading"));

thermostat.dispatchEvent(new Event("tick"));`,
      compilerError: `No compiler error. At runtime:
reading`,
      code: `function mountPanel(page: EventTarget, power: EventTarget): () => void {
  const controller = new AbortController();
  const { signal } = controller;

  page.addEventListener("resize", () => console.log("redraw"), { signal });
  power.addEventListener("low", () => console.log("dim the panel"), { signal });
  signal.addEventListener("abort", () => console.log("panel closed"), { once: true });

  return () => controller.abort();
}

const page = new EventTarget();
const power = new EventTarget();
const close = mountPanel(page, power);

page.dispatchEvent(new Event("resize"));
power.dispatchEvent(new Event("low"));
close();
page.dispatchEvent(new Event("resize"));
power.dispatchEvent(new Event("low"));`,
      compilerResult: `No errors.`,
      output: `redraw
dim the panel
panel closed`,
      note: `The same signal can go to fetch. Closing the panel then cancels the request and the listeners together.`
    },
    {
      heading: `6.2 Keep the decision out of the callback`,
      level: `advanced`,
      paragraphs: [
        `Intersection and resize observers need real layout, so they do nothing useful in a test. Do not test the observer. Move your decision into a function that receives the entries, and keep the callback to one line.`,
        `Ask for as little as you need. A full IntersectionObserverEntry has seven properties, most of which are annoying to fake. Pick<IntersectionObserverEntry, "isIntersecting" | "target"> accepts the real thing and is easy to build by hand.`
      ],
      analogy: `You can practise judging a dive from photographs. You do not need the pool, the tower and the diver every time you want to discuss the scoring.`,
      wrongCode: `new ResizeObserver((entries) => {
  for (const entry of entries) {
    console.log(entry.target.offsetWidth, entry.contentRect.width);
  }
});`,
      compilerError: `index.ts(3,30): error TS2339: Property 'offsetWidth' does not exist on type 'Element'.`,
      code: `type Sighting = Pick<IntersectionObserverEntry, "isIntersecting" | "target">;

function loadVisible(entries: readonly Sighting[]): string[] {
  const loaded: string[] = [];
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting || !(target instanceof HTMLImageElement)) continue;
    const { source } = target.dataset;
    if (source === undefined) continue;
    target.src = source;
    delete target.dataset.source;
    loaded.push(source);
  }
  return loaded;
}

const watch = (): IntersectionObserver => new IntersectionObserver((entries) => loadVisible(entries));

const poster = document.createElement("img");
poster.dataset.source = "/posters/owl.webp";
console.log(typeof watch, loadVisible([{ isIntersecting: true, target: poster }]));
console.log(loadVisible([{ isIntersecting: true, target: poster }]));`,
      compilerResult: `No errors. The function watch shows that the real callback fits; it is never called here.`,
      output: `function [ '/posters/owl.webp' ]
[]`,
      note: `The second call returns an empty list, since the data attribute was removed. An element can cross the edge many times, so make the work safe to repeat.`
    }
  ]
};
