import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Custom events with a typed detail`,
  level: `advanced`,
  paragraphs: [
    `Parts of a page can talk to each other through events of their own. CustomEvent takes a type argument for its detail property, and in new CustomEvent("tile-picked", { detail: { ... } }) the compiler infers it from what you pass.`,
    `On the listening side that knowledge is gone. The name "tile-picked" is in no table, so the general overload applies and the listener receives an Event without detail. An event is matched by a string at runtime, and nothing in the type system links the place that dispatches with the place that listens. You have to build that link.`,
    `The simplest link is a class. Extend Event, give it typed fields, and let the listener narrow with instanceof. The check is real, the fields are named, and you do not need detail at all.`
  ],
  analogy: `Two offices share an internal mail tray. Unless they agree on a form, the second office opens an envelope and guesses. A printed form with labelled boxes ends the guessing.`,
  wrongCode: `const board = document.createElement("div");

board.addEventListener("tile-picked", (event) => {
  console.log(event.detail.colour);
});
board.dispatchEvent(new CustomEvent("tile-picked", { detail: { colour: "teal" } }));`,
  compilerError: `index.ts(4,21): error TS2339: Property 'detail' does not exist on type 'Event'.`,
  code: `class TilePickedEvent extends Event {
  static readonly type = "tile-picked";
  constructor(readonly colour: string, readonly row: number) {
    super(TilePickedEvent.type, { bubbles: true });
  }
}

const mosaic = document.createElement("div");
const tile = document.createElement("span");
mosaic.append(tile);

mosaic.addEventListener(TilePickedEvent.type, (event) => {
  if (event instanceof TilePickedEvent) {
    console.log(\`\${event.colour} tile in row \${event.row}\`);
  }
});

tile.dispatchEvent(new TilePickedEvent("teal", 3));
tile.dispatchEvent(new Event("tile-picked", { bubbles: true }));`,
  compilerResult: `No errors.`,
  output: `teal tile in row 3`,
  note: `The second event has the right name and the wrong class. It is ignored instead of printing "undefined tile in row undefined".`,
  mistakes: [
    `Forgetting bubbles: true. Custom events do not bubble unless you ask for it, so a listener on a parent stays silent.`,
    `Annotating the listener as (event: CustomEvent<Tile>). Under strict that is rejected, because the general overload promises only an Event.`
  ],
  edgeCases: [
    `dispatchEvent runs all listeners before it returns. It is a function call in disguise, not a message that arrives later.`
  ],
  subsections: [
    {
      heading: `5.1 Teaching the DOM your event names`,
      level: `advanced`,
      paragraphs: [
        `Interfaces merge, and HTMLElementEventMap is an interface. Declare it again inside declare global, add your own entries, and addEventListener treats them exactly like click. This is the same technique as extending any global interface from a module, applied to the table that matters here.`,
        `The dispatching side needs its own help. dispatchEvent accepts any Event, so a wrong detail would go through. A small emit function that is generic over the same map closes the gap: the name selects the type of detail, and both ends read from one line of code.`
      ],
      analogy: `A town adds its new street to the official map. From then on every taxi, courier and visitor finds it, and nobody needs directions by phone.`,
      wrongCode: `interface LaneBooking {
  lane: number;
  players: number;
}

declare global {
  interface HTMLElementEventMap {
    "lane-booked": CustomEvent<LaneBooking>;
  }
}

document.body.addEventListener("lane-booked", (event) => {
  console.log(event.detail.shoes);
});`,
      compilerError: `index.ts(13,28): error TS2339: Property 'shoes' does not exist on type 'LaneBooking'.`,
      code: `interface AlleyEvents {
  "lane-opened": { lane: number };
  "lane-closed": { lane: number; reason: string };
}

declare global {
  interface HTMLElementEventMap {
    "lane-opened": CustomEvent<AlleyEvents["lane-opened"]>;
    "lane-closed": CustomEvent<AlleyEvents["lane-closed"]>;
  }
}

function emit<Name extends keyof AlleyEvents>(from: HTMLElement, name: Name, detail: AlleyEvents[Name]): void {
  from.dispatchEvent(new CustomEvent(name, { detail, bubbles: true }));
}

document.body.addEventListener("lane-opened", ({ detail }) => console.log("open", detail.lane));
document.body.addEventListener("lane-closed", ({ detail }) => console.log("closed", detail.lane, detail.reason));

emit(document.body, "lane-opened", { lane: 4 });
emit(document.body, "lane-closed", { lane: 2, reason: "pins stuck" });`,
      compilerResult: `No errors.`,
      output: `open 4
closed 2 pins stuck`,
      note: `The declaration is a promise to the compiler for the entire project. If somebody dispatches "lane-closed" without the helper and forgets reason, no type will notice.`
    },
    {
      heading: `5.2 Your own elements in the tag table`,
      level: `advanced`,
      paragraphs: [
        `Custom elements work the same way. Define a class that extends HTMLElement, register it with customElements.define, and add one line to HTMLElementTagNameMap. From then on createElement and querySelector return your class for that tag, with its own properties and methods.`,
        `The line in the table and the call to define are independent. If you add the first and forget the second, the page contains an unknown plain element while the types promise your class. Keep both in the same file, next to each other.`
      ],
      analogy: `Hiring somebody and printing their name on the door are two separate jobs. A door with a name and nobody behind it is worse than no door.`,
      wrongCode: `const meter = document.createElement("compost-meter");
meter.degrees = 58;`,
      compilerError: `index.ts(2,7): error TS2339: Property 'degrees' does not exist on type 'HTMLElement'.`,
      code: `class CompostMeter extends HTMLElement {
  static readonly observedAttributes = ["degrees"];

  get degrees(): number {
    return Number(this.getAttribute("degrees") ?? 0);
  }
  set degrees(value: number) {
    this.setAttribute("degrees", String(value));
  }
  attributeChangedCallback(): void {
    this.textContent = this.degrees >= 55 ? "hot enough" : "turn the heap";
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "compost-meter": CompostMeter;
  }
}
customElements.define("compost-meter", CompostMeter);

const heap = document.createElement("compost-meter");
heap.degrees = 41;
console.log(heap.textContent);
heap.degrees = 58;
console.log(heap.outerHTML);`,
      compilerResult: `No errors.`,
      output: `turn the heap
<compost-meter degrees="58">hot enough</compost-meter>`,
      note: `Attributes are strings, whatever your property type says. The getter and setter are the one place where the conversion happens.`
    }
  ]
};
