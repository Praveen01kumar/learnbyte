import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Optional properties with ?`,
  level: `beginner`,
  paragraphs: [
    `Most real objects have a core you always need and a fringe you sometimes get. A signup form must have an email, but the phone number is a "maybe". Writing a question mark after the property name tells TypeScript exactly that: the property may be missing, and anybody who reads it has to cope with that. The syntax is nothing more than name?: Type inside an interface, a type alias or an inline object type.`,
    `What the checker really does is simple. When you create an object, an optional property is allowed to be left out, so a missing key is not an error. When you read the property, the type you get is the declared type plus undefined, so phone?: string is read as string | undefined. That second half is where the compiler errors come from, and it is the reason this lesson spends so much time on safe reading techniques.`,
    `Nothing about this survives into JavaScript. The emitted code has no trace of the question mark, no default value, no runtime check. If you leave phone out, the key simply does not exist on the object, and reading it gives undefined, which is plain JavaScript behaviour. TypeScript is only making you honest about it at compile time.`
  ],
  analogy: `A paper registration form has boxes with a red star and boxes without one. The clerk will not accept the form if a starred box is empty, but an empty unstarred box is fine. The catch is for the person typing the data in later: they must not assume the unstarred box has something in it.`,
  wrongCode: `interface SignupForm {
  email: string;
  displayName: string;
  phone?: string;
}

const brokenSignup: SignupForm = { email: "mira@example.com" };`,
  code: `interface SignupForm {
  email: string;
  displayName: string;
  phone?: string;
}

const quickSignup: SignupForm = { email: "mira@example.com", displayName: "Mira" };
const fullSignup: SignupForm = { email: "jon@example.com", displayName: "Jon", phone: "555-0142" };

console.log(quickSignup.phone);
console.log(fullSignup.phone);`,
  note: `Required properties are checked when the object is created, optional ones when the object is read. Keep that split in your head and most of the errors in this lesson become predictable.`,
  mistakes: [
    `Marking everything optional "to make the compiler quiet". A type whose properties are all optional accepts almost any object, so it stops catching typos and forgotten fields.`,
    `Reading an optional property and using it straight away, for example form.phone.length. That is TS18048 ('form.phone' is possibly 'undefined') in strict mode and a TypeError at runtime if you silence it.`,
    `Assuming the question mark adds a default value. It does not. The property is simply absent unless somebody sets it.`
  ],
  edgeCases: [
    `Optional properties and index signatures mix badly: if you write { [key: string]: number; label?: string } you get TS2411, because string | undefined does not fit the number index type. Widen the index signature or drop the optional property.`,
    `Excess property checks still apply to object literals. Writing { email: "a@b.c", displayName: "A", fax: "123" } against SignupForm fails with TS2322 ("Object literal may only specify known properties"), even though phone is optional. Newer compilers report this one as TS2353.`
  ],
  subsections: [
    {
      heading: `1.1 Reading an optional property safely`,
      level: `beginner`,
      paragraphs: [
        `Because the read type includes undefined, strict mode refuses to let you call methods or access properties on it until you prove the value is there. The message is TS18048, "'form.phone' is possibly 'undefined'". You will meet its older sibling TS2532, "Object is possibly 'undefined'", when the value comes from an expression with no name to print, such as getPhone().length or map.get(key).length. Same problem, different wording.`,
        `You have three everyday ways to prove it. An explicit check, if (form.phone !== undefined), narrows the type inside the block. Optional chaining, form.phone?.length, stops and returns undefined as soon as it meets a missing value. The nullish coalescing operator, form.phone ?? "none", supplies a fallback only when the left side is null or undefined. Pick the one that matches what you want to happen next: branch, keep going with a possibly-missing result, or substitute a value.`,
        `Do not reach for the non-null assertion (form.phone!) as a habit. It deletes the error without adding any safety, and the TypeError comes back at runtime, just later and further from the cause.`
      ],
      analogy: `You are handing out parcels and some addresses have no flat number. Before you read out "flat 4B" you glance at the label. If the flat line is blank you skip it, you write "no flat" in your log, or you just stay on the street name. You never shout out a flat number that is not there.`,
      wrongCode: `interface SignupForm {
  email: string;
  displayName: string;
  phone?: string;
}

