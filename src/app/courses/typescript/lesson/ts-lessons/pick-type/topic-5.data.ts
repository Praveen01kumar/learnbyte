import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Combining Pick with other utilities`,
  level: `intermediate`,
  paragraphs: [
    `Pick rarely stays alone. Since it returns an ordinary object type, you can put it into any other utility or join several with an intersection. Three combinations come up all the time.`,
    `Partial<Pick<T, K>> is "some of these fields may change", the type for a settings page that covers part of an object. Pick<T, "id"> & Partial<T> is "tell me which one, and then what you want to change". And Pick<A, ...> & Pick<B, ...> collects fields from two sources for a screen that shows both.`,
    `Give the results names from your domain. RenamePayload is something you can talk about. Pick<Playlist, "id" | "title"> & Partial<Pick<Playlist, "cover">> is something you have to decode.`
  ],
  analogy: `A gift basket holds two things from the bakery and one from the wine shop. It gets a ribbon and a name, and from then on people order "the picnic basket".`,
  wrongCode: `interface Room {
  id: number;
  label: string;
  heating: number;
}

type RoomPatch = Pick<Room, "id"> & Partial<Room>;

const patch: RoomPatch = { heating: 19 };`,
  compilerError: `index.ts(9,7): error TS2322: Type '{ heating: number; }' is not assignable to type 'RoomPatch'.
  Property 'id' is missing in type '{ heating: number; }' but required in type 'Pick<Room, "id">'.`,
  code: `interface Room {
  id: number;
  label: string;
  heating: number;
}

type RoomPatch = Pick<Room, "id"> & Partial<Room>;

let rooms: Room[] = [
  { id: 1, label: "Studio", heating: 21 },
  { id: 2, label: "Storage", heating: 12 },
];

function apply(patch: RoomPatch): void {
  rooms = rooms.map((room) => (room.id === patch.id ? { ...room, ...patch } : room));
}

apply({ id: 2, heating: 15 });
console.log(rooms[1]);`,
  compilerResult: `No errors. In the intersection id is required, although Partial<Room> alone makes it optional.`,
  output: `{ id: 2, label: 'Storage', heating: 15 }`,
  note: `In an intersection the stricter side wins for optionality: a property is optional only if it is optional in all parts.`,
  mistakes: [
    `Making the whole thing Partial and checking for the id at runtime. The compiler could have insisted on it.`,
    `Picking overlapping fields with different types from two sources. The intersection then combines both types, often into never.`
  ],
  edgeCases: [
    `Picking from two types does not merge values. You still have to build the object, usually with two destructured parts.`
  ],
  subsections: [
    {
      heading: `5.1 Fields from two sources`,
      level: `intermediate`,
      paragraphs: [
        `A list on a screen seldom shows one database table. It shows an order with the customer's name, a match with the name of the stadium. Pick the needed fields from both types, join them, and you have a view type that is still connected to its sources.`,
        `When both sources have a property with the same name but a different meaning, such as id or name, do not pick it. Rename it in the view.`
      ],
      analogy: `A name badge at a conference takes the name from the registration and the company from the sponsor list. Nobody staples both lists to your shirt.`,
      wrongCode: `interface Match {
  id: number;
  kickoff: string;
}
interface Stadium {
  id: string;
  city: string;
}

type Fixture = Pick<Match, "id" | "kickoff"> & Pick<Stadium, "id" | "city">;
const fixture: Fixture = { id: 5, kickoff: "18:30", city: "Porto" };`,
      compilerError: `index.ts(11,28): error TS2322: Type 'number' is not assignable to type 'never'.`,
      code: `interface Match {
  id: number;
  stadiumId: string;
  kickoff: string;
}
interface Stadium {
  id: string;
  city: string;
  capacity: number;
}

type Fixture = Pick<Match, "id" | "kickoff"> & Pick<Stadium, "city">;

function toFixture({ id, kickoff }: Match, { city }: Stadium): Fixture {
  return { id, kickoff, city };
}

const match: Match = { id: 5, stadiumId: "DRG", kickoff: "18:30" };
const stadium: Stadium = { id: "DRG", city: "Porto", capacity: 50033 };
console.log(toFixture(match, stadium));`,
      compilerResult: `No errors.`,
      output: `{ id: 5, kickoff: '18:30', city: 'Porto' }`,
      note: `The wrong version creates an id that would have to be a number and a string at once. The error mentions never, which is the usual sign of a clash like this.`
    },
    {
      heading: `5.2 Selecting inside nested objects`,
      level: `intermediate`,
      paragraphs: [
        `Pick works on the top level. To select inside a nested object, use an indexed access to reach it, pick there, and put the result back under its name. It looks clumsy, and that is a hint: if you need it often, the inner object deserves its own named type.`
      ],
      analogy: `To get one page from the folder inside the binder, you first take out the folder. Reaching through the cover does not work.`,
      wrongCode: `interface Podcast {
  title: string;
  host: { name: string; phone: string };
}

type Card = Pick<Podcast, "title" | "host.name">;`,
      compilerError: `index.ts(6,27): error TS2344: Type '"title" | "host.name"' does not satisfy the constraint 'keyof Podcast'.
  Type '"host.name"' is not assignable to type 'keyof Podcast'.`,
      code: `interface Podcast {
  title: string;
  host: { name: string; phone: string };
  episodes: { title: string; bytes: number }[];
}

type Card = Pick<Podcast, "title"> & {
  host: Pick<Podcast["host"], "name">;
  episodes: Pick<Podcast["episodes"][number], "title">[];
};

const toCard = ({ title, host, episodes }: Podcast): Card => ({
  title,
  host: { name: host.name },
  episodes: episodes.map((episode) => ({ title: episode.title })),
});

const show = toCard({
  title: "Static",
  host: { name: "Noor", phone: "555-0133" },
  episodes: [{ title: "Pilot", bytes: 812000 }],
});
console.log(JSON.stringify(show));`,
      compilerResult: `No errors.`,
      output: `{"title":"Static","host":{"name":"Noor"},"episodes":[{"title":"Pilot"}]}`,
      note: `Podcast["episodes"][number] reads "the element type of episodes". Together with Pick it covers most nested cases without extra helpers.`
    }
  ]
};
