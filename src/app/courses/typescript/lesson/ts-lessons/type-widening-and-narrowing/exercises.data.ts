import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Stop the widening`,
    task: `A function setLamp accepts "dim" or "bright". Store the value "dim" in a variable first, then in a property of an object, and pass both to the function without any assertion.`,
    hint: `const is enough for the variable. The object needs an annotation, because its properties are changeable.`,
    solution: `type Brightness = "dim" | "bright";

function setLamp(level: Brightness): string {
  return \`lamp is \${level}\`;
}

const level = "dim";
const scene: { lamp: Brightness } = { lamp: "dim" };

console.log(setLamp(level));
console.log(setLamp(scene.lamp));`,
    expectedOutput: `lamp is dim
lamp is dim`
  },
  {
    title: `Rescue the callback`,
    task: `The variable coupon may be undefined. If it is set, register a function that prints its length, then reset coupon to undefined. The registered function must still work, and there must be no exclamation mark.`,
    hint: `Make a const copy before the check and use only the copy in the callback.`,
    solution: `let coupon: string | undefined = "SPRING-15";
const later: (() => number)[] = [];

function register(): void {
  const saved = coupon;
  if (saved !== undefined) {
    later.push(() => saved.length);
  }
}

register();
coupon = undefined;
for (const task of later) {
  console.log(task());
}`,
    expectedOutput: `9`
  },
  {
    title: `From never to a result`,
    task: `Write heaviest(parcels) that returns the name of the heaviest parcel or undefined for an empty list. Solve it with one loop and a variable of the type Parcel | undefined, not with forEach.`,
    hint: `Inside the loop, compare with undefined first. After the loop, optional chaining gives the result.`,
    solution: `interface Parcel {
  name: string;
  kilos: number;
}

function heaviest(parcels: readonly Parcel[]): string | undefined {
  let best: Parcel | undefined;
  for (const parcel of parcels) {
    if (best === undefined || parcel.kilos > best.kilos) {
      best = parcel;
    }
  }
  return best?.name;
}

console.log(heaviest([{ name: "books", kilos: 9 }, { name: "anvil", kilos: 40 }]));
console.log(heaviest([]));`,
    expectedOutput: `anvil
undefined`
  },
  {
    title: `Name the condition`,
    task: `Write greet(user, hour) where user is an object with an optional nickname, or null. Store the condition "user exists and has a nickname" in a constant and use it to decide between a personal and a general greeting. Before noon the greeting is "Good morning", otherwise "Hello".`,
    hint: `The stored condition only narrows if it is a const. Copy the nickname into a const first, so that the condition talks about a simple variable.`,
    solution: `interface Visitor {
  nickname?: string;
}

function greet(user: Visitor | null, hour: number): string {
  const nickname = user?.nickname;
  const isKnown = nickname !== undefined;
  const opening = hour < 12 ? "Good morning" : "Hello";
  return isKnown ? \`\${opening}, \${nickname.trim()}\` : opening;
}

console.log(greet({ nickname: " Fitz " }, 9));
console.log(greet({}, 15));
console.log(greet(null, 11));`,
    expectedOutput: `Good morning, Fitz
Hello
Good morning`
  }
];
