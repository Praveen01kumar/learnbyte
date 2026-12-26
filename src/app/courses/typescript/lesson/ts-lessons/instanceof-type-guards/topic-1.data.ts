import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `1. How instanceof decides, and what TypeScript concludes`,
  level: `beginner`,
  paragraphs: [
    `The expression value instanceof Booklet looks at the prototype chain of the value. Every object created with new Booklet() has a hidden link to Booklet.prototype. JavaScript follows these links upwards and answers true as soon as it meets that prototype object. Properties are never compared.`,
    `The compiler makes a parallel move. It takes the instance type of the class on the right and filters the union on the left with it. In the true branch you get Booklet, or subclasses of it that were in the union. In the false branch those members disappear.`,
    `Two things follow from the runtime rule. A subclass instance passes the test for all its ancestors, since their prototypes sit further up the same chain. And primitives never pass, because they are not objects with a chain of their own. TypeScript even refuses a left side that can only be primitive.`
  ],
  analogy: `Asking "did this loaf come from Miller's bakery?" is answered by the stamp on the bottom of the loaf, not by tasting it. An identical loaf baked at home has no stamp.`,
  wrongCode: `class PosterJob {
  constructor(readonly widthCm: number) {}
}
class BookletJob {
  constructor(readonly pages: number) {}
}

function sheets(job: PosterJob | BookletJob): number {
  return Math.ceil(job.pages / 4);
}`,
  compilerError: `index.ts(9,24): error TS2339: Property 'pages' does not exist on type 'PosterJob | BookletJob'.
  Property 'pages' does not exist on type 'PosterJob'.`,
  code: `class PosterJob {
  constructor(readonly widthCm: number) {}
}
class BookletJob {
  constructor(readonly pages: number) {}
}

function sheets(job: PosterJob | BookletJob): number {
  if (job instanceof BookletJob) {
    return Math.ceil(job.pages / 4);
  }
  return job.widthCm > 60 ? 2 : 1;
}

const queue = [new BookletJob(18), new PosterJob(42), new PosterJob(90)];
console.log(queue.map(sheets));
console.log(Object.getPrototypeOf(queue[0]) === BookletJob.prototype);`,
  compilerResult: `No errors.`,
  output: `[ 5, 1, 2 ]
true`,
  note: `The last line is instanceof done by hand for one step. The operator repeats that comparison all the way up to null.`,
  mistakes: [
    `Writing !job instanceof BookletJob. The ! applies to job first, giving a boolean. Put parentheses round the whole test: !(job instanceof BookletJob).`,
    `Checking the most general class first in a list of ifs, so that the specific branches below never run.`
  ],
  edgeCases: [
    `The operator walks a chain that is usually two or three links long. Even in hot loops it is rarely what makes code slow.`
  ],
  subsections: [
    {
      heading: `1.1 What may stand on the right side`,
      level: `beginner`,
      paragraphs: [
        `The right side has to be a value that exists at runtime and can be a constructor: a class, or an old-style constructor function. Interfaces and type aliases have been erased by then, so TypeScript reports TS2693 and says that the name only refers to a type.`,
        `If you need instanceof for something you described with an interface, you have two choices. Turn it into a class, which only makes sense if you create the objects yourself. Or check something else, such as a tag property.`
      ],
      analogy: `You can ask whether a cup was made by a certain pottery. You cannot ask whether it was made by the sentence "a cup has a handle". A description does not make anything.`,
      wrongCode: `interface Stamp {
  country: string;
}

function isStamp(item: object): boolean {
  return item instanceof Stamp;
}`,
      compilerError: `index.ts(6,26): error TS2693: 'Stamp' only refers to a type, but is being used as a value here.`,
      code: `class PostageStamp {
  constructor(readonly country: string, readonly cents: number) {}
}

function franking(item: PostageStamp | string): string {
  return item instanceof PostageStamp ? \`\${item.country} \${item.cents}c\` : \`handwritten: \${item}\`;
}

console.log(franking(new PostageStamp("NO", 170)));
console.log(franking("PAID"));`,
      compilerResult: `No errors.`,
      output: `NO 170c
handwritten: PAID`,
      note: `An abstract class works on the right side as well. It cannot be created with new, but its subclasses carry its prototype in their chain.`
    },
    {
      heading: `1.2 Subclasses and the order of checks`,
      level: `beginner`,
      paragraphs: [
        `Because a subclass instance is also an instance of the parent, the order in which you test matters. Go from the most specific class to the most general one. TypeScript helps a little: if a check can no longer match anything, the variable in that branch becomes never, and using it is an error.`,
        `Often the better answer is not to check at all. If every class implements the same method in its own way, just call the method. Keep instanceof for decisions that do not belong in the classes.`
      ],
      analogy: `At an airport, "crew" and "pilot" are both badges. If the first gate waves through everyone with a crew badge, the special pilot gate behind it never opens.`,
      wrongCode: `class Vessel {
  constructor(readonly name: string) {}
}
class Ferry extends Vessel {
  readonly decks: number = 3;
}

function berth(vessel: Vessel): string {
  if (vessel instanceof Vessel) {
    return "any berth";
  } else if (vessel instanceof Ferry) {
    return \`ramp for \${vessel.decks} decks\`;
  }
  return "none";
}`,
      compilerError: `index.ts(11,14): error TS2358: The left-hand side of an 'instanceof' expression must be of type 'any', an object type or a type parameter.
index.ts(12,31): error TS2339: Property 'decks' does not exist on type 'never'.`,
      code: `class Vessel {
  constructor(readonly name: string) {}
}
class Ferry extends Vessel {
  readonly decks: number = 3;
}

function berth(vessel: Vessel): string {
  if (vessel instanceof Ferry) {
    return \`\${vessel.name}: ramp for \${vessel.decks} decks\`;
  }
  return \`\${vessel.name}: any berth\`;
}

console.log(berth(new Ferry("Astrid")));
console.log(berth(new Vessel("Minnow")));`,
      compilerResult: `No errors.`,
      output: `Astrid: ramp for 3 decks
Minnow: any berth`,
      note: `In the wrong version the compiler already knows the second test is hopeless, because nothing is left after the first one.`
    }
  ]
};
