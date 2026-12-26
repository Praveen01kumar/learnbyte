import { ILessonOutline } from '../../ts-lesson/ts-lesson-outline.interface';

export const lessonPart: ILessonOutline = {
  slug: `dom-and-event-typing`,
  course: `TypeScript`,
  module: `TypeScript in Practice`,
  order: 134,
  title: `DOM and Event Typing in TypeScript: Elements, Listeners and Forms`,
  subtitle: `Get precise types for elements, events and form data, and know which of those types are knowledge and which are only your claim.`,
  introduction: [
    `DOM and event typing is where many people first get angry at TypeScript. The page works, you can see the input box, and the compiler still insists that the element may be null, that event.target has no value property, and that your own event does not exist. Out comes the as keyword, and a quarter of the file is assertions by Friday.`,
    `The complaints are nearly always right, just badly phrased. TypeScript never opens your HTML file. It knows the tag names, the event names and the class of every element, and nothing about which elements your page contains. Once you can see that border, you know when to hand the compiler a better clue and when to check something at runtime.`,
    `We will go from single elements to events, delegation, forms, your own events and finally cleanup. Every example that touches a page runs in jsdom, a DOM written in JavaScript, so the outputs are real. It has no layout and no navigation, which does not matter for types.`
  ],
  summary: [
    `HTMLElementTagNameMap and HTMLElementEventMap are lookup tables that turn a literal string into an exact type.`,
    `Selectors that are more than a tag name give Element | null; a class check with instanceof gets you further than a type argument.`,
    `target can be anything inside the element, currentTarget is the element you listen on, and both need narrowing.`,
    `FormData, dataset and attributes deliver strings, files or nothing. Convert them at the border.`,
    `Merging into the global interfaces makes your own events and custom elements first-class.`,
    `Cleanup is not covered by types. One AbortSignal per component makes it a single call.`
  ],
  metaTitle: `DOM and Event Typing in TypeScript: Practical Guide`,
  metaDescription: `Type the DOM properly: querySelector results, target vs currentTarget, event delegation, FormData, typed custom events, observers and listener cleanup.`,
  keywords: [
    `dom and event typing`,
    `typescript queryselector`,
    `typescript event types`,
    `currenttarget vs target`,
    `typescript formdata`,
    `typed custom events`,
    `event delegation typescript`,
    `htmlelementtagnamemap`
  ],
  level: `intermediate`,
  readTime: 44,
  updated: `2026-12-26`,
  versions: `TypeScript 5.0.4 (strict) · verified on Node.js 20.20.1 · examples with a page run in jsdom`,
  prerequisites: [
    `Basic DOM work in JavaScript: selecting elements, adding listeners, reading a form.`,
    `Union types and narrowing with instanceof and null checks.`,
    `Generic functions with a constraint such as K extends keyof SomeMap.`,
    `The lesson on the non-null assertion operator helps, because the DOM is where people overuse it.`
  ],
  commonMistakes: [
    `Writing querySelector<HTMLInputElement>("#id") and thinking the element was checked.`,
    `Reading value, dataset or closest from event.target without narrowing it first.`,
    `Testing event.target against HTMLElement and losing clicks on SVG icons.`,
    `Misspelling an event name. The general overload accepts every string, so the listener never fires and nobody complains.`,
    `Asserting a FormData or dataset value to a number, a union or an interface.`,
    `Dispatching a custom event without bubbles and listening on a parent.`,
    `Calling removeEventListener with a new arrow function, which removes nothing.`,
    `Looping over a live HTMLCollection while changing it.`
  ],
  bestPractices: [
    `Look up required elements once, at start-up, with a helper that checks the class and throws with the selector in its message.`,
    `Leave event parameters unannotated wherever the listener is written in place.`,
    `Prefer the const you already have over currentTarget, and currentTarget over target.`,
    `Convert forms and data attributes in one function each, and pass typed objects from there on.`,
    `Register your own events and elements in the global maps, in the same file that defines them.`,
    `Return a cleanup function from everything that adds listeners or observers.`,
    `Keep observer callbacks to one line and put the decision into a function you can call without a browser.`
  ],
  faq: [
    {
      question: `Do I have to install a package for the DOM types?`,
      answer: `No. The DOM types come with the compiler as part of lib.dom.d.ts and are loaded by default. You only have to act when your tsconfig has its own lib list, in which case it must contain DOM.`
    },
    {
      question: `Which type do I use for a handler of input events on a text field?`,
      answer: `Event, since that is what the library declares for "input". Take the value from the element itself: keep it in a const, or narrow event.currentTarget to HTMLInputElement. The type InputEvent is declared for "beforeinput".`
    },
    {
      question: `Are these types the same in React or Angular?`,
      answer: `Angular templates hand you the native event, so what you learned here applies directly. React wraps events in its own synthetic types, for example React.ChangeEvent<HTMLInputElement>, where currentTarget is typed precisely. The element classes are the same everywhere.`
    }
  ],
  furtherReading: [
    {
      label: `TypeScript Handbook: DOM Manipulation`,
      url: `https://www.typescriptlang.org/docs/handbook/dom-manipulation.html`
    },
    {
      label: `MDN: Event.currentTarget`,
      url: `https://developer.mozilla.org/en-US/docs/Web/API/Event/currentTarget`
    },
    {
      label: `MDN: FormData`,
      url: `https://developer.mozilla.org/en-US/docs/Web/API/FormData`
    },
    {
      label: `MDN: EventTarget.addEventListener`,
      url: `https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener`
    },
    {
      label: `MDN: CustomEvent`,
      url: `https://developer.mozilla.org/en-US/docs/Web/API/CustomEvent`
    },
    {
      label: `TSConfig reference: lib`,
      url: `https://www.typescriptlang.org/tsconfig#lib`
    }
  ],
  related: [
    {
      label: `Non-null Assertion Operator (Postfix !) Type`,
      path: `/typescript/v1/advance/nonNullAssertion`,
      lessonId: `non-null-assertion`
    },
    {
      label: `Ambients Declaration`,
      path: `/typescript/v1/advance/ambientsDeclaration`,
      lessonId: `ambients-declaration`
    },
    {
      label: `Contextual typing`,
      path: `/typescript/v1/typeInference/contextualTyping`,
      lessonId: `contextual-typing`
    },
    {
      label: `TypeScript with Angular`,
      path: `/typescript/v1/typescriptInPractice/typescriptWithAngular`,
      lessonId: `typescript-with-angular`
    }
  ],
  previous: {
    label: `Migrating JavaScript to TypeScript`,
    path: `/typescript/v1/tooling/migratingToTypescript`,
    lessonId: `migrating-to-typescript`
  },
  next: {
    label: `TypeScript with Node.js`,
    path: `/typescript/v1/typescriptInPractice/typescriptWithNode`,
    lessonId: `typescript-with-node`
  },
  topics: [
    {
      heading: `1. What the DOM library already knows about your page`,
      level: `beginner`,
      estimatedWords: 804,
      subtopics: [
        {
          heading: `1.1 A type argument is a claim, a class is a check`,
          level: `beginner`
        },
        {
          heading: `1.2 The class tree behind an element`,
          level: `beginner`
        },
        {
          heading: `1.3 Lists that are not arrays, and lists that move`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `2. Events, and how the name picks the type`,
      level: `intermediate`,
      estimatedWords: 723,
      subtopics: [
        {
          heading: `2.1 target is where it started, currentTarget is where you listen`,
          level: `intermediate`
        },
        {
          heading: `2.2 Handlers that live away from the listener`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `3. One listener for a whole list`,
      level: `intermediate`,
      estimatedWords: 502,
      subtopics: [
        {
          heading: `3.1 dataset gives you strings, or nothing`,
          level: `beginner`
        },
        {
          heading: `3.2 A delegation helper typed by tag name`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `4. Forms and FormData`,
      level: `intermediate`,
      estimatedWords: 528,
      subtopics: [
        {
          heading: `4.1 Checkboxes, repeated names and files`,
          level: `intermediate`
        },
        {
          heading: `4.2 Reading a control directly`,
          level: `intermediate`
        }
      ]
    },
    {
      heading: `5. Custom events with a typed detail`,
      level: `advanced`,
      estimatedWords: 522,
      subtopics: [
        {
          heading: `5.1 Teaching the DOM your event names`,
          level: `advanced`
        },
        {
          heading: `5.2 Your own elements in the tag table`,
          level: `advanced`
        }
      ]
    },
    {
      heading: `6. Observers and cleaning up after yourself`,
      level: `advanced`,
      estimatedWords: 505,
      subtopics: [
        {
          heading: `6.1 One signal to remove every listener`,
          level: `advanced`
        },
        {
          heading: `6.2 Keep the decision out of the callback`,
          level: `advanced`
        }
      ]
    }
  ],
  miniProjectTitle: `A sign-up board for a puppet workshop`,
  exerciseCount: 4,
  interviewCount: 4
};
