import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. Lists with extra information`,
  level: `intermediate`,
  paragraphs: [
    `A list from a server is rarely just an array. It comes with a page number, a total or a pointer to the next part. If the shape is called Page<Row> everywhere, one table component and one "load more" function serve the entire application.`,
    `Decide on the content of the frame with its users in mind. Those who show page numbers need a total. Those who scroll endlessly need to know whether there is more. Leave out what the server does not really deliver, because a field that is sometimes wrong is worse than none.`,
    `Mark the rows as readonly. A page is an answer from outside and not a working list. If somebody sorts it in place, the order no longer matches the total and the page number.`
  ],
  analogy: `In a telephone book it says at the bottom "page 214 of 960". This line is the same whether the page lists plumbers or people called Peters.`,
  wrongCode: `interface Page<Row> {
  rows: readonly Row[];
  page: number;
  totalRows: number;
}

const arrivals: Page<{ guest: string }> = {
  rows: [{ guest: "Haddad" }, { guest: "Aalto" }],
  page: 1,
  totalRows: 2,
};
arrivals.rows.sort((a, b) => a.guest.localeCompare(b.guest));`,
  compilerError: `index.ts(12,15): error TS2339: Property 'sort' does not exist on type 'readonly { guest: string; }[]'.
index.ts(12,21): error TS7006: Parameter 'a' implicitly has an 'any' type.
index.ts(12,24): error TS7006: Parameter 'b' implicitly has an 'any' type.`,
  code: `interface Page<Row> {
  rows: readonly Row[];
  page: number;
  totalRows: number;
}

function paginate<Row>(all: readonly Row[], page: number, size: number): Page<Row> {
  return { rows: all.slice((page - 1) * size, page * size), page, totalRows: all.length };
}

const guests = ["Haddad", "Aalto", "Moreau", "Osei", "Lund"].map((guest) => ({ guest }));
const second = paginate(guests, 2, 2);

console.log(second.rows.map((row) => row.guest).join(", "));
console.log(\`page \${second.page}, \${second.totalRows} guests in total\`);`,
  compilerResult: `No errors.`,
  output: `Moreau, Osei
page 2, 5 guests in total`,
  note: `paginate is where the argument is inferred. Callers write neither Page nor the type of the rows.`,
  mistakes: [
    `Making the parameter the array type, as in Page<Guest[]>. All functions then have to look inside the array to find the row type.`,
    `Building a separate GuestPage, InvoicePage and PitchPage interface. If two of them drift apart, no component fits both.`
  ],
  edgeCases: [
    `An empty page is a page. rows: [] with a total of 0 needs no special type.`
  ],
  subsections: [
    {
      heading: `2.1 Converting the rows, keeping the frame`,
      level: `intermediate`,
      paragraphs: [
        `Data from a server seldom has the shape the screen needs. Dates arrive as text, names in two parts. The rows are to be converted, the paging information must survive. A small function does this for all pages.`,
        `It has two parameters for the rows before and after. If you return the frame by spreading it, new members added to it later are carried along automatically.`
      ],
      analogy: `A translator who works on a menu translates the dishes. Page number, logo and prices stay in place.`,
      wrongCode: `interface Listing<Row> {
  rows: readonly Row[];
  cursor: string | null;
}

function mapRows<Raw, Row>(listing: Listing<Raw>, convert: (raw: Raw) => Row): Listing<Row> {
  return { ...listing, cursor: listing.cursor };
}`,
      compilerError: `index.ts(7,3): error TS2322: Type '{ cursor: string | null; rows: readonly Raw[]; }' is not assignable to type 'Listing<Row>'.
  Types of property 'rows' are incompatible.
    Type 'readonly Raw[]' is not assignable to type 'readonly Row[]'.
      Type 'Raw' is not assignable to type 'Row'.
        'Row' could be instantiated with an arbitrary type which could be unrelated to 'Raw'.`,
      code: `interface Listing<Row> {
  rows: readonly Row[];
  cursor: string | null;
}

function mapRows<Raw, Row>(listing: Listing<Raw>, convert: (raw: Raw) => Row): Listing<Row> {
  return { ...listing, rows: listing.rows.map(convert) };
}

const fromServer: Listing<{ first: string; last: string; paid: "y" | "n" }> = {
  rows: [{ first: "Aino", last: "Aalto", paid: "y" }, { first: "Kofi", last: "Osei", paid: "n" }],
  cursor: "k2",
};
const forScreen = mapRows(fromServer, (raw) => ({ name: \`\${raw.first} \${raw.last}\`, paid: raw.paid === "y" }));

console.log(forScreen.rows.filter((row) => !row.paid).map((row) => row.name));
console.log(forScreen.cursor);`,
      compilerResult: `No errors.`,
      output: `[ 'Kofi Osei' ]
k2`,
      note: `The first version forgot to convert the rows. The compiler noticed, since a listing of Raw is no listing of Row.`
    },
    {
      heading: `2.2 A frame that carries its own query`,
      level: `intermediate`,
      paragraphs: [
        `Sometimes a second parameter is useful, for instance for the filter that produced the list. Then the frame can be passed on complete: whoever receives it can load the next page without asking around for the filter.`,
        `Think carefully before adding a third. With each parameter, every mention of the type becomes longer. An alias for the frequent combination keeps signatures readable.`
      ],
      analogy: `On the envelope with your holiday photos the shop has written "matt, 13 by 18". If you want more of the same, you show the envelope.`,
      wrongCode: `interface SearchPage<Row, Filter> {
  rows: readonly Row[];
  filter: Filter;
  offset: number;
}

interface PitchFilter {
  minMetres: number;
}

const found: SearchPage<{ pitch: string }> = { rows: [], filter: { minMetres: 8 }, offset: 0 };`,
      compilerError: `index.ts(11,14): error TS2314: Generic type 'SearchPage<Row, Filter>' requires 2 type argument(s).`,
      code: `interface SearchPage<Row, Filter> {
  rows: readonly Row[];
  filter: Filter;
  offset: number;
}

interface PitchFilter {
  minMetres: number;
}
type PitchPage = SearchPage<{ pitch: string; metres: number }, PitchFilter>;

const pitches = [{ pitch: "A1", metres: 6 }, { pitch: "A2", metres: 9 }, { pitch: "B7", metres: 12 }];

function searchPitches(filter: PitchFilter, offset = 0): PitchPage {
  const matching = pitches.filter((entry) => entry.metres >= filter.minMetres);
  return { rows: matching.slice(offset, offset + 1), filter, offset };
}

const first = searchPitches({ minMetres: 8 });
const followUp = searchPitches(first.filter, first.offset + first.rows.length);
console.log(first.rows[0].pitch, followUp.rows[0].pitch);`,
      compilerResult: `No errors.`,
      output: `A2 B7`,
      note: `With one argument too few you get TS2314. A default for the second parameter is another way out, and has a lesson of its own.`
    }
  ]
};
