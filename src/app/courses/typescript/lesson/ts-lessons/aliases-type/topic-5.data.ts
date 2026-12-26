import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. How aliases appear in errors and hovers`,
  level: `advanced`,
  paragraphs: [
    `You define a good name and then the error message shows something else. Whether the name is displayed depends on whether the type remembers it. When an alias declaration creates a new union, object, tuple or function type, the compiler attaches the alias name to this type and uses it in messages.`,
    `Primitives cannot remember anything, as there is one string type for the entire program. type CustomerNumber = string is always displayed as string. An alias that points to another alias does not create a type either. The message then shows the first name, the one under which the type was made.`,
    `With that in mind you can write aliases that explain themselves in messages. Give the union a name where it is created, and do not wrap it in a second name without need.`
  ],
  analogy: `A painter signs a new canvas. If you hang it in your home and call it "the blue one", the signature on it does not change. And nobody signs a bucket of water.`,
  wrongCode: `type CustomerNumber = string;
type Season = "spring" | "summer" | "autumn" | "winter";
type TravelPeriod = Season;

const customer: CustomerNumber = 4711;
const start: Season = "march";
const end: TravelPeriod = "may";`,
  compilerError: `index.ts(5,7): error TS2322: Type 'number' is not assignable to type 'string'.
index.ts(6,7): error TS2322: Type '"march"' is not assignable to type 'Season'.
index.ts(7,7): error TS2322: Type '"may"' is not assignable to type 'Season'.`,
  code: `type Season = "spring" | "summer" | "autumn" | "winter";

const surcharge: Record<Season, number> = { spring: 0, summer: 40, autumn: 0, winter: 15 };

function price(base: number, season: Season): string {
  return \`\${season}: \${base + surcharge[season]}\`;
}

const seasons: Season[] = ["spring", "summer"];
console.log(seasons.map((season) => price(200, season)).join(", "));`,
  compilerResult: `No errors.`,
  output: `spring: 200, summer: 240`,
  note: `Read the three messages of the wrong version again. The first says string, the second Season, and the third says Season as well, although the variable was declared as TravelPeriod.`,
  mistakes: [
    `Concluding from a message without your alias name that the alias was ignored. The check was right, only the label is missing.`,
    `Adding aliases for the sole purpose of prettier errors on primitives. They will not show up.`
  ],
  edgeCases: [
    `The names in messages are a display feature without guarantee. They can change with compiler versions, so do not test against the full text.`
  ],
  subsections: [
    {
      heading: `5.1 Reading long expanded types`,
      level: `intermediate`,
      paragraphs: [
        `For computed types, the message sometimes shows the computation, sometimes the result. An intersection appears as its alias, or as A & B, and you have to add up the members in your head. A mapped type over the intersection forces the compiler to write out one flat object.`,
        `Many code bases have such a helper, called Prettify, Simplify or Flatten. It does not change what is assignable. It exists for the people who hover.`
      ],
      analogy: `The bill says "menu 3 plus supplement B". The waiter can also write down soup, trout, coffee. The sum is the same and you see what you eat.`,
      wrongCode: `type Flatten<Shape> = { [Key in keyof Shape]: Shape[Key] } & {};

type Contact = { mail: string } & { phone: string };
type FlatContact = Flatten<Contact>;

const first: Contact = { mail: "a@b.example" };
const second: FlatContact = { mail: "a@b.example" };`,
      compilerError: `index.ts(6,7): error TS2322: Type '{ mail: string; }' is not assignable to type 'Contact'.
  Property 'phone' is missing in type '{ mail: string; }' but required in type '{ phone: string; }'.
index.ts(7,7): error TS2741: Property 'phone' is missing in type '{ mail: string; }' but required in type '{ mail: string; phone: string; }'.`,
      code: `type Flatten<Shape> = { [Key in keyof Shape]: Shape[Key] } & {};

type Base = { sku: string };
type Stocked = Base & { shelf: string } & { count: number };
type StockRow = Flatten<Stocked>;

const row: StockRow = { sku: "HX-1", shelf: "C4", count: 12 };
const same: Stocked = row;
console.log(Object.entries(same).map(([key, value]) => \`\${key}=\${value}\`).join(" "));`,
      compilerResult: `No errors.`,
      output: `sku=HX-1 shelf=C4 count=12`,
      note: `Compare the two messages. The first names Contact and then a part of it, the second prints the complete flat object. The rule being enforced is the same.`
    },
    {
      heading: `5.2 Interfaces or aliases for readable messages`,
      level: `advanced`,
      paragraphs: [
        `For object shapes both are possible, and names in messages are one argument in the decision. An interface always has its own name. An alias of an object literal type normally shows its name as well, but results of computations, such as Flatten above, may appear in full.`,
        `If a computed object type is used in many public signatures, declare an interface that extends the computed type. It has a fixed name from then on, provided the members are statically known.`
      ],
      analogy: `A person with a passport is addressed by the name in it. A person known only by a description is "the tall one with the hat and the two dogs" in every report.`,
      wrongCode: `type Draft = { title: string; body: string; editor: string };
type Fields = "title" | "body";
type Summary = { [Key in Fields]: Draft[Key] } & {};
interface NamedSummary extends Summary {}

const loose: Summary = "Tides";
const named: NamedSummary = "Tides";`,
      compilerError: `index.ts(6,7): error TS2322: Type 'string' is not assignable to type '{ title: string; body: string; }'.
index.ts(7,7): error TS2322: Type 'string' is not assignable to type 'NamedSummary'.`,
      code: `type Article = { title: string; body: string; editor: string };
interface ArticleSummary extends Pick<Article, "title" | "editor"> {
  readonly words: number;
}

function summarise(article: Article): ArticleSummary {
  const words = article.body.split(/\\s+/).length;
  return { title: article.title, editor: article.editor, words };
}

const summary = summarise({ title: "Tides", body: "Water comes and goes", editor: "Una" });
console.log(summary.title, summary.words, summary.editor);`,
      compilerResult: `No errors.`,
      output: `Tides 4 Una`,
      note: `The first message spells out the members, the second says NamedSummary. An interface can extend an alias as long as the alias is an object type or an intersection of such types. A union cannot be extended and gives TS2312.`
    }
  ]
};
