import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Destructuring and narrowing`,
  level: `intermediate`,
  paragraphs: [
    `Destructuring breaks an object into separate variables. For a long time this meant the end of narrowing, because the connection between the tag and the other properties was lost. TypeScript 4.6 changed that: if you take both out in the same destructuring, checking the tag narrows the other variable.`,
    `The rules are strict. The variables must be const, or parameters to which nothing is assigned. There must be no default values on the way, and the properties must come from the same pattern. The object on the right must have the union type.`,
    `A property that does not exist in all variants cannot be destructured at the start, any more than it can be read with a dot. So the technique suits variants that use the same property name with different types, such as payload or value.`
  ],
  analogy: `Two walkers are tied together with a rope. If one turns left, you know where the other one is going. Cut the rope and you have to ask each of them.`,
  wrongCode: `type Setting =
  | { control: "slider"; value: number }
  | { control: "textbox"; value: string };

function render(setting: Setting): string {
  let { control, value } = setting;
  return control === "slider" ? value.toFixed(1) : value.trim();
}`,
  compilerError: `index.ts(7,39): error TS2339: Property 'toFixed' does not exist on type 'string | number'.
  Property 'toFixed' does not exist on type 'string'.
index.ts(7,58): error TS2339: Property 'trim' does not exist on type 'string | number'.
  Property 'trim' does not exist on type 'number'.`,
  code: `type Setting =
  | { control: "slider"; value: number }
  | { control: "textbox"; value: string }
  | { control: "toggle"; value: boolean };

function render({ control, value }: Setting): string {
  switch (control) {
    case "slider":
      return \`[\${"=".repeat(Math.round(value))}]\`;
    case "textbox":
      return \`"\${value.trim()}"\`;
    case "toggle":
      return value ? "(on)" : "(off)";
  }
}

console.log(render({ control: "slider", value: 4.2 }));
console.log(render({ control: "textbox", value: " front brake " }));
console.log(render({ control: "toggle", value: false }));`,
  compilerResult: `No errors.`,
  output: `[====]
"front brake"
(off)`,
  note: `The only problem in the wrong version is the word let. Many linters flag it anyway, through the rule prefer-const.`,
  mistakes: [
    `Reassigning one of the destructured parameters. A single assignment anywhere in the function turns the connection off.`,
    `Destructuring a property that only some of the variants have, to save a line. It is an error on the first line and not in the branch.`
  ],
  edgeCases: [
    `Taking just the tag out also works: after const { control } = setting, a check of control narrows setting itself, thanks to aliased conditions since 4.4.`
  ],
  subsections: [
    {
      heading: `3.1 The rest object stays wide`,
      level: `intermediate`,
      paragraphs: [
        `A pattern such as { kind, ...rest } looks attractive: read the tag and pass the remainder on. The rest variable is not part of the connection, though. After checking the tag, rest still has the union of all remainders.`,
        `Narrow the whole object first and destructure inside the branch. There the object has only one type and rest is exact.`
      ],
      analogy: `You take the label off a jar and then sort by labels. The contents of the jars are now a mystery, and the labels lie neatly in a row.`,
      wrongCode: `type Sensor = { kind: "tilt"; degrees: number } | { kind: "door"; open: boolean };

function log({ kind, ...rest }: Sensor): string {
  return kind === "tilt" ? \`\${rest.degrees} degrees\` : "door";
}`,
      compilerError: `index.ts(4,36): error TS2339: Property 'degrees' does not exist on type '{ degrees: number; } | { open: boolean; }'.
  Property 'degrees' does not exist on type '{ open: boolean; }'.`,
      code: `type Sensor =
  | { kind: "tilt"; degrees: number; axis: "x" | "y" }
  | { kind: "door"; open: boolean };

function log(sensor: Sensor): string {
  if (sensor.kind === "tilt") {
    const { kind, ...reading } = sensor;
    return \`\${kind}: \${JSON.stringify(reading)}\`;
  }
  return sensor.open ? "door open" : "door closed";
}

console.log(log({ kind: "tilt", degrees: 12, axis: "y" }));
console.log(log({ kind: "door", open: true }));`,
      compilerResult: `No errors.`,
      output: `tilt: {"degrees":12,"axis":"y"}
door open`,
      note: `The same applies to a spread into a function call. Check first, take apart afterwards.`
    },
    {
      heading: `3.2 Tuples as discriminated unions`,
      level: `advanced`,
      paragraphs: [
        `The first element of a tuple can be the tag. For commands with few arguments this is shorter than an object: ["move", 3] or ["stop"]. Destructuring works by the same rules, even directly in a parameter list.`,
        `It pays off for internal messages with one or two values. As soon as you have to ask what the third element means, use objects with names.`
      ],
      analogy: `A ship's telegraph has a lever with a few positions, and next to some of them a number. The crew below reads "ahead, half" and does not need a form.`,
      wrongCode: `type LiftCommand = ["go", number] | ["hold", string];

function run(...[action, detail]: LiftCommand): string {
  return action === "hold" ? \`floor \${detail.toFixed(0)}\` : "waiting";
}`,
      compilerError: `index.ts(4,46): error TS2551: Property 'toFixed' does not exist on type 'string'. Did you mean 'fixed'?`,
      code: `type LiftCommand = ["go", number] | ["hold", string] | ["reset"];

function run(...[action, detail]: LiftCommand): string {
  switch (action) {
    case "go":
      return \`to floor \${detail.toFixed(0)}\`;
    case "hold":
      return \`held: \${detail.toUpperCase()}\`;
    case "reset":
      return "back to the ground floor";
  }
}

console.log(run("go", 4));
console.log(run("hold", "wheelchair"));
console.log(run("reset"));`,
      compilerResult: `No errors.`,
      output: `to floor 4
held: WHEELCHAIR
back to the ground floor`,
      note: `In the case "reset" the variable detail has the type undefined. The compiler knows that this command has no second element.`
    }
  ]
};
