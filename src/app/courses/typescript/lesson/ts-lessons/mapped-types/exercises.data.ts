import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Nothing recorded yet`,
    task: `Write a type Pending that allows null for each property of T in addition to its original type. Create a weather record in which only the temperature is known.`,
    hint: `The property type is T[K] | null.`,
    solution: `type Pending<T> = { [K in keyof T]: T[K] | null };

interface WeatherRecord {
  celsius: number;
  windDirection: string;
}

const noon: Pending<WeatherRecord> = { celsius: 21, windDirection: null };
console.log(noon.celsius, noon.windDirection ?? "not measured");`,
    expectedOutput: `21 not measured`
  },
  {
    title: `Question flags`,
    task: `From an interface with the properties paid and shipped, derive a type with isPaid and isShipped as booleans. Write a function that fills it from dates that may be undefined.`,
    hint: `Combine an as clause, a template literal and Capitalize.`,
    solution: `interface OrderDates {
  paid?: string;
  shipped?: string;
}

type Flags<T> = { [K in keyof T as \`is\${Capitalize<string & K>}\`]-?: boolean };

function flags(dates: OrderDates): Flags<OrderDates> {
  return { isPaid: dates.paid !== undefined, isShipped: dates.shipped !== undefined };
}

console.log(flags({ paid: "2024-03-02" }));`,
    expectedOutput: `{ isPaid: true, isShipped: false }`
  },
  {
    title: `Only the methods`,
    task: `Write a type MethodsOf that keeps just the properties of T that are functions. Use it to type a remote control object that exposes the methods of a lamp but not its state.`,
    hint: `Put a conditional type that tests T[K] into the as clause.`,
    solution: `type MethodsOf<T> = {
  [K in keyof T as T[K] extends (...args: never[]) => unknown ? K : never]: T[K];
};

const lamp = {
  brightness: 40,
  dim: (step: number): string => \`dimmed by \${step}\`,
  off: (): string => "dark",
};

const remote: MethodsOf<typeof lamp> = { dim: lamp.dim, off: lamp.off };
console.log(remote.dim(10), "/", remote.off());
console.log(Object.keys(remote).length);`,
    expectedOutput: `dimmed by 10 / dark
2`
  },
  {
    title: `Group by a discriminant`,
    task: `Given a union of notifications with a channel field, write a type that has one array per channel, each containing only its own variant. Write a function that adds a notification to the right list for the sms and email channels.`,
    hint: `Loop over the union itself and take the name from its channel field. A switch narrows the notification.`,
    solution: `type Notice =
  | { channel: "sms"; number: string }
  | { channel: "email"; address: string; subject: string };

type Inbox = { [N in Notice as N["channel"]]: N[] };

function sortNotices(notices: Notice[]): Inbox {
  const inbox: Inbox = { sms: [], email: [] };
  for (const notice of notices) {
    switch (notice.channel) {
      case "sms":
        inbox.sms.push(notice);
        break;
      case "email":
        inbox.email.push(notice);
        break;
    }
  }
  return inbox;
}

const inbox = sortNotices([
  { channel: "email", address: "kit@example.org", subject: "Keys" },
  { channel: "sms", number: "555-0101" },
  { channel: "email", address: "ada@example.org", subject: "Rent" },
]);
console.log(inbox.sms.length, inbox.email.map((mail) => mail.subject));`,
    expectedOutput: `1 [ 'Keys', 'Rent' ]`
  }
];
