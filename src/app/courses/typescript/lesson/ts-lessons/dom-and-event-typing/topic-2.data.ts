import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Events, and how the name picks the type`,
  level: `intermediate`,
  paragraphs: [
    `There is a second table next to the one for tags: HTMLElementEventMap, with event names as keys and event classes as values. The method addEventListener is generic over a key of that table. Pass "keydown" and the listener receives a KeyboardEvent; pass "wheel" and it gets a WheelEvent. That is the contextual typing you know from callbacks, fed by a lookup type.`,
    `Below that overload stands a second one which accepts any string and hands you a plain Event. It has to exist, because custom events can have any name. The price is that a typo is legal: addEventListener("clik", ...) compiles and simply never fires. If your event parameter suddenly has only the general properties, look at the spelling first.`,
    `Not every type is as narrow as you hope. Both "input" and "change" are typed as Event, not InputEvent, since checkboxes and selects fire them as well. For "submit" you get a SubmitEvent.`
  ],
  analogy: `A switchboard operator hears "fire" and connects you to people with hoses, hears "burglary" and connects you to someone with handcuffs. If you mumble, you get the general desk, which can take a note and not much more.`,
  wrongCode: `document.body.addEventListener("click", (event) => {
  console.log(event.key);
});

document.body.addEventListener("keydwon", (event) => {
  console.log(event.key);
});`,
  compilerError: `index.ts(2,21): error TS2339: Property 'key' does not exist on type 'MouseEvent'.
index.ts(6,21): error TS2339: Property 'key' does not exist on type 'Event'.`,
  code: `// file: index.html
<!doctype html>
<body><input id="cell" maxlength="1" aria-label="7 across"></body>
// file: index.ts
const cell = document.querySelector("input");

cell?.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight") console.log("move right");
  else if (event.ctrlKey && event.key === "h") console.log("give a hint");
  else console.log("typed", event.key.toUpperCase());
});

const press = (init: KeyboardEventInit) => cell?.dispatchEvent(new KeyboardEvent("keydown", init));
press({ key: "q" });
press({ key: "ArrowRight" });
press({ key: "h", ctrlKey: true });`,
  compilerResult: `No errors.`,
  output: `typed Q
