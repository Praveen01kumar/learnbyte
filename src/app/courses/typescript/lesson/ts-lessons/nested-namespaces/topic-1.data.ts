import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. Putting a namespace inside a namespace`,
  level: `beginner`,
  paragraphs: [
    `A nested namespace is declared like any other, only inside the braces of its parent. It is a member of the parent in the same sense as a function or a constant. To reach something in it, you write the path from the outside in, with a dot at each step.`,
    `The purpose is grouping within a group. When a container holds twenty functions and eight of them are about invoices, a child named Invoices gives readers a place to look and lets the function names drop a word: Invoices.create in place of createInvoice.`,
    `For the checker, each level is a symbol with its own export table. Resolving a path means looking up the first name in scope, then the second in the table of the first, and so on. The error message always names the level at which the search stopped.`
  ],
  analogy: `A post address reads country, city, street, door. You can only ask for a street once you know which city you are in, and a letter that fails tells you which line nobody recognised.`,
  wrongCode: `namespace Hospital {
  export namespace Pharmacy {
    export function dose(kg: number): number {
      return kg * 15;
    }
  }
}

console.log(Hospital.dose(20));`,
  compilerError: `index.ts(9,22): error TS2339: Property 'dose' does not exist on type 'typeof Hospital'.`,
  code: `namespace Hospital {
  export const name = "St. Birgitta";

  export namespace Pharmacy {
    export function dose(kg: number): string {
      return \`\${kg * 15} mg\`;
    }
  }

  export namespace Reception {
    export function greet(patient: string): string {
      return \`Welcome to \${name}, \${patient}\`;
    }
  }
}

console.log(Hospital.Pharmacy.dose(20));
console.log(Hospital.Reception.greet("Mr. Osei"));`,
  compilerResult: `No errors.`,
  output: `300 mg
Welcome to St. Birgitta, Mr. Osei`,
  note: `Read the path out loud. If it sounds like a sensible phrase, the levels are well chosen. If you stumble, a level is probably missing its reason to exist.`,
  mistakes: [
    `Creating a child namespace for a single function. You pay a path segment on every call and gain nothing.`,
    `Repeating the parent in the child, as in Hospital.HospitalPharmacy. The path already supplies that word.`
  ],
  edgeCases: [
    `There is no limit on depth. The checker copes with ten levels just fine, your colleagues do not.`
  ],
  subsections: [
    {
      heading: `1.1 Every level needs its own export`,
      level: `beginner`,
      paragraphs: [
        `The keyword export on a function makes it visible in its own namespace. It says nothing about the namespace around it. If the child is not exported, the whole branch is private to the parent, however many exports it has inside.`,
        `Forgetting this on a middle level gives an error that puzzles people, because the function they are calling clearly carries export.`
      ],
      analogy: `A shop on the third floor can have its door wide open. If the entrance of the building is locked, no customer gets as far as the stairs.`,
      wrongCode: `namespace Airport {
  namespace Security {
    export function lanesOpen(): number {
      return 6;
    }
  }
}

console.log(Airport.Security.lanesOpen());`,
      compilerError: `index.ts(9,21): error TS2339: Property 'Security' does not exist on type 'typeof Airport'.`,
      code: `namespace Airport {
  namespace Security {
    export function lanesOpen(passengers: number): number {
      return Math.ceil(passengers / 150);
    }
  }

  export function status(passengers: number): string {
    return \`\${Security.lanesOpen(passengers)} lanes open\`;
  }
}

console.log(Airport.status(700));
console.log(Object.keys(Airport));`,
      compilerResult: `No errors.`,
      output: `5 lanes open
[ 'status' ]`,
      note: `A child without export is a useful tool, not only a mistake. It groups helpers that the parent uses and the outside world should not know about.`
    },
    {
      heading: `1.2 The inner block sees out, the outer does not see in`,
      level: `beginner`,
      paragraphs: [
        `Code in a child may use everything its parents declare, exported or not, by the bare name. In the other direction the rules are strict: the parent sees only what the child exports, and it has to write the child's name in front.`,
        `It is the scope rule of nested functions, and for a good reason, since nested functions are what the compiler produces.`
      ],
      analogy: `From a glass office you can watch the entire open floor. People on the floor see the office, but the papers in its drawers stay out of sight unless someone hands them over.`,
      wrongCode: `namespace Printer {
  export namespace Ink {
    const cartridges = 4;
  }

  export function check(): boolean {
    return Ink.cartridges > 0;
  }
}`,
      compilerError: `index.ts(7,16): error TS2339: Property 'cartridges' does not exist on type 'typeof Ink'.`,
      code: `namespace Printer {
  const model = "LX-9";

  export namespace Ink {
    const cartridges = 4;
    export function label(): string {
      return \`\${model} with \${cartridges} cartridges\`;
    }
  }

  export function check(): string {
    return "ok: " + Ink.label();
  }
}

console.log(Printer.check());`,
      compilerResult: `No errors. Ink reads the private constant model from its parent without any prefix.`,
      output: `ok: LX-9 with 4 cartridges`,
      note: `If a parent needs a private detail of its child, export a function that answers the question. Do not export the detail.`
    }
  ]
};
