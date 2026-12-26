import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Optional, default and rest parameters`,
  level: `beginner`,
  paragraphs: [
    `Real functions rarely get the same set of inputs every time. A notification goes to the default channel unless the caller asks for another one. A broadcast might reach two people or two hundred. JavaScript copes by letting you pass fewer arguments (the missing ones become undefined) or more. TypeScript wants you to say up front which parameters can be left out, which have a fallback value and which one soaks up the leftovers, otherwise a call that skips an argument is an error.`,
    `The checker works this out from the parameter list. It computes a minimum argument count, which is the number of parameters before the first optional or defaulted one, and a maximum, which is the total number of parameters, or no limit at all if there is a rest parameter. A call outside that range gets TS2554, with a message such as Expected 1-2 arguments, but got 0. Inside the body, an optional parameter has the type T | undefined, so you must deal with the missing case before using the value. A parameter with a default has undefined removed from its type inside the body, because the default guarantees a value.`,
    `Spelled out, the three forms are channel?: string for optional, delay = 5 for a default, and ...recipients: string[] for rest. Order matters: required parameters first, optional and defaulted ones after them, and the rest parameter last. A function can have only one rest parameter.`
  ],
  analogy: `Ordering a pizza works like this. The base is mandatory, so the kitchen will not start without it. The crust is optional and defaults to regular if you say nothing. Extra toppings are the rest parameter: zero, one or ten, and the kitchen just puts them all on the same pizza.`,
  code: `function sendNotice(recipient: string, message: string, channel?: string): string {
  const via = channel ?? "email";
  return via + " -> " + recipient + ": " + message;
}

console.log(sendNotice("asha", "Invoice 204 is overdue"));
console.log(sendNotice("asha", "Invoice 204 is overdue", "sms"));`,
  compilerResult: `No errors. Inside the body, channel has the type string | undefined until the ?? line supplies a fallback.`,
  output: `email -> asha: Invoice 204 is overdue
sms -> asha: Invoice 204 is overdue`,
  wrongCode: `function sendNotice(channel?: string, message: string): string {
  return (channel ?? "email") + ": " + message;
}`,
  compilerError: `index.ts(1,39): error TS1016: A required parameter cannot follow an optional parameter.`,
  note: `The ordering rule exists because arguments are matched by position. If an optional parameter came first, there would be no way to skip it and still reach the required one.`,
  mistakes: [
    `Using || to apply a fallback to an optional parameter. channel || "email" also replaces an empty string and 0, which may be legitimate values. Use ?? or a default parameter.`,
    `Marking every parameter optional "to be flexible". The compiler stops catching missing arguments and the failure moves into the function body.`,
    `Reaching for the arguments object instead of a rest parameter. arguments is not a real array and is not typed per element.`
  ],
  edgeCases: [
    `A parameter written as channel: string | undefined is required: callers must pass something, even if that something is undefined. Only the question mark makes it skippable.`,
    `A defaulted parameter may come before a required one, for example function f(a = 1, b: number). Legal, but callers have to pass undefined explicitly to get the default, which is awkward. Avoid it.`,
    `Default expressions run on every call where the argument is missing, so a default like new Map() allocates each time. That is rarely a problem, but do not hide expensive work there.`
  ],
  subsections: [
    {
      heading: `2.1 Optional parameters with the question mark`,
      level: `beginner`,
      paragraphs: [
        `Add a question mark after the parameter name and callers may leave it out. Inside the function the type becomes the declared type plus undefined, and the compiler will not let you use it as a plain value until you have ruled undefined out. The usual tools are an if check, a ternary, or the nullish coalescing operator.`,
        `The error you meet most often here is TS18048, 'severity' is possibly 'undefined'. In older compilers the same mistake read Object is possibly 'undefined' (TS2532). Treat it as a prompt to decide what the missing case should mean, not as an annoyance to silence with an exclamation mark.`,
        `Optional also affects assignability. A function with an optional trailing parameter can stand in wherever a function without it is expected, which is why you can pass such functions as callbacks to code that only supplies the first argument.`
      ],
      analogy: `A hotel booking form has an optional "special requests" box. The front desk has to handle both a filled-in box and an empty one, and nobody gets a surprise at check-in because the form made the empty case official.`,
      code: `function formatAlert(text: string, severity?: number): string {
  if (severity === undefined) {
    return "[info] " + text;
  }
  return "[level " + severity + "] " + text;
}

console.log(formatAlert("Disk almost full"));
console.log(formatAlert("Disk almost full", 3));
console.log(formatAlert("Disk almost full", undefined));`,
      compilerResult: `No errors. After the undefined check, severity narrows to number on the second return.`,
      output: `[info] Disk almost full
