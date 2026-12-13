// Classes and prototypes
// Scenario: a small library desk - books, members, and special reference books that can't leave.

class Book {
  static #created = 0;          // private static: counts instances
  #copies;                      // private field: invisible from outside
  constructor(title, author, copies = 1) {
    this.title = title;
    this.author = author;
    this.#copies = copies;
    Book.#created++;
  }
  get available() { return this.#copies > 0; }
  lend() {
    if (!this.available) throw new Error(`"${this.title}" has no copies left`);
    this.#copies--;
    return this;
  }
  giveBack() { this.#copies++; return this; }
  describe() { return `${this.title} by ${this.author} (${this.#copies} in stock)`; }
  static get created() { return Book.#created; }
  toString() { return `Book<${this.title}>`; }
}

const atlas = new Book('Atlas of Rivers', 'N. Pillai', 2);
console.log(atlas.describe());
atlas.lend().lend();
console.log(atlas.describe(), atlas.available);
try { atlas.lend(); } catch (e) { console.log(e.message); }
console.log(atlas);                 // private fields are not printed
console.log(`${atlas}`, Book.created);

// Inheritance with extends / super
class ReferenceBook extends Book {
  constructor(title, author) {
    super(title, author, 1);
    this.room = 'Reading hall';
  }
  lend() { throw new Error(`${this.title} is reference only - read it in the ${this.room}`); }
  describe() { return super.describe() + ' [reference]'; }
}
const dictionary = new ReferenceBook('Oxford Dictionary', 'OUP');
console.log(dictionary.describe());
try { dictionary.lend(); } catch (e) { console.log(e.message); }
console.log(dictionary instanceof Book, dictionary instanceof ReferenceBook);
console.log(dictionary);

// A class is just a function; methods live on the prototype, shared by every instance.
console.log(typeof Book, Object.getOwnPropertyNames(Book.prototype).join(', '));
console.log(Object.getPrototypeOf(dictionary) === ReferenceBook.prototype);
console.log(Object.getPrototypeOf(ReferenceBook.prototype) === Book.prototype);
console.log(atlas.hasOwnProperty('lend'), 'lend' in atlas);   // false true

// The same thing written the pre-class way (constructor function + prototype)
function Member(name) { this.name = name; this.borrowed = []; }
Member.prototype.borrow = function (book) {
  this.borrowed.push(book.lend().title);
  return this;
};
Member.prototype.report = function () { return `${this.name} has ${this.borrowed.join(' & ') || 'nothing'}`; };

const ishaan = new Member('Ishaan');
const poems = new Book('Night Poems', 'R. Das', 3);
ishaan.borrow(poems).borrow(new Book('Cooking for One', 'S. Rao'));
console.log(ishaan.report());
console.log(ishaan);

// Object.create: set up a prototype link by hand
const deskRules = { maxLoanDays: 14, describe() { return `Loans last ${this.maxLoanDays} days`; } };
const exhibitionDesk = Object.create(deskRules);
exhibitionDesk.maxLoanDays = 3;
console.log(exhibitionDesk.describe(), '|', deskRules.describe());
console.log(Object.keys(exhibitionDesk), Object.getPrototypeOf(exhibitionDesk) === deskRules);

// Pitfall: a method detached from its object loses `this`
const detached = atlas.describe;
try { detached(); } catch (e) { console.log('Detached call fails:', e.constructor.name); }
const bound = atlas.describe.bind(atlas);
console.log(bound());
