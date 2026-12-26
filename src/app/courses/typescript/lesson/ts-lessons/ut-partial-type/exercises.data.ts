import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Write Partial from memory`,
    task: `Without scrolling up, define MyPartial and use it for a campsite pitch with a number, an area and a power hookup. Print a value that contains only the hookup.`,
    hint: `You need a bracketed loop over the keys, a question mark and a lookup.`,
    solution: `type MyPartial<T> = { [K in keyof T]?: T[K] };

type Pitch = { pitchNumber: number; areaM2: number; hookup: boolean };

const wish: MyPartial<Pitch> = { hookup: true };
console.log(wish);`,
    expectedOutput: `{ hookup: true }`
  },
  {
    title: `A search filter`,
    task: `Write findBooks(books, filter) where the filter may contain any subset of the book fields. A book matches when every field in the filter is equal. An empty filter returns all books.`,
    hint: `Loop over the filter with for...in inside a generic function, or compare each field with a check for undefined.`,
    solution: `interface Book {
  author: string;
  language: string;
  year: number;
}

function matches<T extends object>(item: T, filter: Partial<T>): boolean {
  for (const key in filter) {
    if (filter[key] !== undefined && filter[key] !== item[key]) return false;
  }
  return true;
}

const books: Book[] = [
  { author: "Moreau", language: "fr", year: 1998 },
  { author: "Moreau", language: "en", year: 2004 },
  { author: "Lindqvist", language: "en", year: 2004 },
];

const findBooks = (filter: Partial<Book>): Book[] => books.filter((book) => matches(book, filter));
console.log(findBooks({ language: "en" }).length);
console.log(findBooks({ author: "Moreau", year: 2004 }).length);
console.log(findBooks({}).length);`,
    expectedOutput: `2
1
3`
  },
  {
    title: `List what is still missing`,
    task: `Given a complete list of required fields, write missingFields(draft) that returns the names of the fields a draft does not have yet. The result should be typed as field names, not as plain strings.`,
    hint: `Declare the list as an array of keyof the model and filter it.`,
    solution: `interface Listing {
  street: string;
  rooms: number;
  rent: number;
}

const listingFields: readonly (keyof Listing)[] = ["street", "rooms", "rent"];

function missingFields(draft: Partial<Listing>): (keyof Listing)[] {
  return listingFields.filter((field) => draft[field] === undefined);
}

console.log(missingFields({ street: "Elm Row 4" }));
console.log(missingFields({ street: "Elm Row 4", rooms: 3, rent: 950 }).length);`,
    expectedOutput: `[ 'rooms', 'rent' ]
0`
  },
  {
    title: `Deep partial that keeps lists whole`,
    task: `Write a deep partial in which arrays are leaves: a list is either replaced completely or not mentioned. Apply it to a playlist and show that a complete list is accepted.`,
    hint: `Add a readonly array to the union of types that the helper must not open.`,
    solution: `type Leaf = Date | readonly unknown[] | ((...args: never[]) => unknown);
type DeepPartial<T> = T extends Leaf ? T : { [K in keyof T]?: DeepPartial<T[K]> };

interface Playlist {
  title: string;
  options: { shuffle: boolean; fadeSeconds: number };
  tracks: { name: string; seconds: number }[];
}

const change: DeepPartial<Playlist> = {
  options: { shuffle: true },
  tracks: [{ name: "Copper Wire", seconds: 201 }],
};

console.log(change.options, change.tracks?.length);`,
    expectedOutput: `{ shuffle: true } 1`
  }
];