[level 3] Disk almost full
[info] Disk almost full`,
      wrongCode: `function formatAlert(text: string, severity?: number): string {
  return "[level " + severity.toFixed(0) + "] " + text;
}`,
      compilerError: `index.ts(2,22): error TS18048: 'severity' is possibly 'undefined'.`,
      note: `Passing undefined explicitly is the same as omitting the argument. The last call above proves it: the function cannot tell the difference.`
    },
    {
      heading: `2.2 Default parameters`,
      level: `beginner`,
      paragraphs: [
        `A default parameter gives a fallback value right in the signature. The type is inferred from the default, so delayMinutes = 5 is a number parameter without any annotation. Callers can omit it, and the compiler no longer thinks of the value as possibly undefined inside the body. If you want a wider type than the default suggests, annotate it yourself.`,
        `Knowing exactly when the default kicks in saves you from a classic confusion. Only undefined triggers it. Passing 0, an empty string, false or null does not. Under strict null checks, null is also a compile error unless you widen the type to number | null, so the mistake is usually caught before it runs.`,
        `Here is what tsc does with a default when it has to target an old runtime. With target ES5 it writes an explicit check at the top of the function, which shows exactly what the feature means: if the argument is void 0 (that is, undefined), assign the default.`
      ],
      analogy: `A thermostat that starts at 20 degrees when nobody touches it. Turning it to 0 is a real choice and the heating respects it. Only an untouched dial gets the factory setting.`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES5",
    "module": "commonjs",
    "strict": true
  }
}`,
      code: `function scheduleReminder(message: string, delayMinutes = 5, repeat = false): string {
  return message + " in " + delayMinutes + " min" + (repeat ? " (repeating)" : "");
}

console.log(scheduleReminder("Pay rent"));
console.log(scheduleReminder("Pay rent", 30));
console.log(scheduleReminder("Pay rent", undefined, true));
console.log(scheduleReminder("Pay rent", 0));`,
      compilerResult: `No errors. The inferred parameter types are delayMinutes: number and repeat: boolean, both optional for callers.`,
      emittedJs: `"use strict";
function scheduleReminder(message, delayMinutes, repeat) {
    if (delayMinutes === void 0) { delayMinutes = 5; }
    if (repeat === void 0) { repeat = false; }
    return message + " in " + delayMinutes + " min" + (repeat ? " (repeating)" : "");
}
console.log(scheduleReminder("Pay rent"));
console.log(scheduleReminder("Pay rent", 30));
console.log(scheduleReminder("Pay rent", undefined, true));
console.log(scheduleReminder("Pay rent", 0));`,
      output: `Pay rent in 5 min
Pay rent in 30 min
Pay rent in 5 min (repeating)
Pay rent in 0 min`,
      wrongCode: `function scheduleReminder(message: string, delayMinutes = 5): string {
  return message + " in " + delayMinutes + " min";
}

scheduleReminder("Pay rent", "10");
scheduleReminder("Pay rent", null);`,
      compilerError: `index.ts(5,30): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
index.ts(6,30): error TS2345: Argument of type 'null' is not assignable to parameter of type 'number | undefined'.`,
      note: `The error message for null says number | undefined. That is how you see that the parameter is optional from the caller's side.`
    },
    {
      heading: `2.3 Destructured object parameters and the options object pattern`,
      level: `intermediate`,
      paragraphs: [
        `Once a function needs more than three or four inputs, a positional list turns unreadable. A call such as send(message, true, false, 3) tells nobody what true and false mean. The fix is an options object: one parameter that is an object with named, mostly optional properties. You describe its shape with an interface, destructure it in the parameter list, and give each property its default in the same breath.`,
        `Two details trip people up. First, the type annotation goes after the whole destructuring pattern, not inside it. Writing { channel: string } in the pattern does not mean "channel is a string", it means "take the property channel and rename it to string". Second, adding = {} after the annotation makes the entire options argument optional, so the function can be called with just the message.`,
        `Because the options live in an interface, a typo in a property name is an excess property error. That is a big advantage over a positional list, where swapping two booleans compiles silently.`
      ],
      analogy: `Ordering at a sandwich counter by ticking boxes on a card ("no onions", "extra cheese") beats shouting a list of yes/no answers in a fixed order. Skip a box and you get the standard sandwich; mark a box that is not on the card and the staff point out that it does not exist.`,
      code: `interface DispatchOptions {
  channel?: "email" | "sms" | "push";
  retries?: number;
  quiet?: boolean;
}

function dispatch(
  message: string,
  { channel = "email", retries = 2, quiet = false }: DispatchOptions = {}
): string {
  const line = "send via " + channel + ", retries " + retries + ": " + message;
  return quiet ? "(quiet) " + line : line;
}

console.log(dispatch("Backup finished"));
console.log(dispatch("Backup finished", { channel: "push", quiet: true }));
console.log(dispatch("Backup failed", { retries: 5 }));`,
      compilerResult: `No errors. Inside the body channel is narrowed to "email" | "sms" | "push" without undefined, because the destructuring default removed it.`,
      output: `send via email, retries 2: Backup finished
(quiet) send via push, retries 2: Backup finished
send via email, retries 5: Backup failed`,
      wrongCode: `interface DispatchOptions {
  channel?: "email" | "sms" | "push";
  retries?: number;
}

function dispatch(message: string, options: DispatchOptions = {}): string {
  return (options.channel ?? "email") + ": " + message;
}

dispatch("Backup finished", { chanel: "sms" });`,
      compilerError: `index.ts(10,31): error TS2345: Argument of type '{ chanel: string; }' is not assignable to parameter of type 'DispatchOptions'.
  Object literal may only specify known properties, but 'chanel' does not exist in type 'DispatchOptions'. Did you mean to write 'channel'?`,
      note: `Leave the = {} off and callers must pass an object even when they want every default. Add it whenever all properties are optional.`
    },
    {
      heading: `2.4 Rest parameters, spread arguments and the arguments object`,
      level: `intermediate`,
      paragraphs: [
        `A rest parameter gathers every remaining argument into a real array. It is written with three dots before the last parameter, and its type has to be an array type (or a tuple) such as string[]. Anything else, say ...recipients: string, fails with TS2370, A rest parameter must be of an array type. Because it is a genuine array, map, filter and join all work on it, which the old arguments object could not offer.`,
        `The other direction is spread: putting three dots before an array at the call site expands it into separate arguments. TypeScript is strict about where that is allowed. Spreading a string[] into a function with two fixed string parameters fails with TS2556, because the compiler cannot prove the array has two elements. Spreading into a rest parameter is fine, and spreading a tuple whose length is known is fine too.`,
        `Avoid the arguments object in TypeScript code. It is array-like but not an array, it is not available inside arrow functions, and its elements are not typed. The ES5 emit below shows what the compiler writes for a rest parameter when it cannot rely on the feature: a loop over arguments that builds the array by hand.`
      ],
      analogy: `A lift has a limit for passengers, but the sign on the door does not list names. Whoever walks in gets counted and carried, however many there are. The rest parameter is that open door. Spread is the opposite: an entire group stepping out one by one.`,
      tsconfig: `{
  "compilerOptions": {
    "target": "ES5",
    "module": "commonjs",
    "strict": true
  }
}`,
      code: `function broadcast(message: string, ...recipients: string[]): string {
  const who = recipients.length === 0 ? "nobody" : recipients.join(", ");
  return message + " -> " + who;
}

const onCall = ["meera", "joel"];

console.log(broadcast("Server restarting"));
console.log(broadcast("Server restarting", "ravi"));
console.log(broadcast("Server restarting", ...onCall, "ravi"));`,
      compilerResult: `No errors. Inside broadcast, recipients is a string[] that is empty when no extra arguments are passed.`,
      emittedJs: `"use strict";
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
function broadcast(message) {
    var recipients = [];
    for (var _i = 1; _i < arguments.length; _i++) {
        recipients[_i - 1] = arguments[_i];
    }
    var who = recipients.length === 0 ? "nobody" : recipients.join(", ");
    return message + " -> " + who;
}
var onCall = ["meera", "joel"];
console.log(broadcast("Server restarting"));
console.log(broadcast("Server restarting", "ravi"));
console.log(broadcast.apply(void 0, __spreadArray(__spreadArray(["Server restarting"], onCall, false), ["ravi"], false)));`,
      output: `Server restarting -> nobody
Server restarting -> ravi
Server restarting -> meera, joel, ravi`,
      wrongCode: `function sendPair(first: string, second: string): string {
  return first + " & " + second;
}

const pair = ["asha", "ravi"];
console.log(sendPair(...pair));`,
      compilerError: `index.ts(6,22): error TS2556: A spread argument must either have a tuple type or be passed to a rest parameter.`,
      note: `A tuple rest parameter such as ...entry: [label: string, amount: number] gives you a rest list with a fixed length and named positions. Callers see two named arguments, not an array.`
    }
  ]
};
