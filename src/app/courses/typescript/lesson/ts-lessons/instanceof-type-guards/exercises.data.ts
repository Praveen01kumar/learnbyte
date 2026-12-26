import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Tell two tickets apart`,
    task: `Create the classes DayTicket with a price and SeasonTicket with a holder and a price per month. Write describeTicket for the union of the two and print one of each.`,
    hint: `One instanceof check is enough. The other class is what remains.`,
    solution: `class DayTicket {
  constructor(readonly price: number) {}
}
class SeasonTicket {
  constructor(readonly holder: string, readonly perMonth: number) {}
}

function describeTicket(ticket: DayTicket | SeasonTicket): string {
  if (ticket instanceof SeasonTicket) {
    return \`\${ticket.holder}, \${ticket.perMonth} per month\`;
  }
  return \`day ticket for \${ticket.price}\`;
}

console.log(describeTicket(new DayTicket(9)));
console.log(describeTicket(new SeasonTicket("Noor", 25)));`,
    expectedOutput: `day ticket for 9
Noor, 25 per month`
  },
  {
    title: `Readable errors for any thrown value`,
    task: `Write report(problem: unknown) that returns "name: message" for errors, adds the cause's message in brackets when the cause is an Error too, and falls back to String(problem).`,
    hint: `The cause property of an Error is typed unknown, so it needs its own instanceof check.`,
    solution: `function report(problem: unknown): string {
  if (!(problem instanceof Error)) {
    return String(problem);
  }
  const cause = problem.cause instanceof Error ? \` (\${problem.cause.message})\` : "";
  return \`\${problem.name}: \${problem.message}\${cause}\`;
}

console.log(report(new Error("cannot save", { cause: new RangeError("disk full") })));
console.log(report(new TypeError("no title")));
console.log(report("cancelled"));`,
    expectedOutput: `Error: cannot save (disk full)
TypeError: no title
cancelled`
  },
  {
    title: `Revive nested dates`,
    task: `An event was saved as JSON with the fields title and starts. Write a class CalendarEvent with a static fromJson method that restores starts as a Date and rejects invalid dates. Show that starts instanceof Date holds afterwards.`,
    hint: `Check the plain object with in and typeof, build the Date, test getTime() for NaN, and only then call the constructor.`,
    solution: `class CalendarEvent {
  constructor(readonly title: string, readonly starts: Date) {}

  static fromJson(text: string): CalendarEvent {
    const data: unknown = JSON.parse(text);
    if (
      typeof data === "object" && data !== null &&
      "title" in data && typeof data.title === "string" &&
      "starts" in data && typeof data.starts === "string"
    ) {
      const starts = new Date(data.starts);
      if (!Number.isNaN(starts.getTime())) {
        return new CalendarEvent(data.title, starts);
      }
    }
    throw new Error("not a calendar event");
  }
}

const saved = JSON.stringify(new CalendarEvent("Choir", new Date(Date.UTC(2025, 4, 2, 18))));
const event = CalendarEvent.fromJson(saved);
console.log(event.starts instanceof Date, event.starts.getUTCHours());`,
    expectedOutput: `true 18`
  },
  {
    title: `First instance of a class`,
    task: `Write firstOf(items, type) that returns the first element that is an instance of the given class, or undefined. The return type must be the instance type. Test it with a list containing a URL, a Date and a string.`,
    hint: `Use a construct signature with never[] parameters. The find method also accepts a predicate callback.`,
    solution: `type AnyClass<T> = abstract new (...args: never[]) => T;

function firstOf<T>(items: readonly unknown[], type: AnyClass<T>): T | undefined {
  return items.find((item): item is T => item instanceof type);
}

const attachments = ["note", new URL("https://example.org/map"), new Date(Date.UTC(2024, 1, 29))];
console.log(firstOf(attachments, URL)?.pathname);
console.log(firstOf(attachments, Date)?.getUTCDate());
console.log(firstOf(attachments, Map));`,
    expectedOutput: `/map
29
undefined`
  }
];
