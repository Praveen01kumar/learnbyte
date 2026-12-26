import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Handler names from event names`,
  level: `intermediate`,
  paragraphs: [
    `The classic use of Capitalize is building names like onScroll. A template literal type looks like a template string with types in the holes: on\${Capitalize<EventName>}, wrapped in backticks. The compiler fills the hole with each member of the union and produces the finished names.`,
    `Why bother? Because the relation between scroll and onScroll is a rule, and rules belong in one place. Any list you maintain by hand next to another list will drift. Here the second list cannot drift, since it does not exist as text anywhere in your source.`,
    `Read such a type from the inside out. EventName is a union, Capitalize changes each member, and the template puts "on" in front. The order matters: Capitalize<on\${EventName}> would capitalise the o of on instead.`
  ],
  analogy: `In a hotel, the key for room 12 hangs on hook 12. Nobody keeps a separate sheet that says which hook belongs to which room, because the number tells you.`,
  wrongCode: `type PlayerEvent = "play" | "pause" | "seek";
type HandlerName = \`on\${Capitalize<PlayerEvent>}\`;

const registered: HandlerName[] = ["onPlay", "onpause"];`,
  compilerError: `index.ts(4,46): error TS2820: Type '"onpause"' is not assignable to type '"onPlay" | "onPause" | "onSeek"'. Did you mean '"onPause"'?`,
  code: `type PlayerEvent = "play" | "pause" | "seek";
type HandlerName = \`on\${Capitalize<PlayerEvent>}\`;

const registered: HandlerName[] = ["onPlay", "onSeek"];

function isHandled(name: HandlerName): string {
  return \`\${name}: \${registered.includes(name) ? "handled" : "ignored"}\`;
}

console.log(isHandled("onPlay"));
console.log(isHandled("onPause"));`,
  compilerResult: `No errors.`,
  output: `onPlay: handled
onPause: ignored`,
  note: `The template form needs backticks in a type position. Writing the type with ordinary quotes gives you one literal that contains a dollar sign and braces, which compiles and matches nothing useful.`,
  mistakes: [
    `Capitalising the finished name instead of the event. Capitalize<on\${E}> yields "Onplay".`,
    `Declaring the event list as string[] and expecting a union. Derive the union from an as const array when you need both the list and the type.`
  ],
  edgeCases: [
    `Native DOM properties such as onclick are all lower case. The onClick style is a convention of component libraries, so do not use this type to describe HTMLElement.`
  ],
  subsections: [
    {
      heading: `3.1 One runtime list, two types`,
      level: `intermediate`,
      paragraphs: [
        `Your code probably needs the event names at runtime too, to loop over them. Types cannot be looped over. The other direction does work: write an array with as const, take the union from it with typeof and an index, and derive the handler names from that union.`,
        `Now there is a single array at the top of the file. The union and the handler names both follow from it.`
      ],
      analogy: `A theatre prints one programme. The ushers, the lighting crew and the ticket desk all read from that sheet, and a change on it reaches everyone.`,
      wrongCode: `const sensorEvents = ["online", "reading", "failure"];
type SensorEvent = (typeof sensorEvents)[number];
type SensorHandler = \`on\${Capitalize<SensorEvent>}\`;

const wanted: SensorHandler = "reading";`,
      compilerError: `index.ts(5,7): error TS2322: Type '"reading"' is not assignable to type '\`on\${Capitalize<string>}\`'.`,
      code: `const sensorEvents = ["online", "reading", "failure"] as const;
type SensorEvent = (typeof sensorEvents)[number];
type SensorHandler = \`on\${Capitalize<SensorEvent>}\`;

function handlerFor(event: SensorEvent): SensorHandler {
  return \`on\${event.charAt(0).toUpperCase()}\${event.slice(1)}\` as SensorHandler;
}

for (const event of sensorEvents) {
  console.log(event, "=>", handlerFor(event));
}`,
      compilerResult: `No errors.`,
      output: `online => onOnline
reading => onReading
failure => onFailure`,
      note: `Look at the error in the wrong version. Without as const the array is string[], and the handler type decays to the pattern on\${Capitalize<string>}, which would accept any onSomething.`
    },
    {
      heading: `3.2 Two unions in one template`,
      level: `intermediate`,
      paragraphs: [
        `Put two unions into the same template and TypeScript builds every combination. Two phases and three actions give six names. That is handy for lifecycle hooks such as beforeSave and afterSave, where the first part keeps its lower case letter and only the second is capitalised.`,
        `Keep an eye on the arithmetic. Combinations multiply, and three unions of fifty members are already 125,000 names. The compiler gives up with TS2590 when a union gets too complex to represent.`
      ],
      analogy: `Three shirts and two pairs of trousers make six outfits. Packing thirty of each makes nine hundred, and your suitcase does not care that you only wanted to be prepared.`,
      wrongCode: `type Phase = "before" | "after";
type Action = "save" | "publish" | "archive";
type HookName = \`\${Phase}\${Capitalize<Action>}\`;

const hook: HookName = "duringSave";`,
      compilerError: `index.ts(5,7): error TS2322: Type '"duringSave"' is not assignable to type '"beforeSave" | "beforePublish" | "beforeArchive" | "afterSave" | "afterPublish" | "afterArchive"'.`,
      code: `type Phase = "before" | "after";
type Action = "save" | "publish" | "archive";
type HookName = \`\${Phase}\${Capitalize<Action>}\`;

const hooks: Partial<Record<HookName, () => string>> = {
  beforePublish: () => "spell check",
  afterPublish: () => "notify subscribers",
  afterArchive: () => "free disk space",
};

for (const name of Object.keys(hooks)) {
  console.log(name);
}
console.log(hooks.beforePublish?.());`,
      compilerResult: `No errors.`,
      output: `beforePublish
afterPublish
afterArchive
spell check`,
      note: `If only a few combinations make sense, list them. A generated union that is mostly nonsense hides mistakes instead of catching them.`
    }
  ]
};
