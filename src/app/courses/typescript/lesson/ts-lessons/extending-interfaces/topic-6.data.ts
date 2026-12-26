import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Designing hierarchies that stay useful`,
  level: `advanced`,
  paragraphs: [
    `Extending saves typing on the first day. Its price shows later, when a change to the base reaches every descendant. The question to ask before writing extends is whether each child really is a base, for every function that will ever take one. If you only wanted to reuse three property names, that is a weaker reason.`,
    `Watch out for bases that grow optional members on behalf of one child. An optional trackingUrl on the base because parcels have one means every reader of the base now has to deal with it. Such members belong in the child that has them.`,
    `For compile speed, extends is a good choice. The compiler builds the members of an interface once, caches them, and can compare interfaces by identity in many cases. A long chain of intersections has to be flattened and compared more often. The difference is invisible in small projects and noticeable in huge ones.`
  ],
  analogy: `A family recipe for soup is a fine starting point for next week's soup. It is a strange starting point for a cake, even if both need salt and a large bowl.`,
  wrongCode: `interface Publication {
  title: string;
  isbn: string;
}
interface Leaflet extends Publication {
  folds: number;
}

const menu: Leaflet = { title: "Summer menu", folds: 2 };`,
  compilerError: `index.ts(9,7): error TS2741: Property 'isbn' is missing in type '{ title: string; folds: number; }' but required in type 'Leaflet'.`,
  code: `interface Publication {
  title: string;
}
interface CataloguedPublication extends Publication {
  isbn: string;
}
interface Leaflet extends Publication {
  folds: number;
}

function shelve(book: CataloguedPublication): string {
  return \`\${book.isbn.slice(-4)} \${book.title}\`;
}
function fold(leaflet: Leaflet): string {
  return \`\${leaflet.title}, folded \${leaflet.folds} times\`;
}

console.log(shelve({ title: "River Mills", isbn: "978-0-0000-4417" }));
console.log(fold({ title: "Summer menu", folds: 2 }));`,
  compilerResult: `No errors.`,
  output: `4417 River Mills
Summer menu, folded 2 times`,
  note: `When a child has to fill an inherited member with a dummy such as an empty isbn, the member sits too high. Push it down one level.`,
  mistakes: [
    `Creating a base because two interfaces happen to share a property name. Coincidence is not a concept, and the two will drift apart.`,
    `Asking for the deepest interface in function parameters. Ask for the highest one that has what you read.`
  ],
  edgeCases: [
    `An empty derived interface, with no body members, is identical in structure to its parent. Some lint configurations flag it for that reason.`
  ],
  subsections: [
    {
      heading: `6.1 Members instead of parents`,
      level: `intermediate`,
      paragraphs: [
        `Often the better relation is "has a" and not "is a". An event has a location. Extending Location would put street and city directly on the event, and the day an event gets a second address you have nowhere to put it.`,
        `A member keeps the pieces apart. You can replace the location as a whole, pass it to a function on its own, and have two of them.`
      ],
      analogy: `You keep your passport in your bag. Nobody would describe you as a kind of passport, although both of you have a name and a date of birth.`,
      wrongCode: `interface Location {
  city: string;
}
interface Concert extends Location {
  band: string;
  rainLocation: string;
}

const summer: Concert = { band: "The Kites", city: "Ghent", rainLocation: { city: "Aalst" } };`,
      compilerError: `index.ts(9,61): error TS2322: Type '{ city: string; }' is not assignable to type 'string'.`,
      code: `interface Site {
  city: string;
  capacity: number;
}
interface Concert {
  band: string;
  site: Site;
  rainSite?: Site;
}

function venueFor(concert: Concert, raining: boolean): Site {
  return raining ? concert.rainSite ?? concert.site : concert.site;
}

const summer: Concert = {
  band: "The Kites",
  site: { city: "Ghent", capacity: 5000 },
  rainSite: { city: "Aalst", capacity: 900 },
};
console.log(venueFor(summer, false).city, venueFor(summer, true).capacity);`,
      compilerResult: `No errors.`,
      output: `Ghent 900`,
      note: `There is a second lesson hidden in the names. Location is a global interface in the browser typings, and in a script file yours would merge with it.`
    },
    {
      heading: `6.2 A shared base under a discriminated union`,
      level: `advanced`,
      paragraphs: [
        `Extension and unions work well together. Put the common members in a base, let each variant extend it with a literal kind, and form a union of the variants. Functions that only need the common part take the base. Functions that have to treat each variant differently take the union.`,
        `Do not use the base itself where you want to switch on kind. The compiler does not know the children of an interface, since anybody can write another one, so it cannot narrow from the base to a variant.`
      ],
      analogy: `All letters in the office tray have a sender and a date. The person sorting them needs to know only that. The person answering them has to look at whether it is a bill or an invitation.`,
      wrongCode: `interface Notice {
  kind: string;
  sentOn: string;
}
interface Fine extends Notice {
  kind: "fine";
  cents: number;
}

function describeNotice(notice: Notice): string {
  return notice.kind === "fine" ? \`pay \${notice.cents}\` : "read it";
}`,
      compilerError: `index.ts(11,49): error TS2339: Property 'cents' does not exist on type 'Notice'.`,
      code: `interface NoticeBase {
  sentOn: string;
}
interface Fine extends NoticeBase {
  kind: "fine";
  cents: number;
}
interface Invitation extends NoticeBase {
  kind: "invitation";
  event: string;
}
type Notice = Fine | Invitation;

const byDate = (a: NoticeBase, b: NoticeBase) => a.sentOn.localeCompare(b.sentOn, "en-US");

function describeNotice(notice: Notice): string {
  switch (notice.kind) {
    case "fine":
      return \`pay \${(notice.cents / 100).toFixed(2)}\`;
    case "invitation":
      return \`go to \${notice.event}\`;
  }
}

const tray: Notice[] = [
  { kind: "invitation", sentOn: "2027-03-09", event: "Tree Planting" },
  { kind: "fine", sentOn: "2027-03-02", cents: 450 },
];
console.log(tray.sort(byDate).map(describeNotice));`,
      compilerResult: `No errors.`,
      output: `[ 'pay 4.50', 'go to Tree Planting' ]`,
      note: `Leave kind out of the base, or declare it there as string. Putting the full list of kinds in the base means editing it for every new variant.`
    }
  ]
};