function phoneDigits(form: SignupForm): number {
  return form.phone.length;
}`,
      code: `interface SignupForm {
  email: string;
  displayName: string;
  phone?: string;
}

function phoneDigits(form: SignupForm): number {
  if (form.phone !== undefined) {
    return form.phone.replace(/\\D/g, "").length;
  }
  return 0;
}

function contactLine(form: SignupForm): string {
  return form.displayName + " / " + (form.phone ?? "no phone");
}

const lena: SignupForm = { email: "lena@example.com", displayName: "Lena", phone: "(555) 0142" };
const omar: SignupForm = { email: "omar@example.com", displayName: "Omar" };
console.log(phoneDigits(lena), phoneDigits(omar));
console.log(contactLine(lena));
console.log(contactLine(omar));
console.log(omar.phone?.length);`,
      note: `TypeScript keeps a property narrowing alive even across function calls, because it does not track side effects. If a callback might reassign form.phone in between, copy it into a const first and narrow the const.`,
      compilerError: `index.ts(8,10): error TS18048: 'form.phone' is possibly 'undefined'.`,
      compilerResult: `No errors. Hovering omar.phone?.length shows number | undefined.`,
      output: `7 0
Lena / (555) 0142
Omar / no phone
undefined`
    },
    {
      heading: `1.2 Optional property or T | undefined`,
      level: `beginner`,
      paragraphs: [
        `These two look almost the same and behave differently at the point of object creation. apartment?: string means the key may be left out. apartment: string | undefined means the key must be written, and its value is allowed to be undefined. In strict mode, forgetting a required-but-undefined key is TS2741, "Property 'apartment' is missing in type", which surprises people who think undefined already means "nothing".`,
        `Reading them is identical, both give string | undefined. So the real question is who writes the object. If a form or a config file produces it and might omit the field, use the question mark. If a function builds it and you want every builder to make a conscious decision, the explicit union forces that decision. Libraries sometimes use the explicit form for exactly that reason.`
      ],
      analogy: `A courier slip with a "flat number" line you may leave blank is the optional property. A slip where the line must carry either a number or the printed word NONE is the explicit union. In both cases the driver reads "no flat", but only the second slip proves somebody thought about it.`,
      wrongCode: `interface AddressExplicit {
  street: string;
  apartment: string | undefined;
}

const forgotten: AddressExplicit = { street: "12 Mill Road" };`,
      code: `interface AddressLoose {
  street: string;
  apartment?: string;
}

interface AddressExplicit {
  street: string;
  apartment: string | undefined;
}

const loose: AddressLoose = { street: "12 Mill Road" };
const explicit: AddressExplicit = { street: "12 Mill Road", apartment: undefined };

console.log(Object.keys(loose));
console.log(Object.keys(explicit));`,
      note: `At runtime the first object has one key and the second has two. That difference matters for in checks, Object.keys and JSON.stringify, and it is the reason exactOptionalPropertyTypes exists (topic 6).`,
      compilerError: `index.ts(6,7): error TS2741: Property 'apartment' is missing in type '{ street: string; }' but required in type 'AddressExplicit'.`,
      compilerResult: `No errors.`,
      output: `[ 'street' ]
[ 'street', 'apartment' ]`
    },
    {
      heading: `1.3 in versus === undefined`,
      level: `intermediate`,
      paragraphs: [
        `There are two ways to ask "did the caller give me this?" and they disagree on one case. The check "sms" in prefs asks whether the key exists on the object, own or inherited. The check prefs.sms === undefined asks whether the value is undefined. They differ when somebody wrote { sms: undefined } explicitly: the key exists, the value is undefined.`,
        `Most of the time you want the value check, because the question you really care about is whether there is something to use. The in operator earns its place when absence and "explicitly empty" mean different things, for example in a PATCH payload where a missing key means leave it alone and an explicit undefined (or null) means clear it. TypeScript also uses in for narrowing between union members, which is a separate feature.`,
        `Be careful with plain truthiness checks such as if (prefs.sms). They lump false, 0 and "" together with undefined, so a user who deliberately answered "no" looks the same as a user who never answered.`
      ],
      analogy: `A teacher with an attendance sheet can ask two different questions. "Is this student's name on the sheet at all?" is the in check. "Did the student answer yes, no, or leave the box blank?" is the value check. A student marked with an empty box is on the sheet but has no answer.`,
      wrongCode: `interface NotifyPrefs {
  sms?: boolean;
  email?: boolean;
}

