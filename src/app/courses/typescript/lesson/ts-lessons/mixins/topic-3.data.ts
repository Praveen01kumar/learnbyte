import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Constrained mixins`,
  level: `intermediate`,
  paragraphs: [
    `A mixin that knows nothing about its base can only add independent things. More useful ones build on what is there: a mixin that prints labels needs a title to print. You express this through the constraint. Constructor<{ title: string }> says "any class whose instances have a title".`,
    `The check happens where you apply the mixin. Pass a class without a title, and the error appears on that line, not deep inside the mixin. As always the comparison is structural, so the base does not have to implement a named interface.`,
    `Ask for as little as possible. Requiring the concrete class Product works for Product and its subclasses, and defeats the purpose. Requiring { title: string } works for everything with a title, including classes from a library you cannot edit.`
  ],
  analogy: `An engraver takes any object with a flat metal surface. Trophies, watches, dog tags, all welcome. A woollen scarf is turned away at the counter, before the machine starts.`,
  wrongCode: `type Constructor<T = object> = new (...args: any[]) => T;

function Labelled<Base extends Constructor<{ title: string }>>(BaseClass: Base) {
  return class extends BaseClass {
    label(): string {
      return \`[ \${this.title} ]\`;
    }
  };
}

class PalletSlot {
  constructor(readonly aisle: number) {}
}
const LabelledSlot = Labelled(PalletSlot);`,
  compilerError: `index.ts(14,31): error TS2345: Argument of type 'typeof PalletSlot' is not assignable to parameter of type 'Constructor<{ title: string; }>'.
  Types of construct signatures are incompatible.
    Type 'new (aisle: number) => PalletSlot' is not assignable to type 'new (...args: any[]) => { title: string; }'.
      Property 'title' is missing in type 'PalletSlot' but required in type '{ title: string; }'.`,
  code: `type Constructor<T = object> = new (...args: any[]) => T;

function Labelled<Base extends Constructor<{ title: string }>>(BaseClass: Base) {
  return class extends BaseClass {
    label(width = 0): string {
      return \`[ \${this.title.padEnd(width)} ]\`;
    }
  };
}

class Cheese {
  constructor(readonly title: string, readonly months: number) {}
}
class Workshop {
  title = "Basket weaving";
  seats = 12;
}

const LabelledCheese = Labelled(Cheese);
const LabelledWorkshop = Labelled(Workshop);

console.log(new LabelledCheese("Gouda", 18).label(8));
console.log(new LabelledWorkshop().label());`,
  compilerResult: `No errors.`,
  output: `[ Gouda    ]
[ Basket weaving ]`,
  note: `Read the constraint as the list of ingredients the mixin needs. If the list gets long, the mixin is tied to one class and should be a normal subclass.`,
  mistakes: [
    `Testing for a member with "title" in this inside the mixin. Put it in the constraint and let the compiler do the test.`,
    `Requiring a private or protected member through a constraint. An object type can only describe public ones.`
  ],
  edgeCases: [
    `Methods in the constraint are available through super as well, which is how a mixin refines existing behaviour.`
  ],
  subsections: [
    {
      heading: `3.1 Refining a method of the base`,
      level: `intermediate`,
      paragraphs: [
        `If the constraint includes a method, the mixin may override it and call the original through super. Each layer adds its part and passes on the rest. The signatures have to stay compatible, or the class returned by the mixin will not fit where the base was expected.`,
        `This is the use where mixins shine compared to copying methods around, since super finds the next class in the chain, whatever it happens to be.`
      ],
      analogy: `Each person in a relay reads the message, adds a line and passes it on. None of them needs to know who stood at the start.`,
      code: `type Constructor<T = object> = new (...args: any[]) => T;
interface PageSource {
  html(): string;
}

function WithFooter<Base extends Constructor<PageSource>>(BaseClass: Base) {
  return class extends BaseClass {
    html(): string {
      return \`\${super.html()}<footer>Open daily</footer>\`;
    }
  };
}

class MenuPage {
  constructor(private readonly dishes: string[]) {}
  html(): string {
    return \`<ul>\${this.dishes.map((dish) => \`<li>\${dish}</li>\`).join("")}</ul>\`;
  }
}

const PublicMenu = WithFooter(MenuPage);
console.log(new PublicMenu(["Soup", "Trout"]).html());`,
      compilerResult: `No errors.`,
      output: `<ul><li>Soup</li><li>Trout</li></ul><footer>Open daily</footer>`,
      note: `Use a method, not an arrow function in a field, for anything a mixin should refine. A field lives on the instance and cannot be reached through super.`
    },
    {
      heading: `3.2 Mixins that need another mixin`,
      level: `advanced`,
      paragraphs: [
        `Sometimes one capability requires another: undo needs a change history. State the need as a constraint with the members of the first mixin, and the order of application is enforced by the compiler. Applying them the wrong way round fails at the spot where you compose.`,
        `Describe the requirement with an interface and not with the other mixin's return type. Then a class that brings its own history without your mixin is welcome too.`
      ],
      analogy: `The roofer will not start until there are walls. He does not ask who built them.`,
      wrongCode: `type Constructor<T = object> = new (...args: any[]) => T;
interface HasHistory {
  history: string[];
}

function WithHistory<Base extends Constructor>(BaseClass: Base) {
  return class extends BaseClass {
    history: string[] = [];
  };
}
function Undoable<Base extends Constructor<HasHistory>>(BaseClass: Base) {
  return class extends BaseClass {
    undo(): string | undefined {
      return this.history.pop();
    }
  };
}

class Sketch {}
class UndoableSketch extends WithHistory(Undoable(Sketch)) {}`,
      compilerError: `index.ts(20,51): error TS2345: Argument of type 'typeof Sketch' is not assignable to parameter of type 'Constructor<HasHistory>'.
  Property 'history' is missing in type 'Sketch' but required in type 'HasHistory'.`,
      code: `type Constructor<T = object> = new (...args: any[]) => T;
interface HasMoves {
  readonly moves: string[];
}

function WithMoves<Base extends Constructor>(BaseClass: Base) {
  return class extends BaseClass {
    readonly moves: string[] = [];
  };
}
function Reversible<Base extends Constructor<HasMoves>>(BaseClass: Base) {
  return class extends BaseClass {
    takeBack(): string {
      const last = this.moves.pop();
      return last === undefined ? "nothing to take back" : \`took back \${last}\`;
    }
  };
}

class BoardGame {
  constructor(readonly name: string) {}
}
class ReversibleGame extends Reversible(WithMoves(BoardGame)) {}

const game = new ReversibleGame("Checkers");
game.moves.push("c3-d4");
console.log(game.takeBack());
console.log(game.takeBack());`,
      compilerResult: `No errors.`,
      output: `took back c3-d4
nothing to take back`,
      note: `Read nested calls from the inside out. WithMoves runs first and supplies what Reversible asks for.`
    }
  ]
};
