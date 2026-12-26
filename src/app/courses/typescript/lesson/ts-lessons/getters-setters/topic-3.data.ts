import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Accessors outside classes`,
  level: `intermediate`,
  paragraphs: [
    `You do not need a class. Object literals accept get and set directly, and TypeScript infers the types from the functions. For a small object that exists once, such as a settings store or a piece of page state, that is often the lightest solution.`,
    `Interfaces only care about the outside. An interface that lists total: number is satisfied by a field, a getter, or an object that computes it from the moon phase. The implementing side decides, and callers cannot tell. This is why turning a field into an accessor later does not break anyone who depends on the interface.`,
    `Inside an accessor in an object literal, this refers to the object, and TypeScript types it accordingly.`
  ],
  analogy: `On a menu you read "soup of the day, 6 euros". Whether it was cooked this morning or is heated up when you order is the kitchen's business. The menu is the interface.`,
  wrongCode: `const basket = {
  prices: [4, 9.5],
  get total() {
    return this.prices.reduce((sum, price) => sum + price, 0);
  },
};

basket.total = 0;`,
  compilerError: `index.ts(8,8): error TS2540: Cannot assign to 'total' because it is a read-only property.`,
  code: `interface Priced {
  readonly total: number;
}

const basket = {
  prices: [4, 9.5],
  get total(): number {
    return this.prices.reduce((sum, price) => sum + price, 0);
  },
};

const giftCard: Priced = { total: 25 };

function receipt(item: Priced): string {
  return \`to pay: \${item.total.toFixed(2)}\`;
}

console.log(receipt(basket));
basket.prices.push(2.25);
console.log(receipt(basket));
console.log(receipt(giftCard));`,
  compilerResult: `No errors.`,
  output: `to pay: 13.50
to pay: 15.75
to pay: 25.00`,
  note: `receipt accepts both without knowing that one of them calculates.`,
  mistakes: [
    `Using an arrow function where you wanted a getter: total: () => ... is a method-like property, and it does not get its own this.`,
    `Destructuring a getter and expecting it to stay live. const { total } = basket reads it once and keeps the number.`
  ],
  edgeCases: [
    `Accessors on an object literal are own, enumerable properties. That differs from class accessors and matters for copying and JSON.`
  ],
  subsections: [
    {
      heading: `3.1 get and set in interfaces`,
      level: `intermediate`,
      paragraphs: [
        `Since TypeScript 4.3 an interface or object type can also list get and set explicitly. For a matching pair this means the same as a normal property. It becomes useful when the two types differ, because a single property line cannot express that.`,
        `A lone get in an interface is equivalent to readonly. Most teams write readonly, since it is shorter and more familiar.`
      ],
      analogy: `A bank counter with two windows, one for paying in and one for taking out, needs two signs. A counter where both happen at the same window needs one.`,
      wrongCode: `interface Reminder {
  get due(): Date;
  set due(value: Date | string);
}

function postpone(reminder: Reminder): void {
  reminder.due = 5;
}`,
      compilerError: `index.ts(7,3): error TS2322: Type 'number' is not assignable to type 'string | Date'.`,
      code: `interface Reminder {
  get due(): Date;
  set due(value: Date | string);
}

function createReminder(start: string): Reminder {
  let stored = new Date(start);
  return {
    get due(): Date {
      return stored;
    },
    set due(value: Date | string) {
      stored = typeof value === "string" ? new Date(value) : value;
    },
  };
}

const reminder = createReminder("2024-05-01T08:00:00Z");
reminder.due = "2024-05-03T08:00:00Z";
console.log(reminder.due.toISOString());
reminder.due = new Date(0);
console.log(reminder.due.getUTCFullYear());`,
      compilerResult: `No errors.`,
      output: `2024-05-03T08:00:00.000Z
1970`,
      note: `The state lives in a closure variable here. Nothing outside can reach stored, which is stronger privacy than the private keyword.`
    },
    {
      heading: `3.2 Narrowing trusts the getter`,
      level: `intermediate`,
      paragraphs: [
        `When you test a property and then use it, TypeScript narrows its type and assumes that nothing has changed in between. For fields that is reasonable. A getter, however, may return something else on the second read, and the checker has no idea.`,
        `Read an unpredictable getter once, into a const. The constant cannot change, so the narrowing is really true.`
      ],
      analogy: `You look into the fridge, see one yoghurt, close the door, and tell your guest there is yoghurt. In a flat with four people that is an assumption. Taking it out while you look is a fact.`,
      wrongCode: `const inbox = {
  messages: ["Lunch?"],
  get next(): string | undefined {
    return this.messages.shift();
  },
};

if (inbox.next !== undefined) {
  console.log(inbox.next.toUpperCase());
}`,
      compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'toUpperCase')`,
      code: `const inbox = {
  messages: ["Lunch?", "Train is late"],
  takeNext(): string | undefined {
    return this.messages.shift();
  },
  get waiting(): number {
    return this.messages.length;
  },
};

let message = inbox.takeNext();
while (message !== undefined) {
  console.log(message.toUpperCase(), inbox.waiting);
  message = inbox.takeNext();
}`,
      compilerResult: `No errors.`,
      output: `LUNCH? 1
TRAIN IS LATE 0`,
      note: `The real mistake was a getter with a side effect. Taking a message out of the queue is an action, and actions deserve parentheses.`
    }
  ]
};
