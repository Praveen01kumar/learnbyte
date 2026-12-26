import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Merging into a namespace you do not own`,
  level: `advanced`,
  paragraphs: [
    `The most practical use of the feature today is adding to somebody else's typings. Node keeps the type of process.env in the namespace NodeJS, and several web frameworks have a global namespace for request data. They do that on purpose: a global namespace is an open door for additions.`,
    `From a module you have to step into the global scope first, with declare global. Inside, you repeat the namespace and the interface with your additions, and the ordinary rules do the rest: namespace joins namespace, interface joins interface.`,
    `You add types, not values. The compiler now believes that the property exists, and your program must make that true.`
  ],
  analogy: `The hall of the apartment house has a shared notice board. The landlord put it up, every tenant may pin something to it, and a note about a bicycle for sale does not create a bicycle.`,
  wrongCode: `namespace Boarding {
  export interface Passenger {
    meal: string;
  }
}

const guest: Boarding.Passenger = { name: "Lin", meal: "vegetarian" };
console.log(guest);`,
  compilerError: `index.ts(7,37): error TS2322: Type '{ name: string; meal: string; }' is not assignable to type 'Passenger'.
  Object literal may only specify known properties, and 'name' does not exist in type 'Passenger'.`,
  code: `// file: airline-kit.d.ts
declare namespace Boarding {
  interface Passenger {
    name: string;
  }
}
// file: index.ts
declare global {
  namespace Boarding {
    interface Passenger {
      meal: string;
    }
  }
}

const guest: Boarding.Passenger = { name: "Lin", meal: "vegetarian" };
console.log(\`\${guest.name} ordered \${guest.meal}\`);
export {};`,
  compilerResult: `No errors. airline-kit.d.ts plays the role of a library's typings.`,
  output: `Lin ordered vegetarian`,
  note: `Without declare global you create a new, local namespace that only looks like the library's. That is what happens in the wrong version.`,
  mistakes: [
    `Adding a required property to a shared interface and forgetting that all existing objects of that type now lack it. Make additions optional unless you set them everywhere.`,
    `Hiding such an addition in a random source file. Put it in one place with a clear name, for example src/types.`
  ],
  edgeCases: [
    `An addition applies to the whole program as soon as the file is part of the compilation, not only to files that import it.`
  ],
  subsections: [
    {
      heading: `6.1 Environment variables with proper names`,
      level: `intermediate`,
      paragraphs: [
        `Here is the case you will most likely write. The interface ProcessEnv inside NodeJS says that every variable is a string or undefined. Add the names your application uses and the editor completes them.`,
        `Think twice before you type them as plain string. The compiler would then stop asking what happens if the variable is missing, and on some server it will be missing.`
      ],
      analogy: `A packing list with "passport" on it does not put the passport in the bag. It reminds you to look.`,
      wrongCode: `declare global {
  namespace NodeJS {
    interface ProcessEnv {
      GREENHOUSE_CELSIUS?: string;
    }
  }
}

const target: number = process.env.GREENHOUSE_CELSIUS;
export {};`,
      compilerError: `index.ts(9,7): error TS2322: Type 'string | undefined' is not assignable to type 'number'.
  Type 'undefined' is not assignable to type 'number'.`,
      code: `declare global {
  namespace NodeJS {
    interface ProcessEnv {
      GREENHOUSE_CELSIUS?: string;
    }
  }
}

function targetTemperature(env: NodeJS.ProcessEnv): number {
  const parsed = Number(env.GREENHOUSE_CELSIUS ?? "22");
  return Number.isFinite(parsed) ? parsed : 22;
}

console.log(targetTemperature({}));
console.log(targetTemperature({ GREENHOUSE_CELSIUS: "27" }));
export {};`,
      compilerResult: `No errors.`,
      output: `22
27`,
      note: `Passing the environment as a parameter keeps the function testable. The real program calls it with process.env.`
    },
    {
      heading: `6.2 An addition can conflict`,
      level: `advanced`,
      paragraphs: [
        `Merging interfaces works as long as properties with the same name have the same type. Redeclare one with another type and the compiler reports TS2717, pointing at the later declaration.`,
        `You cannot change what is there, only add. If the library's own type is wrong, wrap the value in a function of yours with the correct type, or report the problem to the authors.`
      ],
      analogy: `On a shared shopping list you can add lines. Crossing out "milk" and writing "oat milk" over it needs the agreement of the person who wrote it.`,
      wrongCode: `// file: seat-kit.d.ts
declare namespace SeatKit {
  interface Seat {
    row: number;
  }
}
// file: index.ts
declare global {
  namespace SeatKit {
    interface Seat {
      row: string;
    }
  }
}
export {};`,
      compilerError: `index.ts(4,7): error TS2717: Subsequent property declarations must have the same type.  Property 'row' must be of type 'number', but here has type 'string'.`,
      code: `// file: seat-kit.d.ts
declare namespace SeatKit {
  interface Seat {
    row: number;
  }
}
// file: index.ts
interface LabelledSeat extends SeatKit.Seat {
  rowLabel: string;
}

function withLabel(seat: SeatKit.Seat): LabelledSeat {
  return { ...seat, rowLabel: String.fromCharCode(64 + seat.row) };
}

console.log(withLabel({ row: 3 }));`,
      compilerResult: `No errors.`,
      output: `{ row: 3, rowLabel: 'C' }`,
      note: `Extending under a new name keeps your version local. Nobody else's code has to deal with it.`
    }
  ]
};
