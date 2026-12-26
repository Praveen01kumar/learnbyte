import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Community tool library`,
  description: [
    `A neighbourhood lends out drills and ladders, and the desk needs to know what is where. The program below uses most of what you met above: fields that may be empty, methods that guard the rules, a getter for a derived value, a static counter that numbers the tools, implements for the report, and instanceof to tell two kinds of result apart. Tools are entities, so they are looked up by number.`,
    `Refusal is a class instead of a thrown error, so the caller has to look at the result. Remove the instanceof test in the loop and watch the compiler object to reading borrower. After that, add a power tool that may only be lent for three days.`
  ],
  code: `interface Reportable {
  summary(): string;
}

class Tool {
  static #nextNumber = 1;
  readonly number: number;
  borrower?: string;

  constructor(readonly name: string, readonly maxDays = 14) {
    this.number = Tool.#nextNumber;
    Tool.#nextNumber += 1;
  }

  get available(): boolean {
    return this.borrower === undefined;
  }
}

class Loan {
  constructor(readonly tool: Tool, readonly borrower: string, readonly days: number) {}
}

class Refusal {
  constructor(readonly reason: string) {}
}

class ToolLibrary implements Reportable {
  private tools: Tool[] = [];
  private loans = 0;

  add(...tools: Tool[]): this {
    this.tools.push(...tools);
    return this;
  }

  lend(toolNumber: number, borrower: string, days: number): Loan | Refusal {
    const tool = this.tools.find((item) => item.number === toolNumber);
    if (tool === undefined) {
      return new Refusal(\`no tool with number \${toolNumber}\`);
    }
    if (!tool.available) {
      return new Refusal(\`\${tool.name} is with \${tool.borrower}\`);
    }
    if (days > tool.maxDays) {
      return new Refusal(\`\${tool.name} goes out for \${tool.maxDays} days at most\`);
    }
    tool.borrower = borrower;
    this.loans += 1;
    return new Loan(tool, borrower, days);
  }

  summary(): string {
    const free = this.tools.filter((tool) => tool.available).length;
    return \`\${this.loans} loans, \${free} of \${this.tools.length} tools free\`;
  }
}

const library = new ToolLibrary().add(new Tool("Ladder"), new Tool("Tile cutter", 5));

const results = [
  library.lend(1, "Wanda", 7),
  library.lend(1, "Piet", 2),
  library.lend(2, "Piet", 10),
  library.lend(9, "Piet", 1),
];

for (const result of results) {
  if (result instanceof Loan) {
    console.log(\`\${result.borrower} takes \${result.tool.name} for \${result.days} days\`);
  } else {
    console.log(\`refused: \${result.reason}\`);
  }
}
console.log(library.summary());`,
  compilerResult: `No errors.`,
  output: `Wanda takes Ladder for 7 days
refused: Ladder is with Wanda
refused: Tile cutter goes out for 5 days at most
refused: no tool with number 9
1 loans, 1 of 2 tools free`
};
