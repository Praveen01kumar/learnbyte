import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Pick the right keyword`,
    task: `Model a traffic light: a colour that is red, amber or green, and a light with a location and a current colour. Use the keyword that fits each. Write next(light), which returns a new light with the following colour, and print the cycle of three steps.`,
    hint: `One of the two cannot be an interface. A Record from colour to colour makes a compact transition table.`,
    solution: `type Colour = "red" | "amber" | "green";
interface TrafficLight {
  location: string;
  colour: Colour;
}

const following: Record<Colour, Colour> = { red: "green", green: "amber", amber: "red" };

function next(light: TrafficLight): TrafficLight {
  return { ...light, colour: following[light.colour] };
}

let crossing: TrafficLight = { location: "Station Road", colour: "red" };
for (let step = 0; step < 3; step++) {
  crossing = next(crossing);
  console.log(crossing.location, crossing.colour);
}`,
    expectedOutput: `Station Road green
Station Road amber
Station Road red`
  },
  {
    title: `Repair a silent conflict`,
    task: `A colleague wrote type Rental = Product & { price: string } where Product has price as a number, and now nobody can create a Rental. Write a working version twice, as an alias and as an interface, in which price is a string such as "4 per day". Show that a value of one is accepted as the other.`,
    hint: `Remove the old price before adding the new one. The same helper works in an intersection and in an extends clause.`,
    solution: `interface Product {
  name: string;
  price: number;
}
type RentalAlias = Omit<Product, "price"> & { price: string };
interface Rental extends Omit<Product, "price"> {
  price: string;
}

const tent: Rental = { name: "Tent", price: "4 per day" };
const sameTent: RentalAlias = tent;
console.log(sameTent.name, "-", sameTent.price);`,
    expectedOutput: `Tent - 4 per day`
  },
  {
    title: `Accept interfaces in a dictionary helper`,
    task: `Write renderTags(values) that turns an object whose values are all strings into text like colour:red size:L. It has to accept an object typed with an interface, without a spread at the call, and must reject objects that contain a number.`,
    hint: `A parameter of type Record<string, string> will refuse the interface. Constrain a type parameter with a Record over its own keys.`,
    solution: `interface ShirtTags {
  colour: string;
  size: string;
}

function renderTags<T extends Record<keyof T, string>>(values: T): string {
  return Object.entries<string>(values)
    .map(([key, value]) => \`\${key}:\${value}\`)
    .join(" ");
}

const shirt: ShirtTags = { colour: "red", size: "L" };
console.log(renderTags(shirt));
console.log(renderTags({ season: "winter" }));`,
    expectedOutput: `colour:red size:L
season:winter`
  }
];
