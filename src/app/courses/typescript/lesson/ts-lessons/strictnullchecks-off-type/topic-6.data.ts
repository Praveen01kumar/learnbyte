import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. The errors that make up most of the work`,
  level: `advanced`,
  paragraphs: [
    `The first run after the switch looks frightening, with hundreds of lines in red. Sort them by code and a pattern appears. A few kinds make up nearly everything, and each kind has a standard repair.`,
    `TS2322 and TS2345 say that a possibly missing value flows into a place that does not accept it. Either the target should admit absence, or the source needs a check. The TS18047 and TS18048 pair, with TS2531 and TS2532 as the forms for expressions without a name, says that you use a value which may be missing. TS2564 concerns class fields, and TS2454 variables read too early.`,
    `Work on the declarations before the uses. A single wrong field type can be behind fifty errors in fifty files. If an interface claims that a field may be null when it never is, correct the interface and watch the number drop. The opposite happens too: making a type honest adds errors for a while, and those are the useful ones.`
  ],
  analogy: `After a storm a street has a hundred reports of lamps not working. An electrician who starts with the first house works all week. One who checks the transformer is home for lunch.`,
  wrongCode: `interface Tenant {
  name: string;
  email: string;
}

const tenant: Tenant = { name: "Bruno", email: null };

function mailLink(address: string): string {
  return \`mailto:\${address}\`;
}

const phoneBook = new Map([["Bruno", "bruno@example.com"]]);
mailLink(phoneBook.get("Bruno"));`,
  compilerError: `index.ts(6,41): error TS2322: Type 'null' is not assignable to type 'string'.
index.ts(13,10): error TS2345: Argument of type 'string | undefined' is not assignable to parameter of type 'string'.
  Type 'undefined' is not assignable to type 'string'.`,
  code: `interface Tenant {
  name: string;
  email: string | null;
}

function mailLink(tenant: Tenant): string {
  return tenant.email === null
    ? \`\${tenant.name}: send a letter\`
    : \`mailto:\${tenant.email}\`;
}

console.log(mailLink({ name: "Bruno", email: null }));
console.log(mailLink({ name: "Alma", email: "alma@example.com" }));`,
  compilerResult: `No errors.`,
  output: `Bruno: send a letter
mailto:alma@example.com`,
  note: `Count errors per code with a small script or by piping tsc into sort. Fixing the most frequent declaration first gives the fastest progress.`,
  mistakes: [
    `Adding | null to each type until the errors stop. You have then described the old uncertainty precisely and removed none of it.`,
    `Silencing lines with @ts-ignore. It hides all errors on that line, including those which appear next year.`
  ],
  edgeCases: [
    `The fixes can change behaviour. Replacing a crash with a default value may turn a loud failure into a silent one, so decide case by case.`
  ],
  subsections: [
    {
      heading: `6.1 The never[] surprise`,
      level: `intermediate`,
      paragraphs: [
        `An empty array inside an object literal has no element type. In the loose mode it becomes any[] and takes whatever you push. With the flag on it becomes never[], an array that can hold nothing, and the first push fails with a message about never. People stare at that one for a long time.`,
        `The array is not the problem. Nobody ever told the compiler what goes in. State it once, on the variable or on the property.`
      ],
      analogy: `A rack of empty jars without labels. The old rule was "anything goes in". The new one is "nothing goes in until you write the label", which sounds hostile and takes two seconds to satisfy.`,
      wrongCode: `const auction = { lot: 14, bids: [] };
auction.bids.push(250);`,
      compilerError: `index.ts(2,19): error TS2345: Argument of type 'number' is not assignable to parameter of type 'never'.`,
      code: `interface Auction {
  lot: number;
  bids: number[];
}

const auction: Auction = { lot: 14, bids: [] };
auction.bids.push(250);
auction.bids.push(310);
console.log(\`lot \${auction.lot}: highest bid \${Math.max(...auction.bids)}\`);`,
      compilerResult: `No errors.`,
      output: `lot 14: highest bid 310`,
      note: `A standalone const bids = [] behaves better, since its element type evolves with each push. Only arrays nested in a literal get stuck at never[].`
    },
    {
      heading: `6.2 Class fields filled in later`,
      level: `advanced`,
      paragraphs: [
        `Loose classes often declare fields and fill them in an init method. Under strict that raises TS2564 for each one. You can choose from three repairs. Give the field an initial value if a neutral one exists. Add | undefined if the object really lives for a while without it. Or, best where it fits, take the value as a constructor argument, so that a half-built object cannot exist.`,
        `The definite assignment mark, a ! after the field name, is the fourth option. It suits frameworks that set the field for you, and it is a poor habit elsewhere.`
      ],
      analogy: `Delivering a bicycle in a box marked "add the front wheel before riding" shifts the danger to the customer. Assembling it in the shop costs the same work once.`,
      wrongCode: `class Projector {
  film: string;
  minutes: number;

  load(film: string, minutes: number): void {
    this.film = film;
    this.minutes = minutes;
  }
}`,
      compilerError: `index.ts(2,3): error TS2564: Property 'film' has no initializer and is not definitely assigned in the constructor.
index.ts(3,3): error TS2564: Property 'minutes' has no initializer and is not definitely assigned in the constructor.`,
      code: `class Projector {
  constructor(private readonly film: string, private readonly minutes: number) {}

  static fromLabel(label: string): Projector {
    const [film = "untitled", minutes = "0"] = label.split("/");
    return new Projector(film, Number(minutes));
  }

  announce(): string {
    return \`\${this.film}, \${this.minutes} min\`;
  }
}

console.log(Projector.fromLabel("Low Tide/94").announce());
console.log(Projector.fromLabel("Trailer reel").announce());`,
      compilerResult: `No errors.`,
      output: `Low Tide, 94 min
Trailer reel, 0 min`,
      note: `When an init method is asynchronous, move it into an async static factory which awaits the data and then calls the constructor.`
    }
  ]
};
