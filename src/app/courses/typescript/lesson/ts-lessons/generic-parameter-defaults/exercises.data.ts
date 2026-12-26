import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Shorten the annotations`,
    task: `Define a type Setting<Value, Scope> with value and scope, where nearly all settings have the scope "user" and most values are booleans. Choose defaults so that Setting alone describes the common case. Create one with the defaults and one for a number with the scope "device".`,
    hint: `Both parameters can have a default. Constrain the scope to the two permitted literals.`,
    solution: `interface Setting<Value = boolean, Scope extends "user" | "device" = "user"> {
  value: Value;
  scope: Scope;
}

const darkMode: Setting = { value: true, scope: "user" };
const volume: Setting<number, "device"> = { value: 70, scope: "device" };

console.log(darkMode.value ? "dark" : "light", volume.value / 100, volume.scope);`,
    expectedOutput: `dark 0.7 device`
  },
  {
    title: `Explain the unexpected error`,
    task: `The function pair<A, B = string>(a: A, b: B) returns a tuple. The call pair<number>(1, 2) does not compile. Write the function so that this mistake can no longer happen, and show two calls with different types for b.`,
    hint: `The default is the culprit, since it is used as soon as one argument is written. Is it needed at all?`,
    solution: `function pair<A, B>(a: A, b: B): [A, B] {
  return [a, b];
}

const [season, episode] = pair(1, 2);
const [part, title] = pair(1, "Moss");
console.log(season + episode, part, title.length);`,
    expectedOutput: `3 1 4`
  },
  {
    title: `Extend a public type`,
    task: `An interface Subscriber has email: string and plan: "free" | "pro". Make the type of plan adjustable without breaking existing annotations. Write a function countPlan that works for every variant.`,
    hint: `Use the previous union as default. The function needs a parameter of its own that it passes on.`,
    solution: `interface Subscriber<Plan extends string = "free" | "pro"> {
  email: string;
  plan: Plan;
}

function countPlan<Plan extends string>(subscribers: readonly Subscriber<Plan>[], plan: Plan): number {
  return subscribers.filter((subscriber) => subscriber.plan === plan).length;
}

const listeners: Subscriber[] = [
  { email: "ilse@example.com", plan: "pro" },
  { email: "omar@example.com", plan: "free" },
];
const schools: Subscriber<"class" | "campus">[] = [{ email: "office@example.edu", plan: "campus" }];

console.log(countPlan(listeners, "pro"), countPlan(schools, "class"));`,
    expectedOutput: `1 0`
  },
  {
    title: `A tuple from a string`,
    task: `Write a type Split<Text, Separator> that breaks a string literal into a tuple of its parts, with "," as default separator. Collect the parts in a third, internal parameter with an empty tuple as default. Prove the result with annotated constants.`,
    hint: `Match the text against a template literal type with infer Head, the separator and infer Tail. Put Head into the collecting tuple and go on with Tail.`,
    solution: `type Split<Text extends string, Separator extends string = ",", Parts extends string[] = []> =
  Text extends \`\${infer Head}\${Separator}\${infer Tail}\`
    ? Split<Tail, Separator, [...Parts, Head]>
    : [...Parts, Text];

const tags: Split<"moss,tides,clocks"> = ["moss", "tides", "clocks"];
const time: Split<"00:31:04", ":"> = ["00", "31", "04"];

console.log(tags.length, tags[2]);
console.log(Number(time[1]) * 60 + Number(time[2]));`,
    expectedOutput: `3 clocks
1864`
  }
];
