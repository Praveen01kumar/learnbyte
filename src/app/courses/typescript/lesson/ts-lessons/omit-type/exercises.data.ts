import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `A form for new books`,
    task: `A Book has isbn, title, pages and addedOn. Create the type for a form in which addedOn is missing, and a function that completes the form with a fixed date and returns a Book.`,
    hint: `The return type is Book, so the compiler tells you if the date is missing.`,
    solution: `interface Book {
  isbn: string;
  title: string;
  pages: number;
  addedOn: string;
}

type BookForm = Omit<Book, "addedOn">;

function complete(form: BookForm): Book {
  return { ...form, addedOn: "2024-09-01" };
}

console.log(complete({ isbn: "978-1", title: "Moss", pages: 210 }));`,
    expectedOutput: `{ isbn: '978-1', title: 'Moss', pages: 210, addedOn: '2024-09-01' }`
  },
  {
    title: `Replace two property types`,
    task: `An Invoice has number, dueDate as Date and total as number. In the JSON version both dueDate and total are strings. Derive InvoiceJson from Invoice and write fromJson.`,
    hint: `Omit both keys with one union, then add them back with an intersection.`,
    solution: `interface Invoice {
  number: string;
  dueDate: Date;
  total: number;
}

type InvoiceJson = Omit<Invoice, "dueDate" | "total"> & { dueDate: string; total: string };

function fromJson(json: InvoiceJson): Invoice {
  return { ...json, dueDate: new Date(json.dueDate), total: Number(json.total) };
}

const invoice = fromJson({ number: "A-7", dueDate: "2024-10-31T00:00:00Z", total: "129.90" });
console.log(invoice.number, invoice.dueDate.toISOString().slice(0, 10), invoice.total + 0.1);`,
    expectedOutput: `A-7 2024-10-31 130`
  },
  {
    title: `Hide fields in a list`,
    task: `Write hideFields(rows, keys) that takes an array of objects and an array of keys and returns new objects without those keys. The keys must be checked against the row type, and the result type must know what is missing.`,
    hint: `Two type parameters, with K extends keyof T. Make a copy of each row before deleting from it.`,
    solution: `function hideFields<T extends object, K extends keyof T>(rows: readonly T[], keys: readonly K[]): Omit<T, K>[] {
  return rows.map((row) => {
    const copy = { ...row };
    for (const key of keys) delete copy[key];
    return copy;
  });
}

const staff = [
  { name: "Uma", desk: "1.02", salary: 3900 },
  { name: "Pavel", desk: "1.07", salary: 4200 },
];

console.log(hideFields(staff, ["salary"]));
console.log(staff[0].salary);`,
    expectedOutput: `[ { name: 'Uma', desk: '1.02' }, { name: 'Pavel', desk: '1.07' } ]
3900`
  },
  {
    title: `Commands without a timestamp`,
    task: `Given a union of two command types that both have a sentAt number, write send(command, sentAt) that accepts commands without sentAt and returns the complete command. The union must survive.`,
    hint: `Use a conditional type with a bare T to apply Omit to each member.`,
    solution: `type Command =
  | { name: "move"; sentAt: number; steps: number }
  | { name: "speak"; sentAt: number; text: string };

type Unsent<T> = T extends unknown ? Omit<T, "sentAt"> : never;

function send(command: Unsent<Command>, sentAt: number): Command {
  return { ...command, sentAt };
}

const sent = [send({ name: "move", steps: 3 }, 10), send({ name: "speak", text: "hello" }, 11)];
for (const command of sent) {
  console.log(command.sentAt, command.name === "move" ? command.steps : command.text);
}`,
    expectedOutput: `10 3
11 hello`
  }
];
