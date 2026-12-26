import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. The dotted shorthand`,
  level: `beginner`,
  paragraphs: [
    `Three levels of braces mean three levels of indentation before the first useful line. TypeScript lets you write the path in the header: namespace Library.Catalogue.Search. One pair of braces opens the innermost level and creates the outer ones on the way.`,
    `The shorthand is common in older code where each file held one leaf of the tree. The file name and the header told you exactly where you were.`,
    `It is purely a notation. The compiler builds the same tree of symbols, and the emitted JavaScript has the same nested functions as the long form.`
  ],
  analogy: `Telling a taxi driver "Lisbon, Alfama, Rua do Salvador 12" in one breath takes you to the same door as stopping in the city, asking for the quarter, and then asking for the street.`,
  wrongCode: `namespace Library.Catalogue.Search {
  export function byAuthor(name: string): string[] {
    return name === "Ferrante" ? ["The Lost Daughter"] : [];
  }
}

const hits = Library.Search.byAuthor("Ferrante");`,
  compilerError: `index.ts(7,22): error TS2339: Property 'Search' does not exist on type 'typeof Library'.`,
  code: `namespace Library.Catalogue.Search {
  export function byAuthor(name: string): string[] {
    return name === "Ferrante" ? ["The Lost Daughter"] : [];
  }
}

console.log(Library.Catalogue.Search.byAuthor("Ferrante"));
console.log(Object.keys(Library), Object.keys(Library.Catalogue));`,
  compilerResult: `No errors.`,
  emittedJs: `var Library;
(function (Library) {
    var Catalogue;
    (function (Catalogue) {
        var Search;
        (function (Search) {
            function byAuthor(name) {
                return name === "Ferrante" ? ["The Lost Daughter"] : [];
            }
            Search.byAuthor = byAuthor;
        })(Search = Catalogue.Search || (Catalogue.Search = {}));
    })(Catalogue = Library.Catalogue || (Library.Catalogue = {}));
})(Library || (Library = {}));
console.log(Library.Catalogue.Search.byAuthor("Ferrante"));
console.log(Object.keys(Library), Object.keys(Library.Catalogue));`,
  output: `[ 'The Lost Daughter' ]
[ 'Catalogue' ] [ 'Search' ]`,
  note: `The emitted code still has one function per segment. The shorthand saves indentation in your source, not work at runtime.`,
  mistakes: [
    `Reading the dots as folders. The path has no connection to where the file is stored.`,
    `Writing export namespace A.B in a module and importing B. What the module exports is A.`
  ],
  edgeCases: [
    `The dotted header is allowed for namespaces only. There is no comparable shortcut for enums or classes.`
  ],
  subsections: [
    {
      heading: `2.1 Segments of a dotted name are exported for you`,
      level: `intermediate`,
      paragraphs: [
        `In the long form you decide for each child whether it carries export. The shorthand has no place to say so, and the rule is simple: every segment after the first is exported. That makes sense, since a leaf hidden behind an unreachable middle could not be used by anyone.`,
        `If you want a private branch, use the long form for that part.`
      ],
      analogy: `When you order a door with a frame, handle and hinges as a set, everything arrives ready to be opened. Whoever wants a hidden door has to build it piece by piece.`,
      code: `namespace Bakery.Oven.Timer {
  export const minutes = 35;
}

namespace Workshop {
  export namespace Lathe {
    export const speed = 900;
  }
  namespace Storage {
    export const planks = 14;
  }
  export const summary = \`\${Storage.planks} planks, lathe at \${Lathe.speed} rpm\`;
}

console.log(Bakery.Oven.Timer.minutes);
console.log(Workshop.summary);
console.log("Storage" in Workshop);`,
      compilerResult: `No errors.`,
      output: `35
14 planks, lathe at 900 rpm
false`,
      note: `The operator in shows the difference at runtime: the private branch never becomes a property of the parent.`
    },
    {
      heading: `2.2 Several leaves under one root`,
      level: `intermediate`,
      paragraphs: [
        `You can open the same root again and again with different paths. Each header walks down the existing tree and adds what is missing. A block for Museum.Tickets and another for Museum.Tours end up under one Museum.`,
        `Inside such a block you may use the exported members of the outer levels by their bare names. Members that another block of the same root kept private remain invisible, because each block is a separate function in the output.`
      ],
      analogy: `Two cleaners with keys to the same building work on different floors. They share the lift and the notice board in the hall, but neither can open the other's locker.`,
      wrongCode: `namespace Museum {
  const discount = 0.5;
}

namespace Museum.Tickets {
  export const student = 12 * discount;
}`,
      compilerError: `index.ts(6,31): error TS2304: Cannot find name 'discount'.`,
      code: `namespace Museum {
  export const basePrice = 12;
}

namespace Museum.Tickets {
  export const student = basePrice * 0.5;
}

namespace Museum.Tours {
  export function group(people: number): number {
    return people * Tickets.student + 20;
  }
}

console.log(Museum.Tickets.student);
console.log(Museum.Tours.group(10));`,
      compilerResult: `No errors. Inside Museum.Tours the sibling is reachable as Tickets, without the Museum prefix.`,
      output: `6
80`,
      note: `The order of the blocks matters at runtime. Tickets has to be filled before a block that reads it while loading.`
    }
  ]
};
