import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Choosing a default that helps`,
  level: `intermediate`,
  paragraphs: [
    `The default is what people get who have not thought about it. It should be right in the most common case and harmless in all others. Four candidates come up again and again.`,
    `A concrete type such as string or Error is good if one case clearly dominates. unknown is the honest choice when you cannot say anything about the content: users can pass it along but have to check before they use it. never means "there is none of this". And any switches off checking for all those who do not know it, which makes it the worst choice of all.`,
    `Ask yourself what happens if someone forgets the argument. With unknown they get an error as soon as they touch the content, and they learn that there is a parameter. With any they learn nothing.`
  ],
  analogy: `A smoke detector can be delivered with a battery, without one but with a red warning strip, or without one and without a word. The third looks just as good on the ceiling.`,
  wrongCode: `interface Message<Body = unknown> {
  channel: string;
  body: Body;
}

function show(message: Message): string {
  return message.body.text;
}`,
  compilerError: `index.ts(7,10): error TS18046: 'message.body' is of type 'unknown'.`,
  code: `interface Message<Body = unknown> {
  channel: string;
  body: Body;
}

function route(message: Message): string {
  return typeof message.body === "string" ? \`text for \${message.channel}\` : \`data for \${message.channel}\`;
}

const greeting: Message<string> = { channel: "studio", body: "on air in five" };
const levels: Message<number[]> = { channel: "mixer", body: [-12, -9] };

console.log(route(greeting), "|", route(levels));
console.log(greeting.body.length, levels.body.length);`,
  compilerResult: `No errors.`,
  output: `text for studio | data for mixer
14 2`,
  note: `route takes messages of every kind, because Message<string> fits Message<unknown>. As a parameter type, unknown is the most welcoming default.`,
  mistakes: [
    `Choosing any as default for compatibility with old code. It spreads into every file that omits the argument.`,
    `Choosing {} as default when you mean "any object". It admits numbers and strings, and you cannot read anything from it.`
  ],
  edgeCases: [
    `For parameters in a consuming position the situation is reversed. A callback type (value: Value) => void with unknown as default accepts only callbacks that can handle everything.`
  ],
  subsections: [
    {
      heading: `4.1 A default for the error type`,
      level: `intermediate`,
      paragraphs: [
        `Types for success or failure often have two parameters, and the second rarely varies. type Outcome<Value, Failure = Error> allows short annotations in most places and exact error types where they pay off.`,
        `Pay attention to how the two kinds meet. A function that accepts Outcome<number> does not accept an outcome with a custom error, unless this error has all the members of Error.`
      ],
      analogy: `A repair report has a box "other damage", preprinted with "none beyond normal wear". The mechanic only crosses this out when there is something to report.`,
      wrongCode: `type Outcome<Value, Failure = Error> = { ok: true; value: Value } | { ok: false; failure: Failure };

function logFailure(outcome: Outcome<number>): string {
  return outcome.ok ? "fine" : outcome.failure.message;
}

const upload: Outcome<number, "quota" | "offline"> = { ok: false, failure: "quota" };
logFailure(upload);`,
      compilerError: `index.ts(8,12): error TS2345: Argument of type '{ ok: false; failure: "quota" | "offline"; }' is not assignable to parameter of type 'Outcome<number, Error>'.
  Type '{ ok: false; failure: "quota" | "offline"; }' is not assignable to type '{ ok: false; failure: Error; }'.
    Types of property 'failure' are incompatible.
      Type 'string' is not assignable to type 'Error'.
        Type 'string' is not assignable to type 'Error'.`,
      code: `type Outcome<Value, Failure = Error> = { ok: true; value: Value } | { ok: false; failure: Failure };

function describe<Value, Failure>(outcome: Outcome<Value, Failure>, explain: (failure: Failure) => string): string {
  return outcome.ok ? "fine" : explain(outcome.failure);
}

function upload(megabytes: number): Outcome<number, "quota" | "offline"> {
  return megabytes > 200 ? { ok: false, failure: "quota" } : { ok: true, value: megabytes };
}
function encode(name: string): Outcome<string> {
  return name.endsWith(".wav") ? { ok: true, value: name } : { ok: false, failure: new Error("not a wav file") };
}

console.log(describe(upload(350), (failure) => \`stopped: \${failure}\`));
console.log(describe(encode("pilot.txt"), (failure) => failure.message));`,
      compilerResult: `No errors.`,
      output: `stopped: quota
not a wav file`,
      note: `describe names both parameters. Generic helpers should pass the second one on instead of relying on the default, otherwise they work only for the standard case.`
    },
    {
      heading: `4.2 never for something that does not exist`,
      level: `advanced`,
      paragraphs: [
        `never as default expresses absence. If a type has a parameter for additional event names, for example, then without an argument there are no additional ones. In a union never vanishes, so "play" | "stop" | never is simply "play" | "stop".`,
        `This works for unions. As a property type never has another effect: a required property of type never can no longer be filled, and no object of the type can be created.`
      ],
      analogy: `A line at the bottom of the menu for "today's specials" is left blank on quiet days. The rest of the menu is no worse for it, and nobody orders an empty line.`,
      wrongCode: `type PlayerEvent<Extra extends string = never> = "play" | "stop" | Extra;

const events: PlayerEvent[] = ["play", "chapter"];`,
      compilerError: `index.ts(3,40): error TS2322: Type '"chapter"' is not assignable to type 'PlayerEvent<never>'.`,
      code: `type PlayerEvent<Extra extends string = never> = "play" | "stop" | Extra;

function record<Extra extends string = never>(events: PlayerEvent<Extra>[]): string {
  return events.join(" > ");
}

const basic: PlayerEvent[] = ["play", "stop"];
const podcast: PlayerEvent<"chapter" | "skip-intro">[] = ["play", "skip-intro", "chapter", "stop"];

console.log(record(basic));
console.log(record(podcast), podcast.length);`,
      compilerResult: `No errors.`,
      output: `play > stop
play > skip-intro > chapter > stop 4`,
      note: `never and unknown are opposites here. "Nothing more" is never, "I cannot say" is unknown.`
    }
  ]
};
