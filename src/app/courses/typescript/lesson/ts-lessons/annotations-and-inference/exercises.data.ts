import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Annotate the boundary of a fee function`,
    task: `Write a function deliveryFee that takes the distance in kilometres and a flag for rush delivery, and returns the fee. The base fee is 2 plus 0.5 per kilometre, and rush delivery doubles it. Give the parameters and the return type explicit annotations and leave the body to inference. Print the fee for 6 km both without and with rush.`,
    hint: `Two parameters, one number and one boolean, and a return type of number. The local fee variable needs no annotation.`,
    solution: `function deliveryFee(distanceKm: number, rush: boolean): number {
  const fee = 2 + distanceKm * 0.5;
  return rush ? fee * 2 : fee;
}

console.log(deliveryFee(6, false), deliveryFee(6, true));`,
    expectedOutput: `5 10`
  },
  {
    title: `Make a let accept only certain strings`,
    task: `A function beanPrice accepts the union 'light' | 'dark'. Declare a let called todaysRoast so that it can be passed to beanPrice, then change it to the other roast and print the price both times. Explain, in a comment, why plain let todaysRoast = 'dark' would not compile.`,
    hint: `Without an annotation the let widens to string, and string is not assignable to the union.`,
    solution: `type Roast = 'light' | 'dark';

function beanPrice(roast: Roast): number {
  return roast === 'light' ? 11 : 13;
}

// An unannotated let would be widened to string, which does not fit Roast.
let todaysRoast: Roast = 'dark';
console.log(beanPrice(todaysRoast));
todaysRoast = 'light';
console.log(beanPrice(todaysRoast));`,
    expectedOutput: `13
11`
  },
  {
    title: `Rescue an extracted callback`,
    task: `Given an array of cart lines with a price and a quantity, you want a reusable function lineValue that is passed to map. Declare it as its own constant so that it compiles under noImplicitAny without annotating the parameter directly. Print the value of each line and the cart total.`,
    hint: `Give the constant a function type, then write a bare arrow function after the equals sign so that it picks up its parameter type from there.`,
    solution: `type CartLine = { sku: string; price: number; qty: number };

const lines: CartLine[] = [
  { sku: 'mug', price: 8, qty: 2 },
  { sku: 'tin', price: 12.5, qty: 1 }
];

const lineValue: (line: CartLine) => number = line => line.price * line.qty;
const values = lines.map(lineValue);

console.log(values, values.reduce((sum, value) => sum + value, 0));`,
    expectedOutput: `[ 16, 12.5 ] 28.5`
  },
  {
    title: `Check a table without losing its detail`,
    task: `Create a surcharge table for the zones city, suburb and rural, where city is 0, suburb is 1.5 and rural is the text 'call us'. Make the compiler verify the table against Record<Zone, number | string>, but keep each entry's own type so that you can call toFixed on the suburb value and toUpperCase on the rural one.`,
    hint: `An annotation would widen every entry to number | string. Use the operator that checks without replacing the type.`,
    solution: `type Zone = 'city' | 'suburb' | 'rural';

const surcharge = { city: 0, suburb: 1.5, rural: 'call us' } satisfies Record<Zone, number | string>;

console.log(surcharge.suburb.toFixed(2), surcharge.rural.toUpperCase());`,
    expectedOutput: `1.50 CALL US`
  },
  {
    title: `Derive types from values instead of repeating them`,
    task: `Start from a defaultOrder object (drink, cups, takeaway) and a finishOrder function that returns the draft plus an id and a paid flag. Without writing any field list by hand, define OrderDraft and FinishedOrder, then write announce(order: FinishedOrder) that returns text like A3: 3 x latte (paid). Print the result for a finished order of three cups.`,
    hint: `typeof gives the type of the object. ReturnType<typeof finishOrder> gives the type of what the function returns.`,
    solution: `const defaultOrder = { drink: 'latte', cups: 1, takeaway: false };
type OrderDraft = typeof defaultOrder;

function finishOrder(draft: OrderDraft) {
  return { ...draft, id: 'A' + draft.cups, paid: true };
}
type FinishedOrder = ReturnType<typeof finishOrder>;

function announce(order: FinishedOrder): string {
  return order.id + ': ' + order.cups + ' x ' + order.drink + (order.paid ? ' (paid)' : '');
}

console.log(announce(finishOrder({ ...defaultOrder, cups: 3 })));`,
    expectedOutput: `A3: 3 x latte (paid)`
  }
];
