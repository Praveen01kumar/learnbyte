// Generics: one typed in-memory repository that works for books and members of a library desk.

// A constraint says what every entity must have so the repository can find it by id.
interface Entity {
  id: number;
}

interface Book extends Entity {
  title: string;
  author: string;
  available: boolean;
}

interface Member extends Entity {
  name: string;
  borrowed: number[]; // book ids
}

class Repository<T extends Entity> {
  private items = new Map<number, T>();
  private nextId = 1;

  // Omit<T, 'id'> means "everything except id": the repository assigns it.
  add(data: Omit<T, 'id'>): T {
    const item = { ...data, id: this.nextId++ } as T;
    this.items.set(item.id, item);
    return item;
  }

  get(id: number): T | undefined {
    return this.items.get(id);
  }

  update(id: number, changes: Partial<Omit<T, 'id'>>): T {
    const current = this.items.get(id);
    if (!current) throw new Error(`No record with id ${id}`);
    const updated: T = { ...current, ...changes };
    this.items.set(id, updated);
    return updated;
  }

  find(predicate: (item: T) => boolean): T[] {
    return [...this.items.values()].filter(predicate);
  }

  get size(): number {
    return this.items.size;
  }
}

const books = new Repository<Book>();
const members = new Repository<Member>();

books.add({ title: 'The Hobbit', author: 'J. R. R. Tolkien', available: true });
books.add({ title: 'Gitanjali', author: 'R. Tagore', available: true });
books.add({ title: 'Wings of Fire', author: 'A. P. J. Abdul Kalam', available: true });
members.add({ name: 'Sunita', borrowed: [] });

// A generic function with its own type parameter and a key constraint.
function pluck<T, K extends keyof T>(list: T[], key: K): T[K][] {
  return list.map((item) => item[key]);
}

function borrow(memberId: number, bookId: number): string {
  const member = members.get(memberId);
  const book = books.get(bookId);
  if (!member || !book) return 'unknown member or book';
  if (!book.available) return `${book.title} is already out`;
  books.update(bookId, { available: false });
  members.update(memberId, { borrowed: [...member.borrowed, bookId] });
  return `${member.name} borrowed ${book.title}`;
}

console.log(borrow(1, 3));
console.log(borrow(1, 3));
console.log(borrow(1, 99));
console.log('Still available:', pluck(books.find((b) => b.available), 'title'));
console.log('Member now:', members.get(1));
console.log('Sizes:', books.size, members.size);

// Generic defaults and inference: the compiler works out T from the argument.
function firstOr<T>(list: T[], fallback: T): T {
  return list.length > 0 ? list[0] : fallback;
}
console.log(firstOr([] as string[], 'none'), firstOr([7, 8], 0));

// Pitfall: `books.add({ title: 'x' })` fails because the other fields are missing, and
// `books.update(1, { id: 5 })` fails because id was omitted from the change type.

/*
Expected output:
Sunita borrowed Wings of Fire
Wings of Fire is already out
unknown member or book
Still available: [ 'The Hobbit', 'Gitanjali' ]
Member now: { name: 'Sunita', borrowed: [ 3 ], id: 1 }
Sizes: 3 1
none 7
*/

export {};
