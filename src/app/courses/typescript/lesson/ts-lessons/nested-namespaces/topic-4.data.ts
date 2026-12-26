import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. What the tree looks like in JavaScript`,
  level: `intermediate`,
  paragraphs: [
    `The emitted code for one namespace is a function that fills an object. For a nested one it is a function inside that function, filling an object that hangs on the outer object. The closing line of the inner wrapper does two jobs: it reuses or creates the property on the parent, and it stores the result in a local variable, so the parent can use the child by its short name.`,
    `Comparing the two wrappers in the output tells you a lot. The outer container is declared with var, the inner with let (the dotted shorthand uses var on every level). An exported child appears as Parent.Child. A child without export is only the local let.`,
    `Everything you know about closures applies. The inner function sees the variables of the outer one because it is inside it.`
  ],
  analogy: `Russian dolls are made from the outside in when you open them and from the inside out when you close them. Each one is a complete doll, and it only holds the next because there is room in it.`,
  code: `namespace Theatre {
  const seatsPerRow = 20;

  export namespace Stalls {
    export const seats = 15 * seatsPerRow;
  }

  namespace Backstage {
    export const crew = 9;
  }

  export const people = Stalls.seats + Backstage.crew;
}

console.log(Theatre.people, Theatre.Stalls.seats);`,
  compilerResult: `No errors.`,
  emittedJs: `var Theatre;
(function (Theatre) {
    const seatsPerRow = 20;
    let Stalls;
    (function (Stalls) {
        Stalls.seats = 15 * seatsPerRow;
    })(Stalls = Theatre.Stalls || (Theatre.Stalls = {}));
    let Backstage;
    (function (Backstage) {
        Backstage.crew = 9;
    })(Backstage || (Backstage = {}));
    Theatre.people = Stalls.seats + Backstage.crew;
})(Theatre || (Theatre = {}));
console.log(Theatre.people, Theatre.Stalls.seats);`,
  output: `309 300`,
  note: `Find the line that ends with Theatre.Stalls = {} and compare it with the one for Backstage. The export keyword is the entire difference.`,
  mistakes: [
    `Expecting a nested namespace to be created lazily. All levels run as soon as the outer block runs.`,
    `Logging the root object and wondering why a private child does not show up.`
  ],
  edgeCases: [
    `Each dotted access is a property read. In a loop over millions of items you may store the leaf function in a constant, though engines usually make the difference disappear.`
  ],
  subsections: [
    {
      heading: `4.1 Order inside the parent matters`,
      level: `intermediate`,
      paragraphs: [
        `Within the parent, code runs from top to bottom. A constant that reads from a child must stand below that child. Function bodies are exempt, since they run later, when you call them.`,
        `The compiler accepts the wrong order without a word, and Node stops with a ReferenceError. The child is a let variable of the parent function, and touching a let before its line runs is forbidden.`
      ],
      analogy: `You can write "the cake is in the fridge" on a note at any time. Reading the note before anybody has baked is where the disappointment starts.`,
      wrongCode: `namespace Regatta {
  export const headline = \`\${Boats.entered} boats at the start\`;

  export namespace Boats {
    export const entered = 31;
  }
}

console.log(Regatta.headline);`,
      compilerError: `No compiler error. At runtime:
ReferenceError: Cannot access 'Boats' before initialization`,
      code: `namespace Regatta {
  export function headline(): string {
    return \`\${Boats.entered} boats at the start\`;
  }

  export namespace Boats {
    export const entered = 31;
  }
}

console.log(Regatta.headline());`,
      compilerResult: `No errors.`,
      output: `31 boats at the start`,
      note: `Turning a derived constant into a function solves the order problem and keeps the public members at the top of the block, where readers look first.`
    },
    {
      heading: `4.2 Branches that contain only types`,
      level: `advanced`,
      paragraphs: [
        `Emission is decided level by level. A child that holds just interfaces and aliases produces no code, even when the parent does. A tree made entirely of such branches disappears completely.`,
        `You can exploit that for grouping types by area. The paths document the domain, and the program carries no weight for it.`
      ],
      analogy: `Shelf labels in an empty shop show the plan for the stock. They tell everybody where things belong, and there is nothing to carry yet.`,
      wrongCode: `namespace Payroll {
  export const currency = "CHF";
  export namespace Forms {
    export interface Overtime {
      hours: number;
    }
  }
}

console.log(Payroll.Forms);`,
      compilerError: `index.ts(10,21): error TS2339: Property 'Forms' does not exist on type 'typeof Payroll'.`,
      code: `namespace Payroll {
  export const currency = "CHF";
  export namespace Forms {
    export interface Overtime {
      hours: number;
      weekend: boolean;
    }
  }
}

const claim: Payroll.Forms.Overtime = { hours: 6, weekend: true };
console.log(claim.hours * (claim.weekend ? 60 : 45), Payroll.currency);
console.log("Forms" in Payroll);`,
      compilerResult: `No errors.`,
      emittedJs: `var Payroll;
(function (Payroll) {
    Payroll.currency = "CHF";
})(Payroll || (Payroll = {}));
const claim = { hours: 6, weekend: true };
console.log(claim.hours * (claim.weekend ? 60 : 45), Payroll.currency);
console.log("Forms" in Payroll);`,
      output: `360 CHF
false`,
      note: `The last line prints false: at runtime Payroll never had a property called Forms.`
    }
  ]
};
