import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `Count the present days`,
    task: `A boolean[] holds six days of an attendance sheet. Count the days marked true, work out the percentage rounded to a whole number, and print a line like "4 of 6 days (67%)". Type the array explicitly.`,
    hint: `filter keeps the true values, and the length of the result is your count.`,
    solution: `const attendanceSheet: boolean[] = [true, true, false, true, false, true];
const presentDays = attendanceSheet.filter(day => day).length;
const percent = Math.round((presentDays / attendanceSheet.length) * 100);
console.log(presentDays + " of " + attendanceSheet.length + " days (" + percent + "%)");`,
    expectedOutput: `4 of 6 days (67%)`
  },
  {
    title: `Clean and sort a playlist`,
    task: `A queue of type (string | undefined)[] has gaps where a lookup failed. Produce a string[] with the gaps removed, using a type predicate, and then a second, alphabetically sorted list. The cleaned list must keep its original order, so sort a copy.`,
    hint: `The predicate is (title): title is string => title !== undefined, and the copy is [...titles].`,
    solution: `const queue: (string | undefined)[] = ["Paper Boats", undefined, "Dawn Chorus", undefined, "Night Bus"];
const titles = queue.filter((title): title is string => title !== undefined);
const sorted = [...titles].sort((a, b) => a.localeCompare(b));
console.log(sorted);
console.log(titles);`,
    expectedOutput: `[ 'Dawn Chorus', 'Night Bus', 'Paper Boats' ]
[ 'Paper Boats', 'Dawn Chorus', 'Night Bus' ]`
  },
  {
    title: `Book seats in a grid`,
    task: `Build a 3 by 3 hall of type Seat[][] where Seat is "free" | "taken". Use Array.from so each row is separate. A list of [row, seat] tuple pairs says which seats are booked. Mark them and print each row with "." for a free seat and "X" for a taken one.`,
    hint: `A for...of loop with a destructuring pattern, for (const [row, seat] of bookings), pulls the two numbers out of each pair.`,
    solution: `type Seat = "free" | "taken";
const grid: Seat[][] = Array.from({ length: 3 }, () =>
  Array.from({ length: 3 }, (): Seat => "free")
);
const bookings: [row: number, seat: number][] = [[0, 1], [2, 2], [1, 0]];
for (const [row, seat] of bookings) {
  grid[row][seat] = "taken";
}
for (const row of grid) {
  console.log(row.map(s => (s === "taken" ? "X" : ".")).join(" "));
}`,
    expectedOutput: `. X .
X . .
. . X`
  },
  {
    title: `Lighten a colour without touching the original`,
    task: `Write lighten that takes a readonly red-green-blue tuple and an amount, and returns a new three-number tuple with every channel raised by the amount but never above 255. Print the lightened colour and the untouched original.`,
    hint: `Destructure the tuple in the parameter list and use Math.min(255, value + amount) for each channel. Return a new tuple literal.`,
    solution: `type Rgb = readonly [red: number, green: number, blue: number];

function lighten([red, green, blue]: Rgb, amount: number): [number, number, number] {
  return [Math.min(255, red + amount), Math.min(255, green + amount), Math.min(255, blue + amount)];
}
const brown: Rgb = [150, 75, 0];
console.log(lighten(brown, 60), brown);`,
    expectedOutput: `[ 210, 135, 60 ] [ 150, 75, 0 ]`
  },
  {
    title: `Zip two lists into tuples`,
    task: `Write a generic zip function that takes two readonly arrays and returns an array of [A, B] pairs, stopping at the shorter list. Use it to pair student names with marks when there are more names than marks.`,
    hint: `Compute the shorter length with Math.min, loop up to it, and push [left[i], right[i]] into a result array typed [A, B][].`,
    solution: `function zip<A, B>(left: readonly A[], right: readonly B[]): [A, B][] {
  const count = Math.min(left.length, right.length);
  const pairs: [A, B][] = [];
  for (let i = 0; i < count; i++) {
    pairs.push([left[i], right[i]]);
  }
  return pairs;
}
const names = ["Asha", "Bilal", "Chen"];
const marks = [72, 65];
console.log(zip(names, marks));`,
    expectedOutput: `[ [ 'Asha', 72 ], [ 'Bilal', 65 ] ]`
  },
  {
    title: `A prepend helper that knows the length`,
    task: `Write prepend, a generic function that puts a number in front of a list of numbers and returns a tuple type that is one item longer. Then assign the result to a variable of type [number, number, number] to prove that the compiler tracks the length.`,
    hint: `Use a type parameter Rest extends number[], accept the list as [...Rest], and return [number, ...Rest].`,
    solution: `function prepend<Rest extends number[]>(first: number, rest: [...Rest]): [number, ...Rest] {
  return [first, ...rest];
}
const row = prepend(1, [2, 3]);
const typed: [number, number, number] = row;
console.log(row, typed.length);`,
    expectedOutput: `[ 1, 2, 3 ] 3`
  }
];
