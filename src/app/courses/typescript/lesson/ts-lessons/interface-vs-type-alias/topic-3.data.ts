import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. What only an interface can do`,
  level: `intermediate`,
  paragraphs: [
    `Two abilities belong to interfaces alone. They can be declared several times and merge into one type, and their members can use the polymorphic type this. Everything else people mention in favour of interfaces is a matter of comfort, for instance the extends keyword or the shorter error messages.`,
    `Merging is the one that decides real cases. A type exported from a library as an interface can be extended by its users, without a new release. The same type exported as an alias is closed.`,
    `Openness cuts both ways. A closed type is easier to reason about, since the definition in front of you is the entire truth. An open one may have been amended by a plugin three folders away.`
  ],
  analogy: `The committee keeps its statutes in a binder with a clip, so that amendments can be added. The founding deed is bound and sealed, and that is on purpose too.`,
  wrongCode: `type RadioShow = { host: string };
type RadioShow = { startsAt: string };`,
  compilerError: `index.ts(1,6): error TS2300: Duplicate identifier 'RadioShow'.
index.ts(2,6): error TS2300: Duplicate identifier 'RadioShow'.`,
  code: `interface RadioShow {
  host: string;
}
interface RadioShow {
  startsAt: string;
}

const breakfast: RadioShow = { host: "Femke", startsAt: "06:00" };
console.log(Object.entries(breakfast).map(([key, value]) => \`\${key}=\${value}\`).join(" "));`,
  compilerResult: `No errors.`,
  output: `host=Femke startsAt=06:00`,
  note: `Closed does not mean unusable. Anybody can still build RadioShow & { sponsor: string } under a new name. What they cannot do is change what the old name means for everyone else.`,
  mistakes: [
    `Choosing aliases for a plugin API, then telling users to write casts because they cannot add their options.`,
    `Choosing interfaces for reasons of merging in an application where nobody will ever augment them. It is harmless, but it is not an argument.`
  ],
  edgeCases: [
    `A class and an interface with the same name in the same scope merge as well. An alias next to a class of the same name is a duplicate identifier.`
  ],
  subsections: [
    {
      heading: `3.1 Public types that others can augment`,
      level: `intermediate`,
      paragraphs: [
        `Suppose you write a logging package. Applications want to attach their own fields to each entry, such as a tenant or a request number, and have your functions accept them. Export the entry as an interface and they can reopen it in one declaration file.`,
        `In a single file the principle looks like two declarations of the same name. Across packages the second one is wrapped in declare module. The function that consumes the interface does not change at all.`
      ],
      analogy: `The town map in the station has empty hooks around it. Shops hang up their own signs and the map stays the same map.`,
      wrongCode: `type LogEntry = { message: string };

const entry: LogEntry = { message: "saved", tenant: "north" };`,
      compilerError: `index.ts(3,45): error TS2322: Type '{ message: string; tenant: string; }' is not assignable to type 'LogEntry'.
  Object literal may only specify known properties, and 'tenant' does not exist in type 'LogEntry'.`,
      code: `interface LogEntry {
  message: string;
}

function format(entry: LogEntry): string {
  return JSON.stringify(entry);
}

// added by the application that uses the logger
interface LogEntry {
  tenant?: string;
}

console.log(format({ message: "saved", tenant: "north" }));
console.log(format({ message: "started" }));`,
      compilerResult: `No errors.`,
      output: `{"message":"saved","tenant":"north"}
{"message":"started"}`,
      note: `Members added by augmentation should be optional unless every existing creator of the object is updated too. A required one breaks code that never heard of your field.`
    },
    {
      heading: `3.2 The polymorphic this type`,
      level: `advanced`,
      paragraphs: [
        `Inside an interface or a class, this can be used as a type and stands for the type of the object you are calling on. In a type alias made of braces it is not available, and the compiler answers with TS2526.`,
        `It matters for chainable APIs whose interface is extended later. For an alias you would have to imitate it with a type parameter that refers to the finished type, which is much harder to read.`
      ],
      analogy: `"Return to sender" on an envelope works for every sender in the world. Printing one particular name there would be right for a single person.`,
      wrongCode: `type Knitting = {
  row(stitches: string): this;
};`,
      compilerError: `index.ts(2,26): error TS2526: A 'this' type is available only in a non-static member of a class or interface.`,
      code: `interface Knitting {
  row(stitches: string): this;
}
interface Scarf extends Knitting {
  fringe(cm: number): this;
  pattern(): string;
}

function castOn(): Scarf {
  const steps: string[] = [];
  return {
    row(stitches) {
      steps.push(stitches);
      return this;
    },
    fringe(cm) {
      steps.push(\`fringe \${cm}cm\`);
      return this;
    },
    pattern: () => steps.join(" / "),
  };
}

console.log(castOn().row("k2 p2").fringe(6).row("p2 k2").pattern());`,
      compilerResult: `No errors.`,
      output: `k2 p2 / fringe 6cm / p2 k2`,
      note: `After row the chain still offers fringe, although row is declared on the parent. That is the entire point of returning this.`
    }
  ]
};
