import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Exercise 1: type a profile with a nested contact`,
    task: `Write an interface Profile with username, followers and a nested contact object holding email and phone. Write summarize(profile) that returns one line with the username, the email and the follower count, and print it for one profile.`,
    hint: `The nested object can be an inline object type inside the interface.`,
    solution: `interface Profile {
  username: string;
  followers: number;
  contact: { email: string; phone: string };
}

function summarize(profile: Profile): string {
  return profile.username + " <" + profile.contact.email + "> " + profile.followers + " followers";
}

const mira: Profile = {
  username: "mira_reads",
  followers: 1280,
  contact: { email: "mira@example.com", phone: "555-0101" },
};
console.log(summarize(mira));`,
    expectedOutput: `mira_reads <mira@example.com> 1280 followers`
  },
  {
    title: `Exercise 2: find the cheapest room`,
    task: `Define an interface Room with number, floor and nightly rate. Write cheapest(rooms) that returns the cheapest room, or undefined for an empty list. The return type must say so. Print the cheapest room number of a three-room list and the result for an empty list.`,
    hint: `Keep a variable typed Room | undefined and update it inside a loop.`,
    solution: `interface Room {
  number: number;
  floor: number;
  nightly: number;
}

function cheapest(rooms: Room[]): Room | undefined {
  let best: Room | undefined;
  for (const room of rooms) {
    if (best === undefined || room.nightly < best.nightly) best = room;
  }
  return best;
}

const rooms: Room[] = [
  { number: 118, floor: 1, nightly: 95 },
  { number: 204, floor: 2, nightly: 79 },
  { number: 305, floor: 3, nightly: 112 },
];
console.log(cheapest(rooms)?.number, cheapest([]));`,
    expectedOutput: `204 undefined`
  },
  {
    title: `Exercise 3: the top-rated title in a dictionary`,
    task: `Using a Record<string, number> of movie titles to scores, write topRated(table) that returns the title with the highest score, or undefined when the table is empty. Use Object.entries to iterate. Print the result for a three-movie table and for an empty one.`,
    hint: `Object.entries gives you [string, number] pairs, so destructure them in the for...of loop.`,
    solution: `const ratings: Record<string, number> = {
  "Harbour Lights": 4.1,
  "Night Ferry": 3.7,
  "Salt Road": 4.6,
};

function topRated(table: Record<string, number>): string | undefined {
  let bestTitle: string | undefined;
  let bestScore = -1;
  for (const [title, score] of Object.entries(table)) {
    if (score > bestScore) {
      bestScore = score;
      bestTitle = title;
    }
  }
  return bestTitle;
}

console.log(topRated(ratings), topRated({}));`,
    expectedOutput: `Salt Road undefined`
  },
  {
    title: `Exercise 4: a union of films and series`,
    task: `Model a catalogue entry as a union of Film (kind, title, runtime) and Series (kind, title, seasons, episodesPerSeason, episodeMinutes) with a kind discriminant. Write totalMinutes(item) that works for both, and print the totals for one film and one series.`,
    hint: `Compare item.kind to a literal; inside each branch the compiler knows which member you have.`,
    solution: `type Film = { kind: "film"; title: string; runtime: number };
type Series = {
  kind: "series";
  title: string;
  seasons: number;
  episodesPerSeason: number;
  episodeMinutes: number;
};

function totalMinutes(item: Film | Series): number {
  if (item.kind === "film") return item.runtime;
  return item.seasons * item.episodesPerSeason * item.episodeMinutes;
}

const film: Film = { kind: "film", title: "Harbour Lights", runtime: 112 };
const show: Series = { kind: "series", title: "Night Ferry", seasons: 3, episodesPerSeason: 8, episodeMinutes: 45 };
console.log(totalMinutes(film), totalMinutes(show));`,
    expectedOutput: `112 1080`
  },
  {
    title: `Exercise 5: a branded member id and an immutable move`,
    task: `Create a branded MemberId type (a number with a brand) and a memberId(raw) function that rejects non-positive or non-integer values. Define an Account interface with an id, a full name and a nested address. Write moveTo(account, city) that returns a new Account without mutating the original, and print both cities and whether the ids are equal.`,
    hint: `Spread the account, then spread the address inside the new address property.`,
    solution: `type MemberId = number & { readonly __brand: "MemberId" };

function memberId(raw: number): MemberId {
  if (!Number.isInteger(raw) || raw <= 0) throw new Error("bad member id: " + raw);
  return raw as MemberId;
}

interface Account {
  id: MemberId;
  fullName: string;
  address: { city: string };
}

function moveTo(account: Account, city: string): Account {
  return { ...account, address: { ...account.address, city } };
}

const first: Account = { id: memberId(7), fullName: "Dana Whitfield", address: { city: "Leeds" } };
const second = moveTo(first, "York");
console.log(first.address.city, second.address.city, first.id === second.id);`,
    expectedOutput: `Leeds York true`
  }
];