const prefs: NotifyPrefs = { email: false };
const smsAnswer: boolean = prefs.sms;`,
      code: `interface NotifyPrefs {
  sms?: boolean;
  email?: boolean;
}

function explainPref(prefs: NotifyPrefs, key: keyof NotifyPrefs): string {
  if (!(key in prefs)) return key + ": never asked";
  const answer = prefs[key];
  if (answer === undefined) return key + ": asked, no answer";
  return key + ": " + (answer ? "yes" : "no");
}

const prefs: NotifyPrefs = { sms: undefined, email: false };
console.log(explainPref(prefs, "sms"));
console.log(explainPref(prefs, "email"));
console.log(explainPref({}, "sms"));`,
      note: `in also walks the prototype chain. For a plain data object that rarely matters, but Object.hasOwn(obj, "sms") is the stricter test when the object might inherit properties.`,
      compilerError: `index.ts(7,7): error TS2322: Type 'boolean | undefined' is not assignable to type 'boolean'.
  Type 'undefined' is not assignable to type 'boolean'.`,
      compilerResult: `No errors.`,
      output: `sms: asked, no answer
email: no
sms: never asked`
    },
    {
      heading: `1.4 Optional methods and what the emitted JavaScript looks like`,
      level: `intermediate`,
      paragraphs: [
        `Methods can be optional too. Both onValidate?(email: string): boolean and onDone?: () => void describe a callback the caller may or may not provide. Reading either gives you a function-or-undefined, so calling it directly is TS2722, "Cannot invoke an object which is possibly 'undefined'". The fix is the optional call operator: hooks.onDone?.() checks first, then calls only if there is a function there.`,
        `Look at the emitted JavaScript for this block. The interface is gone completely. The ?. and ?? operators stay exactly as you typed them, because the target is ES2022 and every modern engine runs them natively. Only if you compile for an older target does tsc rewrite them into ternaries. So the question mark on a property is purely a compile-time idea, while the operators you use to handle it are real JavaScript.`
      ],
      analogy: `A coffee machine with an optional milk frother. Before pressing the froth button you check whether the attachment is there. If it is missing you still get your coffee, you just skip the froth step.`,
      wrongCode: `interface CheckoutHooks {
  onValidate?(email: string): boolean;
  onDone?: () => void;
}

function finish(hooks: CheckoutHooks): void {
  hooks.onDone();
}`,
      code: `interface CheckoutHooks {
  onValidate?(email: string): boolean;
  onDone?: () => void;
}

function submit(email: string, hooks: CheckoutHooks): void {
  const valid = hooks.onValidate?.(email) ?? true;
  console.log("valid:", valid);
  if (valid) hooks.onDone?.();
}

submit("a@b.c", {});
submit("nobody", { onValidate: (e) => e.includes("@"), onDone: () => console.log("saved") });
submit("c@d.e", { onValidate: (e) => e.includes("@"), onDone: () => console.log("saved") });`,
      note: `If a method is optional, the callers decide whether it exists. If your own code must always call it, make it required and give callers a no-op to pass, which is usually simpler than ?.() all over the place.`,
      compilerError: `index.ts(7,3): error TS2722: Cannot invoke an object which is possibly 'undefined'.`,
      compilerResult: `No errors.`,
      output: `valid: true
valid: false
valid: true
saved`,
      emittedJs: `function submit(email, hooks) {
    const valid = hooks.onValidate?.(email) ?? true;
    console.log("valid:", valid);
    if (valid)
        hooks.onDone?.();
}
submit("a@b.c", {});
submit("nobody", { onValidate: (e) => e.includes("@"), onDone: () => console.log("saved") });
submit("c@d.e", { onValidate: (e) => e.includes("@"), onDone: () => console.log("saved") });`
    }
  ],
  compilerError: `index.ts(7,7): error TS2741: Property 'displayName' is missing in type '{ email: string; }' but required in type 'SignupForm'.`,
  compilerResult: `No errors. The type of quickSignup.phone is string | undefined.`,
  output: `undefined
555-0142`
};
