import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Keeping declarations honest`,
  level: `advanced`,
  paragraphs: [
    `A declaration is a claim without proof. The compiler checks your code against the claim and never the claim against the world. So the weak spot is the moment when script and description drift apart: the provider renames a method, a tag is blocked by an ad blocker, the build variable is missing in one environment.`,
    `Three habits help. Describe as little as you can. Declare things that may be absent as possibly undefined. And check once, at a single place, before the rest of the program relies on it.`,
    `The check itself needs typeof. A normal comparison with undefined throws a ReferenceError if the global was never created, whereas typeof works with names that do not exist.`
  ],
  analogy: `Your tenant says the smoke detectors work. Believing it costs nothing. Pressing the button once takes a second and is the only thing that counts later.`,
  wrongCode: `declare const paymentWidget: { open(cents: number): string };

function pay(cents: number): string {
  return paymentWidget.open(cents);
}

console.log("page loaded");
console.log(pay(1250));`,
  compilerError: `No compiler error. At runtime:
page loaded
ReferenceError: paymentWidget is not defined`,
  code: `interface PaymentWidget {
  open(cents: number): string;
}
declare const paymentWidget: PaymentWidget | undefined;

function getWidget(): PaymentWidget | undefined {
  return typeof paymentWidget === "undefined" ? undefined : paymentWidget;
}

function pay(cents: number): string {
  const widget = getWidget();
  return widget ? widget.open(cents) : "please pay at the counter";
}

console.log("page loaded");
console.log(pay(1250));`,
  compilerResult: `No errors.`,
  output: `page loaded
please pay at the counter`,
  note: `With undefined in the type, the compiler forces the check on everyone. That is worth more than a comment saying that the script may be blocked.`,
  mistakes: [
    `Declaring the global as always present because it is present on your machine.`,
    `Spreading typeof checks over twenty files. Put one accessor function in front of the global.`
  ],
  edgeCases: [
    `The check with typeof is also what TypeScript understands as narrowing, so inside the branch the type no longer contains undefined.`
  ],
  subsections: [
    {
      heading: `6.1 Wrapping a global in a module`,
      level: `advanced`,
      paragraphs: [
        `The best place for an ambient declaration is a small module of its own. It declares the global, checks it, and exports a clean function. The rest of the program imports that function and never sees the global. In the example a second small file loads the foreign script, so that you can watch the wrapper before and after it arrives.`,
        `You gain three things. The name does not pollute every file. A test can replace the module. And when the provider delivers a real package one day, one file changes.`
      ],
      analogy: `In the office only one person has the key to the archive. Asking her is a small detour, and in return the archive is still in order.`,
      wrongCode: `// file: tracking.ts
declare const tracker: { send(event: string): number };

export function track(event: string): number {
  return typeof tracker === "undefined" ? 0 : tracker.send(event);
}
// file: index.ts
import { track } from "./tracking.js";
console.log(track("signup"));
tracker.send("directly");`,
      compilerError: `index.ts(3,1): error TS2552: Cannot find name 'tracker'. Did you mean 'track'?`,
      code: `// file: tracker-script.js
let sent = 0;
globalThis.tracker = { send: () => ++sent };
// file: tracking.ts
declare const tracker: { send(event: string): number };

export function track(event: string): number {
  return typeof tracker === "undefined" ? 0 : tracker.send(event);
}
// file: load-tracker.ts
import "./tracker-script.js";
// file: index.ts
import { track } from "./tracking.js";

console.log("before the script:", track("signup"));
await import("./load-tracker.js");
console.log("after the script:", track("signup"), track("purchase"));`,
      compilerResult: `No errors.`,
      output: `before the script: 0
after the script: 1 2`,
      note: `The declare line inside a module is private to that module. That is why the direct use in the wrong version is an unknown name.`
    },
    {
      heading: `6.2 Validating the shape once`,
      level: `advanced`,
      paragraphs: [
        `For a script you do not control, existence may not be enough. Declare the global as unknown and test the parts you need. The test is a type predicate, and from then on the value has a type that was earned.`,
        `It is a few lines more than a hopeful declaration. In exchange, a changed script produces a clear message at start-up and not a strange error in the middle of an order.`
      ],
      analogy: `At the hotel you do not only check that there is a key. You try it in the door while the porter is still standing there.`,
      code: `// file: chat-script.js
globalThis.chatWidget = { version: 3, show: (topic) => \`chat about \${topic}\` };
// file: chat.ts
interface ChatWidget {
  version: number;
  show(topic: string): string;
}
declare const chatWidget: unknown;

function isChatWidget(value: unknown): value is ChatWidget {
  return (
    typeof value === "object" && value !== null &&
    "version" in value && typeof value.version === "number" &&
    "show" in value && typeof value.show === "function"
  );
}

export function openChat(topic: string): string {
  const candidate = typeof chatWidget === "undefined" ? undefined : chatWidget;
  return isChatWidget(candidate) ? candidate.show(topic) : "chat is not available";
}
// file: load-chat.ts
import "./chat-script.js";
// file: index.ts
import { openChat } from "./chat.js";

console.log(openChat("returns"));
await import("./load-chat.js");
console.log(openChat("returns"));`,
      compilerResult: `No errors.`,
      output: `chat is not available
chat about returns`,
      note: `unknown is used here because the whole point is that nothing is known yet. The in checks on it need TypeScript 4.9 or newer.`
    }
  ]
};
