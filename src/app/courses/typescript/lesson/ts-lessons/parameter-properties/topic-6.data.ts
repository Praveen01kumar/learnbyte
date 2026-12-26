import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Limits, and when to write it out`,
  level: `advanced`,
  paragraphs: [
    `The shorthand covers one case, "store this argument under the same name". Everything else needs the long form. You cannot destructure a parameter property, it cannot be a rest parameter, it cannot be a #private field, and it may not appear in an overload signature, only in the implementation.`,
    `There is also a question of style. Some teams avoid the feature because the fields of a class are then spread over two places. Others use it for everything. A workable middle way: shorthand for collaborators and for tiny value classes, declared fields for classes with state.`,
    `Tooling is a newer argument. Runtimes and bundlers that only strip types cannot handle syntax that generates code. Node's built-in type stripping rejects parameter properties, and TypeScript 5.8 added the option erasableSyntaxOnly to forbid them. That option is course only, not usable in this site's code.`
  ],
  analogy: `A multi-tool is the right thing for a hiking trip. For assembling a kitchen you go and get the proper screwdriver.`,
  wrongCode: `class PuzzleBox {
  constructor(
    private readonly { pieces, title }: { pieces: number; title: string },
    private readonly ...tags: string[]
  ) {}
}`,
  compilerError: `index.ts(3,5): error TS1187: A parameter property may not be declared using a binding pattern.
index.ts(4,5): error TS1317: A parameter property cannot be declared using a rest parameter.`,
  code: `class PuzzleBox {
  readonly title: string;
  private readonly pieces: number;
  private readonly tags: readonly string[];

  constructor({ pieces, title }: { pieces: number; title: string }, ...tags: string[]) {
    this.title = title;
    this.pieces = pieces;
    this.tags = tags;
  }

  spine(): string {
    return \`\${this.title} - \${this.pieces} - \${this.tags.join("/")}\`;
  }
}

console.log(new PuzzleBox({ pieces: 500, title: "Canal" }, "city", "night").spine());`,
  compilerResult: `No errors.`,
  output: `Canal - 500 - city/night`,
  note: `When several limits bite at once, as in the wrong block, take it as a hint that the class wants declared fields.`,
  mistakes: [
    `Trying private #name in the parameter list. Declare the #field in the class body and assign it yourself.`,
    `Forcing the shorthand onto ten parameters. At that length callers can no longer tell the arguments apart.`
  ],
  edgeCases: [
    `Overload signatures take plain parameters. Put the modifier on the implementation signature only, otherwise you get TS2369.`
  ],
  subsections: [
    {
      heading: `6.1 One options object as a parameter property`,
      level: `intermediate`,
      paragraphs: [
        `Several parameters of the same type are easy to swap by mistake: new Booking("Oslo", "Rome") says nothing about direction. An object with named properties fixes the call site, and it can be a parameter property by itself. The class keeps the entire object in one private readonly field.`,
        `The price is one more step when reading, this.options.from in place of this.from. If you want defaults as well, merge them in the constructor and use a declared field.`
      ],
      analogy: `Telling a taxi driver "station, airport" may end badly. "From the station, to the airport" takes two more words and gets you on the right plane.`,
      wrongCode: `interface TransferOptions {
  readonly from: string;
  readonly to: string;
}

class Transfer {
  constructor(private readonly options: TransferOptions) {}
}

new Transfer({ from: "Station", too: "Airport" });`,
      compilerError: `index.ts(10,33): error TS2345: Argument of type '{ from: string; too: string; }' is not assignable to parameter of type 'TransferOptions'.
  Object literal may only specify known properties, and 'too' does not exist in type 'TransferOptions'.`,
      code: `interface TransferOptions {
  readonly from: string;
  readonly to: string;
  readonly bags?: number;
}

class Transfer {
  constructor(private readonly options: TransferOptions) {}

  summary(): string {
    const { from, to, bags = 0 } = this.options;
    return \`\${from} to \${to}, \${bags} bags\`;
  }
}

console.log(new Transfer({ from: "Station", to: "Airport", bags: 2 }).summary());
console.log(new Transfer({ to: "Hotel", from: "Airport" }).summary());`,
      compilerResult: `No errors.`,
      output: `Station to Airport, 2 bags
Airport to Hotel, 0 bags`,
      note: `Destructuring at the top of a method gives you short names back and is a good place for defaults.`
    },
    {
      heading: `6.2 Tiny value classes and unused fields`,
      level: `advanced`,
      paragraphs: [
        `The shorthand is at its best in a class that is hardly more than a named tuple with a method or two. Three readonly parameters, one method, done. You get instanceof, a name in stack traces and methods, for the price of a type alias.`,
        `For bigger classes let the compiler watch over leftovers. With noUnusedLocals it reports TS6138 for a private parameter property that nothing reads. This often happens after a refactoring, when a collaborator is no longer needed but still sits in the constructor.`
      ],
      analogy: `A post-it is perfect for one phone number. When you start writing on the back and gluing a second one below it, get a notebook, and throw away the numbers nobody calls.`,
      tsconfig: `{
  "compilerOptions": {
    "strict": true,
    "noUnusedLocals": true
  }
}`,
      wrongCode: `export class RainGauge {
  constructor(
    private readonly millimetres: number,
    private readonly inspector: string,
  ) {}

  isWet(): boolean {
    return this.millimetres > 1;
  }
}`,
      compilerError: `index.ts(4,22): error TS6138: Property 'inspector' is declared but its value is never read.`,
      code: `class GridCell {
  constructor(readonly column: string, readonly row: number) {}

  right(): GridCell {
    return new GridCell(String.fromCharCode(this.column.charCodeAt(0) + 1), this.row);
  }

  toString(): string {
    return \`\${this.column}\${this.row}\`;
  }
}

const start = new GridCell("B", 4);
console.log(\`\${start} -> \${start.right()} -> \${start.right().right()}\`);`,
      compilerResult: `No errors.`,
      output: `B4 -> C4 -> D4`,
      note: `Readonly public properties are never reported as unused, because code outside the file may read them.`
    }
  ]
};
