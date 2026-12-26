import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. abstract and override: talking to the parent class`,
  level: `intermediate`,
  paragraphs: [
    `These two words are a conversation between a parent and a child. abstract on a property says: I need this, and I do not have a value, so every concrete subclass must provide one. override in the child answers: I know the parent has this member, and I am replacing it on purpose.`,
    `abstract is only allowed inside an abstract class. A concrete subclass that forgets the property is rejected. override (TypeScript 4.3) is verified in the other direction. If the parent has no such member, you get TS4113, or TS4117 with a suggestion when the name is close to an existing one. That catches typos and members the parent has since renamed.`,
    `Neither word reaches the output. An abstract property leaves no field behind, and override simply disappears.`
  ],
  analogy: `A franchise contract has a blank line that says "opening hours, to be filled in by the shop". Each shop must fill it. And when a shop crosses out a standard clause, it initials the change so that head office knows it was intended.`,
  wrongCode: `abstract class FerryLine {
  abstract readonly harbour: string;
  protected bufferMinutes = 10;
}

class IslandFerry extends FerryLine {
  readonly harbour = "Skarvik";
  protected override bufferMinuts = 20;
}`,
  compilerError: `index.ts(8,22): error TS4117: This member cannot have an 'override' modifier because it is not declared in the base class 'FerryLine'. Did you mean 'bufferMinutes'?`,
  code: `abstract class FerryLine {
  abstract readonly harbour: string;
  protected bufferMinutes = 10;

  notice(departure: number): string {
    return \`\${this.harbour}: be there by minute \${departure - this.bufferMinutes}\`;
  }
}

class IslandFerry extends FerryLine {
  override readonly harbour = "Skarvik";
  protected override bufferMinutes = 20;
}

class RiverFerry extends FerryLine {
  override readonly harbour = "Mill Quay";
}

console.log(new IslandFerry().notice(55));
console.log(new RiverFerry().notice(55));`,
  compilerResult: `No errors.`,
  output: `Skarvik: be there by minute 35
Mill Quay: be there by minute 45`,
  note: `The misspelled bufferMinuts would have compiled without override. The child would then own a useless extra field, and the buffer would stay at ten.`,
  mistakes: [
    `Reading an abstract property in the parent constructor. The child's field initialiser has not run yet, so the value is still undefined.`,
    `Weakening access in the child. A protected member may become public in a subclass, a public one may not become protected or private.`
  ],
  edgeCases: [
    `A child can narrow the type of a property, for example from string to "Skarvik". It cannot widen it.`
  ],
  subsections: [
    {
      heading: `4.1 A more precise type in the child`,
      level: `intermediate`,
      paragraphs: [
        `A subclass may replace a property with a narrower type. The parent says string, the child says "north" | "south", and code that works with the parent is still satisfied, because each of the two is a string.`,
        `Going the other way is refused with TS2416. If the child allowed more than the parent, a function that only knows the parent would receive values it was never told about. The checker applies this rule whether or not you write override. The word itself only confirms that the parent has the member. For the option that makes it mandatory, see Method Overriding.`
      ],
      analogy: `A hotel chain promises "breakfast included". One house may promise "warm breakfast included". None of them may change it to "breakfast or a voucher for the cinema".`,
      wrongCode: `class TrailSign {
  readonly colour: string = "grey";
}

class DetourSign extends TrailSign {
  override readonly colour: string | null = null;
}`,
      compilerError: `index.ts(6,21): error TS2416: Property 'colour' in type 'DetourSign' is not assignable to the same property in base type 'TrailSign'.
  Type 'string | null' is not assignable to type 'string'.
    Type 'null' is not assignable to type 'string'.`,
      code: `class TrailSign {
  readonly colour: string = "grey";
}

class PeakSign extends TrailSign {
  override readonly colour: "red" | "black";

  constructor(metres: number) {
    super();
    this.colour = metres > 2500 ? "black" : "red";
  }
}

const paint = (sign: TrailSign): string => sign.colour.toUpperCase();
const legend: Record<PeakSign["colour"], string> = { red: "hard", black: "experts only" };

const summit = new PeakSign(2810);
console.log(paint(new TrailSign()), paint(summit));
console.log(legend[summit.colour]);`,
      compilerResult: `No errors.`,
      output: `GREY BLACK
experts only`,
      note: `Annotate the parent's field with string when children should replace it. A bare readonly colour = "grey" has the literal type "grey", and no other colour fits.`
    },
    {
      heading: `4.2 Child fields are assigned after the parent constructor`,
      level: `advanced`,
      paragraphs: [
        `Overriding a property is not the same as overriding a method. A method in the child is found right away, even from the parent constructor. A field gets its value only when the child's initialisers run, and that is after super has returned.`,
        `So a parent constructor that reads this.symbol sees the parent's value, or undefined when the property is abstract. TypeScript reports TS2715 for the direct abstract case, but it does not notice when the read is hidden inside a method. Compute such values lazily, in a method or a getter.`
      ],
      analogy: `A new tenant changes the name on the doorbell. The postman who came an hour before the move still read the old name, and nothing was wrong with the sticker.`,
      wrongCode: `class CurrencyLabel {
  symbol = "$";
  readonly example: string;

  constructor() {
    this.example = this.symbol + "10";
  }
}

class EuroLabel extends CurrencyLabel {
  override symbol = "€";
}

console.log(new EuroLabel().example, new EuroLabel().symbol);`,
      compilerError: `No compiler error. At runtime:
$10 €`,
      code: `class CurrencyLabel {
  symbol = "$";

  get example(): string {
    return this.symbol + "10";
  }
}

class EuroLabel extends CurrencyLabel {
  override symbol = "€";
}

const label = new EuroLabel();
console.log(label.example, label.symbol);`,
      compilerResult: `No errors.`,
      output: `€10 €`,
      note: `Passing the value up through super(...) works as well, and it keeps the field readonly.`
    }
  ]
};
