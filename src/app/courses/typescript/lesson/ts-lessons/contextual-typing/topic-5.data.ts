import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Context in generic calls`,
  level: `advanced`,
  paragraphs: [
    `In a generic call two things happen at the same time. The arguments are used to find the type parameter, and the type parameter gives context to the callbacks. The compiler solves this by going in two rounds. First it looks at all arguments that do not need a context, such as values and functions without unannotated parameters. Then it goes through the callbacks from left to right.`,
    `For you this means that data should come before the callbacks that work with it. With separate arguments the order is less important as long as at least one of them settles the type in the first round.`,
    `Inside a single object literal things were worse for a long time. Since TypeScript 4.7 the properties are processed from left to right as well, so a function that produces something can supply the type for one that follows it.`
  ],
  analogy: `On an assembly line the second station works on what the first one has put on the belt. Swap the stations and the second one waits in front of an empty belt.`,
  wrongCode: `function runStep<T>(step: { load: (id: number) => T; print: (item: T) => string }): string {
  return step.print(step.load(4));
}

runStep({
  print: (item) => item.species,
  load: (id) => ({ id, species: "cornflower" }),
});`,
  compilerError: `index.ts(6,20): error TS18046: 'item' is of type 'unknown'.`,
  code: `function runStep<T>(step: { load: (id: number) => T; print: (item: T) => string }): string {
  return step.print(step.load(4));
}

const line = runStep({
  load: (id) => ({ id, species: "cornflower" }),
  print: (item) => \`#\${item.id} \${item.species}\`,
});

console.log(line);`,
  compilerResult: `No errors.`,
  output: `#4 cornflower`,
  note: `Same call, same functions, only the order is different. In the wrong version item is unknown when print is examined.`,
  mistakes: [
    `Reaching for type arguments immediately, when changing the order of two properties would be enough.`,
    `Designing functions with the callback first and the data last, without a reason.`
  ],
  edgeCases: [
    `A callback without parameters needs no context and is handled in the first round, wherever it stands.`
  ],
  subsections: [
    {
      heading: `5.1 Parameter order in your own functions`,
      level: `advanced`,
      paragraphs: [
        `If you write a helper with data and a callback, put the data first. The caller's callback is then typed by the data, and the editor can offer suggestions while the caller is still typing the arrow function.`,
        `For helpers that are prepared first and get the data later, as in functional style, the information is missing at the first call. There the caller has to annotate the parameter. That is a price of this style, not a mistake of the caller.`
      ],
      analogy: `The recipe is easier to follow if the ingredients are on the table before somebody explains what to do with "it".`,
      wrongCode: `const sumBy = <T>(read: (item: T) => number) => (items: T[]): number =>
  items.reduce((sum, item) => sum + read(item), 0);

const litres = sumBy((barrel) => barrel.litres)([{ litres: 30 }, { litres: 50 }]);`,
      compilerError: `index.ts(4,34): error TS18046: 'barrel' is of type 'unknown'.`,
      code: `function sumBy<T>(items: T[], read: (item: T) => number): number {
  return items.reduce((sum, item) => sum + read(item), 0);
}

const barrels = [{ litres: 30, oak: true }, { litres: 50, oak: false }];

console.log(sumBy(barrels, (barrel) => barrel.litres));
console.log(sumBy(barrels, (barrel) => (barrel.oak ? 1 : 0)));`,
      compilerResult: `No errors.`,
      output: `80
1`,
      note: `In the wrong version T has nothing to go by and becomes unknown. An annotation (barrel: { litres: number }) would fix the call.`
    },
    {
      heading: `5.2 A context for this`,
      level: `advanced`,
      paragraphs: [
        `A function type may declare a this parameter. A normal function expression in this place then knows what this is. For objects with many methods, the helper type ThisType sets it for all of them at once. It needs noImplicitThis, which strict includes.`,
        `Arrow functions do not take part. They have no this of their own and use the one from outside, no matter what the context says.`
      ],
      analogy: `"Hand me my coat" depends on who says it. If the play states that the line belongs to the count, everybody on stage goes for the count's coat.`,
      wrongCode: `interface Counter {
  total: number;
}

function onTick(counter: Counter, handler: (this: Counter, step: number) => void): void {
  handler.call(counter, 5);
}

onTick({ total: 1 }, function (step) {
  this.totals += step;
});`,
      compilerError: `index.ts(10,8): error TS2551: Property 'totals' does not exist on type 'Counter'. Did you mean 'total'?`,
      code: `interface Counter {
  total: number;
}

function onTick(counter: Counter, handler: (this: Counter, step: number) => void): void {
  handler.call(counter, 5);
}

const visitors: Counter = { total: 1 };
onTick(visitors, function (step) {
  this.total += step;
});

console.log(visitors.total);`,
      compilerResult: `No errors.`,
      output: `6`,
      note: `In new code, pass the object as a normal parameter. A contextual this is mainly useful for describing existing libraries.`
    }
  ]
};