move right
give a hint`,
  note: `event.key is typed as string, not as a union of key names. A wrong name such as "Right" compiles, so copy key names from the documentation or keep them in your own constant.`,
  mistakes: [
    `Annotating the parameter by hand, as in (event: any) or (event: Event). Leave it out and the name of the event supplies a better type than you would have typed.`,
    `Typing a change handler as InputEvent and fighting the resulting error. The library says Event on purpose.`,
    `Forgetting that onclick is a property with one slot. A second assignment replaces the first handler, and no type mentions it.`,
    `Reading currentTarget after an await or inside a setTimeout. It is reset to null once dispatching is over; copy it into a const first.`
  ],
  edgeCases: [
    `Listeners for touchmove and wheel can hold up scrolling. Pass { passive: true } when you never call preventDefault; the option is part of AddEventListenerOptions, so the editor completes it.`
  ],
  subsections: [
    {
      heading: `2.1 target is where it started, currentTarget is where you listen`,
      level: `intermediate`,
      paragraphs: [
        `Click on the icon inside a button and the event starts at the icon. event.target is that innermost node. While the event travels up, event.currentTarget is the element whose listener is running, in this case the button. Most of the time you want the second one and people reach for the first.`,
        `Both are typed EventTarget | null. For target there is no better answer, since anything inside may have been hit, and TypeScript does not know your markup. For currentTarget the compiler could know in theory, but the library does not express it. Three ways out: use the const you called addEventListener on, narrow with instanceof, or write the listener as a function expression, where this has the element's type.`
      ],
      analogy: `Somebody rings the bell on the third floor. The bell button is the target. You, the porter who hears it downstairs, are the currentTarget. Asking the button to open the front door will not work.`,
      wrongCode: `document.querySelector("button")?.addEventListener("click", (event) => {
  console.log(event.target.dataset.room);
  console.log(event.currentTarget.dataset.room);
});`,
      compilerError: `index.ts(2,15): error TS18047: 'event.target' is possibly 'null'.
index.ts(2,28): error TS2339: Property 'dataset' does not exist on type 'EventTarget'.
index.ts(3,15): error TS18047: 'event.currentTarget' is possibly 'null'.
index.ts(3,35): error TS2339: Property 'dataset' does not exist on type 'EventTarget'.`,
      code: `// file: index.html
<!doctype html>
<body><button data-room="cellar"><svg><path d="M0 0"></path></svg> Escape</button></body>
// file: index.ts
const door = document.querySelector("button");
const icon = document.querySelector("path");

door?.addEventListener("click", (event) => {
  const { target, currentTarget } = event;
  if (target instanceof Element) console.log("started at", target.tagName);
  console.log("HTMLElement?", target instanceof HTMLElement);
  if (currentTarget instanceof HTMLElement) console.log("room", currentTarget.dataset.room);
});

icon?.dispatchEvent(new MouseEvent("click", { bubbles: true }));`,
      compilerResult: `No errors.`,
      output: `started at path
HTMLElement? false
room cellar`,
      note: `Test event.target against Element, not HTMLElement. With an SVG icon in the button, the HTMLElement test is false and the click is silently ignored, but only when the user hits the icon exactly.`
    },
    {
      heading: `2.2 Handlers that live away from the listener`,
      level: `intermediate`,
      paragraphs: [
        `As soon as you pull a handler out into its own function, the context is gone and you have to name the event type yourself. If you get it wrong, the error is long, because no overload matches and the compiler explains its last attempt. Look for the short line about MouseEvent and KeyboardEvent in the middle: it names the two event types that disagree.`,
        `When you write a helper around addEventListener, do not list event types by hand. Use the same lookup the library uses: K extends keyof HTMLElementEventMap for the name, and HTMLElementEventMap[K] for the event. One signature then covers all of them. Returning a function that removes the listener saves the caller from keeping the handler around.`
      ],
      analogy: `On the phone, "bring it over" is clear because of what you were just talking about. Write the same words on a note for tomorrow's shift and you have to say what "it" is.`,
      wrongCode: `function onShortcut(event: KeyboardEvent): void {
  console.log(event.key);
}

document.body.addEventListener("click", onShortcut);`,
      compilerError: `index.ts(5,41): error TS2769: No overload matches this call.
  Overload 1 of 2, '(type: "click", listener: (this: HTMLElement, ev: MouseEvent) => any, options?: boolean | AddEventListenerOptions | undefined): void', gave the following error.
    Argument of type '(event: KeyboardEvent) => void' is not assignable to parameter of type '(this: HTMLElement, ev: MouseEvent) => any'.
      Types of parameters 'event' and 'ev' are incompatible.
        Type 'MouseEvent' is missing the following properties from type 'KeyboardEvent': charCode, code, isComposing, key, and 8 more.
  Overload 2 of 2, '(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions | undefined): void', gave the following error.
    Argument of type '(event: KeyboardEvent) => void' is not assignable to parameter of type 'EventListenerOrEventListenerObject'.
      Type '(event: KeyboardEvent) => void' is not assignable to type 'EventListener'.
        Types of parameters 'event' and 'evt' are incompatible.
          Type 'Event' is missing the following properties from type 'KeyboardEvent': altKey, charCode, code, ctrlKey, and 17 more.`,
      code: `function on<K extends keyof HTMLElementEventMap>(
  element: HTMLElement,
  type: K,
  handler: (event: HTMLElementEventMap[K]) => void,
): () => void {
  element.addEventListener(type, handler);
  return () => element.removeEventListener(type, handler);
}

const lamp = document.createElement("div");
const stopClicks = on(lamp, "click", (event) => console.log("lamp clicked, button", event.button));
on(lamp, "focusin", (event) => console.log("focus came from", event.relatedTarget));

lamp.click();
stopClicks();
lamp.click();
lamp.dispatchEvent(new FocusEvent("focusin"));`,
      compilerResult: `No errors. event is a MouseEvent in the first call and a FocusEvent in the second.`,
      output: `lamp clicked, button 0
focus came from null`,
      note: `A handler that ignores the event can be declared with no parameters at all. A function with fewer parameters is always accepted, so do not add an unused event just to please the type.`
    }
  ]
};
