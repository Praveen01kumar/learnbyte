import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Wrapping behaviour by hand first`,
  level: `beginner`,
  paragraphs: [
    `Before any @ sign appears, look at the idea underneath. In JavaScript a function is a value. You can pass it to another function, and that other function can hand back a new one which does something extra and then calls the original. This is called wrapping, and a method decorator is little more than a tidy way to write it.`,
    `The original function is never edited. Its body stays as it was, and the wrapper holds a reference to it through a closure. Whoever calls the wrapper gets the additional behaviour, whoever still has the original does not.`,
    `That last sentence is worth a second look, because it explains many decorator surprises later. Wrapping does not change a function. It creates another one, and you have to make sure everybody uses the new one.`
  ],
  analogy: `A florist puts a bouquet into paper and ties a ribbon around it. The flowers have not changed. The customer who receives the parcel gets paper, ribbon and flowers, while somebody who picks a stem from the bucket gets only a stem.`,
  code: `function bakeTime(loaves: number): number {
  return 25 + loaves * 2;
}

function announce(task: (amount: number) => number): (amount: number) => number {
  return (amount) => {
    console.log(\`starting with \${amount}\`);
    const result = task(amount);
    console.log(\`finished, result \${result}\`);
    return result;
  };
}

const announcedBakeTime = announce(bakeTime);
announcedBakeTime(6);
console.log("original:", bakeTime(6));`,
  compilerResult: `No errors.`,
  output: `starting with 6
finished, result 37
original: 37`,
  note: `No decorator system is involved here, so this runs in any TypeScript version. If you can read this snippet, you already understand the hardest part.`,
  mistakes: [
    `Calling the original function by habit and wondering why the extra behaviour is missing. The wrapper is a separate value with its own name.`,
    `Forgetting to return the result of the inner call. The wrapper then quietly turns every answer into undefined, unless a return type makes the compiler complain.`
  ],
  edgeCases: [
    `Each wrapper adds one more function call. That is nothing for a request handler and can be measurable in a loop that runs millions of times.`
  ],
  subsections: [
    {
      heading: `1.1 Keeping parameters and return types intact`,
      level: `beginner`,
      paragraphs: [
        `The announce function above only accepts tasks that take one number. A useful wrapper should fit any function, and the caller should still be told off for passing wrong arguments. Two type parameters solve that: one for the list of arguments, one for the return value.`,
        `Args extends unknown[] captures the whole parameter list as a tuple. Spread it on the way in, spread it on the way out, and the wrapped function has exactly the signature of the original. You will see the same pattern in almost every typed decorator.`
      ],
      analogy: `A good interpreter at a meeting repeats what was said in full, to the right person, in the right order. If he summarises everything as "they talked about something", the meeting is useless.`,
      wrongCode: `function counted<Args extends unknown[], Result>(task: (...args: Args) => Result) {
  let calls = 0;
  return (...args: Args): Result => {
    calls += 1;
    console.log(\`call \${calls}\`);
    return task(...args);
  };
}

const seatLabel = counted((row: string, seat: number) => \`\${row}\${seat}\`);
seatLabel("F", "12");`,
      compilerError: `index.ts(11,16): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.`,
      code: `function counted<Args extends unknown[], Result>(task: (...args: Args) => Result) {
  let calls = 0;
  return (...args: Args): Result => {
    calls += 1;
    console.log(\`call \${calls}\`);
    return task(...args);
  };
}

const platform = counted((train: string, track: number) => \`\${train} leaves from track \${track}\`);
console.log(platform("Night Express", 4));
console.log(platform("Coast Line", 11));`,
      compilerResult: `No errors.`,
      output: `call 1
Night Express leaves from track 4
call 2
Coast Line leaves from track 11`,
      note: `unknown[] is only the constraint, the loosest thing Args may be. The actual type is inferred from the function you pass in, so nothing becomes unknown for the caller.`
    },
    {
      heading: `1.2 Why this gets awkward with class methods`,
      level: `intermediate`,
      paragraphs: [
        `Methods live on the prototype of a class, and they depend on this. To wrap one by hand you have to fetch it from the prototype, build a wrapper with the function keyword so that this is passed along, call the original with .call, and assign the result back. It works. It also happens far away from the method, usually at the bottom of the file, where the next reader will not look.`,
        `An arrow function in that spot is the classic error. Arrows take this from the surrounding scope, so the wrapper would hand the wrong object to the original. TypeScript notices in a module, because this at the top level has no useful type.`
      ],
      analogy: `Someone sticks a note about the coffee machine on the back of the storeroom door. The note is correct. Everybody who uses the machine misses it.`,
      code: `class Greenhouse {
  constructor(private readonly name: string) {}

  water(litres: number): string {
    return \`\${this.name} received \${litres} litres\`;
  }
}

const plainWater = Greenhouse.prototype.water;
Greenhouse.prototype.water = function (this: Greenhouse, litres: number): string {
  const capped = Math.min(litres, 50);
  return plainWater.call(this, capped);
};

const north = new Greenhouse("North house");
console.log(north.water(20));
console.log(north.water(400));`,
      compilerResult: `No errors.`,
      output: `North house received 20 litres
North house received 50 litres`,
      note: `Read the last assignment again and imagine it sitting directly above the water method as one short line. That is the whole sales pitch for decorators.`
    }
  ]
};
