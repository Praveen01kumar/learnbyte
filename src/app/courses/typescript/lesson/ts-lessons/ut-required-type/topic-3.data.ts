import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Resolved settings: optional outside, required inside`,
  level: `intermediate`,
  paragraphs: [
    `Library functions and services take options. Callers want to write as little as possible, the implementation wants to know everything. Declare one interface with the optional markers the caller sees, and use Required of it for the version your code works with.`,
    `The conversion happens in one function, often called resolve or normalize. It merges defaults with the input and has Required<Options> as its return type. That return type does real work. Add a new option to the interface and forget its default, and the function stops compiling.`,
    `Everything past this function takes the resolved type. If you find a ?? in there, either the wrong type is being passed around or the default lives in two places.`
  ],
  analogy: `Guests tell a restaurant "a table for four, maybe outside". The reservation book has a column for each detail, and somebody fills in all of them before the evening starts. The waiter never has to guess.`,
  wrongCode: `interface BackupOptions {
  folder: string;
  keep?: number;
  compress?: boolean;
  label?: string;
}

function resolveBackup(options: BackupOptions): Required<BackupOptions> {
  return { keep: 7, compress: true, ...options };
}`,
  compilerError: `index.ts(9,3): error TS2322: Type '{ folder: string; keep: number; compress: boolean; label?: string | undefined; }' is not assignable to type 'Required<BackupOptions>'.
  Types of property 'label' are incompatible.
    Type 'string | undefined' is not assignable to type 'string'.
      Type 'undefined' is not assignable to type 'string'.`,
  code: `interface BackupOptions {
  folder: string;
  keep?: number;
  compress?: boolean;
  label?: string;
}

function resolveBackup(options: BackupOptions): Required<BackupOptions> {
  return {
    folder: options.folder,
    keep: options.keep ?? 7,
    compress: options.compress ?? true,
    label: options.label ?? options.folder.split("/").at(-1) ?? "backup",
  };
}

function plan(settings: Required<BackupOptions>): string {
  const extension = settings.compress ? "zip" : "tar";
  return \`\${settings.label}.\${extension}, last \${settings.keep} kept\`;
}

console.log(plan(resolveBackup({ folder: "/srv/photos" })));
console.log(plan(resolveBackup({ folder: "/srv/mail", keep: 30, compress: false })));`,
  compilerResult: `No errors.`,
  output: `photos.zip, last 7 kept
mail.tar, last 30 kept`,
  note: `Look at label. Its default depends on another option, which a constant defaults object cannot express. A resolve function handles both kinds.`,
  mistakes: [
    `Exporting only the resolved type. Callers then have to supply every option, and the defaults are pointless.`,
    `Repeating a default at the point of use. When it changes, one of the copies will be missed.`
  ],
  edgeCases: [
    `A spread of defaults and options also type-checks as Required, but an option passed explicitly as undefined overwrites the default. The ?? form does not have that hole.`
  ],
  subsections: [
    {
      heading: `3.1 A class that stores its options resolved`,
      level: `intermediate`,
      paragraphs: [
        `Classes make the difference easy to see. The constructor accepts the loose type, the private field has the strict one. Every method reads the field and never deals with undefined.`,
        `Storing the loose object is the more common habit, and it leads to a fallback in each method. The first time you change a default you find out how many there were.`
      ],
      analogy: `A new employee hands in a form with some blanks. Human resources fills them in during the first hour. From then on the payroll system works with a complete file and never phones the employee.`,
      wrongCode: `interface PollerOptions {
  everySeconds?: number;
  maxErrors?: number;
}

class Poller {
  constructor(private readonly options: PollerOptions) {}

  budgetSeconds(): number {
    return this.options.everySeconds * this.options.maxErrors;
  }
}`,
      compilerError: `index.ts(10,12): error TS2532: Object is possibly 'undefined'.
index.ts(10,40): error TS2532: Object is possibly 'undefined'.`,
      code: `interface PollerOptions {
  everySeconds?: number;
  maxErrors?: number;
}

class Poller {
  private readonly options: Required<PollerOptions>;

  constructor({ everySeconds = 30, maxErrors = 5 }: PollerOptions = {}) {
    this.options = { everySeconds, maxErrors };
  }

  budgetSeconds(): number {
    return this.options.everySeconds * this.options.maxErrors;
  }
}

console.log(new Poller().budgetSeconds());
console.log(new Poller({ everySeconds: 10 }).budgetSeconds());`,
      compilerResult: `No errors.`,
      output: `150
50`,
      note: `Destructuring defaults react to undefined as well as to a missing property, so new Poller({ maxErrors: undefined }) still gets 5.`
    },
    {
      heading: `3.2 Options without a sensible default`,
      level: `intermediate`,
      paragraphs: [
        `Not every optional property should be resolved. If a proxy address was not given, there is no proxy, and inventing an empty string only hides the fact. Blindly returning Required pushes people into fake values that later code must recognise again.`,
        `Split the type instead. Resolve what has a default and leave the rest optional. Omit takes the special key out before Required is applied, and an intersection with Pick puts it back untouched.`
      ],
      analogy: `When you order a coat, the shop can assume a standard hanger. It cannot assume a monogram. No initials given means no initials, not three spaces in gold thread.`,
      wrongCode: `interface FetcherOptions {
  timeoutMs?: number;
  proxy?: string;
}

type Resolved = Required<Omit<FetcherOptions, "proxy">> & Pick<FetcherOptions, "proxy">;

function route(settings: Resolved): string {
  return "via " + settings.proxy.toLowerCase();
}`,
      compilerError: `index.ts(9,19): error TS18048: 'settings.proxy' is possibly 'undefined'.`,
      code: `interface FetcherOptions {
  timeoutMs?: number;
  proxy?: string;
}

type Resolved = Required<Omit<FetcherOptions, "proxy">> & Pick<FetcherOptions, "proxy">;

function resolveFetcher(options: FetcherOptions): Resolved {
  return { ...options, timeoutMs: options.timeoutMs ?? 5000 };
}

function route(settings: Resolved): string {
  const path = settings.proxy === undefined ? "direct" : \`via \${settings.proxy.toLowerCase()}\`;
  return \`\${path}, \${settings.timeoutMs} ms\`;
}

console.log(route(resolveFetcher({})));
console.log(route(resolveFetcher({ proxy: "Gate-2", timeoutMs: 800 })));`,
      compilerResult: `No errors.`,
      output: `direct, 5000 ms
via gate-2, 800 ms`,
      note: `The compiler still insists on a check for proxy, which is right. It is the one setting that may truly be absent.`
    }
  ]
};
