import { JavaScriptLesson } from '../fundamentals-lesson/fundamentals-lesson.interface';
export const fundamentalsBLessons: Record<string, JavaScriptLesson> = {
  comparisons: {
    title: `JavaScript Comparison Operators and Equality (== vs ===)`,
    subtitle: `Write conditions that compare the values you actually mean, without hidden type conversion.`,
    introduction: [
      `Every decision a program makes starts with a comparison. Is the score high enough? Is this the same user as before? Which book goes first on the shelf? JavaScript comparison operators look tiny, but they hide a lot of rules about types, conversion and object identity, and most "impossible" bugs in conditions come from not knowing those rules.`,
      `This lesson starts with the difference between == and ===, which is the question every beginner asks and many experienced developers still answer vaguely. Then it moves through relational operators on numbers and strings, the odd cases (NaN, negative zero, objects), writing sort comparators that actually sort, and comparing dates, decimals and version numbers.`,
      `By the end you will know which operator to reach for by default, when the loose one is acceptable, and how to read an expression like null >= 0 without guessing.`
    ],
    sections: [
      {
        heading: `1. Strict equality versus loose equality`,
        paragraphs: [
          `JavaScript has two ways to ask "are these equal?". Strict equality (===) says yes only when both sides have the same type and the same value. Loose equality (==) first tries to convert one or both sides to a common type and then compares. The negated forms are !== and !=.`,
          `Internally, === is the simple one: if the types differ, the answer is false immediately; otherwise it compares the values (numbers by numeric value, strings character by character, objects by reference). The == operator runs a longer algorithm from the specification: null and undefined equal each other, a string compared with a number becomes a number, a boolean becomes a number first, and an object is converted to a primitive. Those steps are where the surprises live.`,
          `Make === your default. You lose nothing, and the reader never has to simulate a conversion in their head.`
        ],
        analogy: `Imagine a returns desk that accepts a receipt. A strict clerk checks that the item and the receipt both say "blue kettle, model 40". A loose clerk says, "Close enough, the receipt number looks like the barcode if you squint." Most days both clerks agree. On the days they do not, the loose clerk is the one who refunds the wrong item.`,
        code: `const shelfCount = 0;
const inputFromForm = '0';

console.log(shelfCount == inputFromForm);   // loose: converts the string to a number
console.log(shelfCount === inputFromForm);  // strict: number vs string, different types
console.log(typeof shelfCount, typeof inputFromForm);
console.log(null == undefined, null === undefined);`,
        output: `true
false
number string
true false`,
        note: `Form fields, query strings and environment variables always arrive as strings. Comparing them with a number using === is correct to return false; convert first with Number() and then compare.`,
        mistakes: [
          `Using == because "it works in my test". It works until a value arrives as a string or as null, and then it quietly changes the branch you take.`,
          `Converting the value and forgetting to convert the other side, for example Number(age) === '18'. This is always false because the right side is still a string.`,
          `Assuming != is the opposite of === . The opposite of === is !==. Mixing them up leads to conditions that are right for numbers and wrong for strings.`
        ],
        subsections: [
          {
            heading: `1.1 What == actually converts`,
            paragraphs: [
              `The conversion rules are small enough to memorise but odd enough that you should not rely on them. When a boolean is involved, it turns into 0 or 1 before anything else happens. When a string meets a number, the string becomes a number. When an object meets a primitive, the object is converted with its valueOf or toString. null and undefined are only loosely equal to each other, and to nothing else.`,
              `That last rule is why null == 0 is false even though null >= 0 is true. Those two operators use different algorithms.`
            ],
            analogy: `Think of a coat-check where staff try to match tickets by guessing the number on a smudged stub. Sometimes the guess is right. A stub that reads "0" can match a coat, a hat, or nothing at all, depending on who is guessing.`,
            code: `console.log('' == 0);        // empty string becomes 0
console.log('0' == false);   // false becomes 0, then '0' becomes 0
console.log([] == false);    // [] becomes '' then 0
console.log([] == ![]);      // ![] is false, so this is [] == false
console.log(null == 0);      // null only equals undefined`,
            output: `true
true
true
true
false`,
            note: `If you ever need to explain a == result to a teammate, that is already a reason to use === instead.`
          },
          {
            heading: `1.2 The one place == null is fine`,
            paragraphs: [
              `Some teams allow exactly one use of loose equality: value == null. It is true for both null and undefined and nothing else, so it is a compact way to say "no value was supplied".`,
              `It is still a style choice. If your lint rules forbid == everywhere, write value === null || value === undefined, or use the nullish tools covered in the nullish lesson. Either way, pick one convention per codebase.`
            ],
            analogy: `A reception desk that treats "left the field blank" and "wrote N/A" as the same situation: nobody gave us a middle name. Both get the same form letter. A person who wrote a single space is a different case, and the desk should not confuse them.`,
            code: `function describeMiddleName(middleName) {
  if (middleName == null) return 'no middle name on file';
  return 'middle name: ' + middleName;
}

console.log(describeMiddleName(undefined));
console.log(describeMiddleName(null));
console.log(describeMiddleName(''));
console.log(describeMiddleName('Marie'));`,
            output: `no middle name on file
no middle name on file
middle name:
middle name: Marie`,
            note: `The empty string case prints "middle name: " with nothing after it. == null does not treat an empty string as missing.`
          }
        ]
      },
      {
        heading: `2. Relational operators: <, >, <=, >=`,
        paragraphs: [
          `The relational operators ask about order. They accept two operands, convert them, and return a boolean. If both sides are strings, JavaScript compares them one UTF-16 code unit at a time, dictionary style but by code number, not by language rules. Otherwise both sides become numbers, and any comparison involving NaN is false.`,
          `There is no strict version of < or >. They always coerce, so the types you feed them matter. The sensible habit is to convert at the boundary (parse the form field into a number) and then compare values that are already the right type.`,
          `Under the hood, a <= b is not "a < b or a == b". The specification computes b < a and negates the result, which is a quirk that matters when NaN or null is involved.`
        ],
        analogy: `Sorting library cards. If every card carries a number, you compare numbers. If every card carries a title, you compare letters. The trouble starts when you try to compare a card with a title to a card with a number: you have to decide, silently, how to turn one into the other.`,
        code: `const lateFeePerDay = 0.5;
const daysOverdue = 12;

console.log(daysOverdue > 10);
console.log(daysOverdue >= 12);
console.log('12' > 10);                       // string converted to a number
console.log(lateFeePerDay * daysOverdue <= 6);`,
        output: `true
true
true
true`,
        note: `'12' > 10 returning true is convenient and also the reason bugs hide. Convert early so the comparison states its types openly.`,
        mistakes: [
          `Chaining comparisons like 0 < score < 100. It parses as (0 < score) < 100, which compares a boolean to 100, so it is true for almost every score. Write two comparisons joined with &&.`,
          `Comparing numbers that came from an input as strings. '9' > '10' is true, because the characters are compared and '9' comes after '1'.`,
          `Expecting <= to be false for null in cases like null <= 0. It is true, which surprises people who think null is "nothing".`
        ],
        subsections: [
          {
            heading: `2.1 Strings compare by character code`,
            paragraphs: [
              `When both operands are strings, the first differing character decides. Uppercase letters have smaller codes than lowercase ones, so 'Zebra' sorts before 'apple'. Digits inside a string are characters, not numbers, which is why '10' is smaller than '9'.`,
              `For human-facing ordering (names, titles, anything with accents), use localeCompare, which follows language rules. The relational operators are for machines.`
            ],
            analogy: `A filing cabinet organised by the first letter you see, not by meaning. Folder "10 Tax returns" lands before "9 Tax returns" because the cabinet looks at "1" and "9" and never reads the rest as a number.`,
            code: `console.log('10' < '9');
console.log(Number('10') < Number('9'));
console.log('apple' < 'banana');
console.log('Zebra' < 'apple');
console.log('a' < 'B');`,
            output: `true
false
true
true
false`,
            note: `If a sort looks right with lowercase data and wrong the moment a capital letter appears, this is why.`
          },
          {
            heading: `2.2 Mixed types, null, undefined and BigInt`,
            paragraphs: [
              `If one side is not a string, the other is converted to a number. null becomes 0, undefined becomes NaN, and a non-numeric string becomes NaN. That gives the famous result that null >= 0 is true while null > 0 and null == 0 are both false: the relational operators convert, the equality operator does not.`,
              `BigInt is the friendly exception. A BigInt can be compared with a number using the relational operators and loose equality, and the comparison is mathematically exact. Strict equality still says false because the types differ.`
            ],
            analogy: `A cashier who treats an empty wallet slot as zero dollars when asked "do you have at least nothing?", yet will not say the slot "equals" zero dollars when asked directly. Two questions, two different answers.`,
            code: `console.log(null >= 0, null > 0, null == 0);
console.log(undefined >= 0, undefined == 0);
console.log(10n > 9, 10n == 10, 10n === 10);
console.log('abc' < 5, 'abc' > 5);`,
            output: `true false false
false false
true true false
false false`,
            note: `Any comparison with NaN is false in both directions, so 'abc' < 5 and 'abc' > 5 can both be false. Do not treat "not greater" as "less".`
          }
        ]
      },
      {
        heading: `3. NaN, negative zero and Object.is`,
        paragraphs: [
          `NaN is the one value in JavaScript that is not equal to itself. Every comparison involving NaN, including NaN === NaN, is false. This is inherited from the floating-point standard, and it is the reason you cannot test for NaN with an equality operator.`,
          `Object.is(a, b) is a third kind of equality. It behaves like === except that Object.is(NaN, NaN) is true and Object.is(0, -0) is false. Number.isNaN is the readable way to test specifically for NaN, and it does not coerce the way the old global isNaN does. Array.prototype.includes uses the same "same-value-zero" idea, so [NaN].includes(NaN) is true, while indexOf uses ===.`
        ],
        analogy: `A weather station whose sensor broke and returns "no reading". Two broken readings are not "equal temperatures", so the logbook never says one broken reading matches another. To find broken entries you need a dedicated "is this reading missing?" check rather than comparing.`,
        code: `const reading = Number('n/a');

console.log(reading === NaN);
console.log(Number.isNaN(reading));
console.log(Object.is(reading, NaN));
console.log([NaN].includes(NaN), [NaN].indexOf(NaN));`,
        output: `false
true
true
true -1`,
        note: `Prefer Number.isNaN over the global isNaN. isNaN('hello') is true because it converts the string first, even though 'hello' is not the NaN value.`,
        mistakes: [
          `Writing if (value === NaN). It is always false and never throws, so the bug can ship unnoticed.`,
          `Using the global isNaN on user input: isNaN('') is false because '' converts to 0, so an empty field passes as a number.`,
          `Filtering NaN out of an array with indexOf. It returns -1 for NaN, so use includes or Number.isNaN.`
        ],
        subsections: [
          {
            heading: `3.1 Negative zero and what Object.is notices`,
            paragraphs: [
              `JavaScript numbers keep a sign on zero. Dividing a negative number by Infinity, or multiplying zero by a negative, produces -0. For almost every purpose -0 behaves like 0: 0 === -0 is true, and it prints as 0 when stringified.`,
              `You only notice it with Object.is, division (1 / -0 is -Infinity) and Math.sign. It matters in animation, physics and charts, where the direction of "zero" can flip something visually. In business code you can usually ignore it.`
            ],
            analogy: `A thermometer that reads exactly zero but remembers it just fell from above. The display says 0 either way, though a weather model might care which way it was heading.`,
            code: `const refund = -0;

console.log(refund === 0, Object.is(refund, 0), Object.is(refund, -0));
console.log(1 / refund, String(refund), JSON.stringify(refund));
console.log(Math.sign(refund));`,
            output: `true false true
-Infinity 0 0
-0`,
            note: `console.log shows -0 for a negative zero, but String and JSON hide the sign. Do not be thrown when a log shows -0.`
          },
          {
            heading: `3.2 Objects compare by identity, not by content`,
            paragraphs: [
              `For objects, arrays and functions, === asks whether both sides are the very same object in memory. Two objects with identical contents are still two objects, so a === b is false. Assigning an object to another variable copies the reference, not the object.`,
              `To compare contents you must write a function for the fields you care about, serialize both with JSON.stringify when key order is predictable, or use a library for deep equality. Each approach has costs: JSON.stringify drops undefined and functions and depends on key order, and a hand-written comparison must be kept in sync with the shape.`
            ],
            analogy: `Two paperback copies of the same novel have the same words, yet they are different physical books. If I ask "is this the book I lent you?", the answer depends on the physical object, not on the text printed in it.`,
            code: `const first = { isbn: '978-1', copies: 2 };
const second = { isbn: '978-1', copies: 2 };
const alias = first;

console.log(first === second, first === alias);

function sameBook(x, y) {
  return x.isbn === y.isbn && x.copies === y.copies;
}
console.log(sameBook(first, second));
console.log(JSON.stringify(first) === JSON.stringify(second));
console.log(structuredClone(first) === first);`,
            output: `false true
true
true
false`,
            note: `A copy made with spread or structuredClone is a new object, so it will never be === to the original. Compare fields, or compare ids.`
          }
        ]
      },
      {
        heading: `4. Writing sort comparators that really sort`,
        paragraphs: [
          `Array.prototype.sort needs to know the order of two items. By default it converts everything to strings and compares them, which is why numbers sort wrongly out of the box. To change the rule you pass a comparator: a function (a, b) that returns a negative number if a should come first, a positive number if b should come first, and zero if they tie.`,
          `A comparator is a three-way comparison, not a yes/no question. Returning a boolean is a classic mistake: true becomes 1, false becomes 0, and the function never says "a goes first", so the result depends on the engine's sorting algorithm. Modern engines use a stable sort (equal items keep their original order), which makes multi-step sorting predictable.`,
          `sort mutates the array in place. If the data belongs to somebody else, sort a copy: [...marks].sort(...), or toSorted in runtimes that have it.`
        ],
        analogy: `A teacher lining up students by height. She does not ask "is Asha taller?" and wait for a yes. She compares two kids at a time and waves one forward, the other back, or says "you two stay as you are". A comparator is that wave.`,
        code: `const marks = [92, 8, 75, 100, 41];

console.log([...marks].sort());                // default: compares as text
console.log([...marks].sort((a, b) => a - b)); // ascending
console.log([...marks].sort((a, b) => b - a)); // descending`,
        output: `[ 100, 41, 75, 8, 92 ]
[ 8, 41, 75, 92, 100 ]
[ 100, 92, 75, 41, 8 ]`,
        note: `a - b is fine for finite numbers. If the data may contain NaN, Infinity minus Infinity, or huge values, write an explicit comparison.`,
        mistakes: [
          `Calling sort() on numbers with no comparator. [8, 100].sort() returns [100, 8].`,
          `Returning a boolean such as (a, b) => a > b. It never returns a negative number, so the order is not reliable.`,
          `Sorting the array you got from props, state or a shared module without copying it first, which mutates data other code depends on.`
        ],
        subsections: [
          {
            heading: `4.1 The boolean comparator trap`,
            paragraphs: [
              `The boolean mistake is dangerous because it sometimes works. The result depends on how the engine's algorithm happens to call the comparator, so the code may pass your test on a small array and fail on a bigger one, or in a different runtime.`,
              `The fix is mechanical: return a number from every path. For anything beyond numbers, return -1, 1 or 0 explicitly.`
            ],
            analogy: `Asking a referee only "was that a foul?" with no way to say "no, play on". Without the third answer the game cannot reach a stable result.`,
            code: `const prices = [30, 5, 18, 12];

// Wrong way: returns true/false, never a negative number
const wrong = [...prices].sort((a, b) => a > b);

// Right way: returns negative, positive or zero
const right = [...prices].sort((a, b) => (a > b ? 1 : a < b ? -1 : 0));

console.log(right);
console.log(wrong.length === right.length);`,
            output: `[ 5, 12, 18, 30 ]
true`,
            note: `The "wrong" array may come out sorted by accident in your engine. That is exactly why the bug survives code review.`
          },
          {
            heading: `4.2 Sorting by several fields and by text`,
            paragraphs: [
              `To sort by more than one field, compare the first field and use || to fall through to the next field only when the first comparison returns 0. A difference of 0 is falsy, so the second comparison runs only on ties.`,
              `For text meant for people, call a.localeCompare(b). It handles accents and case in a language-aware way and returns the negative, zero or positive number a comparator needs. Intl.Collator is the faster option when you sort large lists.`
            ],
            analogy: `A leaderboard for a quiz night. Highest score first; if two teams tie, the one whose name comes first alphabetically goes above. You consult the second rule only when the first one cannot decide.`,
            code: `const students = [
  { name: 'Zoe', marks: 81 },
  { name: 'Anil', marks: 94 },
  { name: 'Elena', marks: 94 },
  { name: 'Maya', marks: 88 },
];

students.sort((x, y) => y.marks - x.marks || x.name.localeCompare(y.name));
console.log(students.map(s => s.name + ':' + s.marks).join(', '));`,
            output: `Anil:94, Elena:94, Maya:88, Zoe:81`,
            note: `The || chain works because 0 is falsy. If a comparison can return NaN, that is falsy too, so guard your data first.`
          }
        ]
      },
      {
        heading: `5. Comparing dates, decimals and version strings`,
        paragraphs: [
          `Real data is rarely plain numbers. Dates are objects, money has fractional parts, and version labels are strings made of numbers. Each of these breaks naive comparison in its own way, and each has a standard fix: convert to a comparable primitive first.`,
          `A Date compared with < or > works, because the operators convert it to a timestamp in milliseconds. But === and == compare object identity, so two Dates for the same moment are not equal. Call getTime() (or valueOf) on both sides and compare the numbers.`,
          `A useful habit across all three cases is to name the question. A function called isOverdue(loan, today) hides the conversion in one place and reads like the rule it implements.`
        ],
        analogy: `A library desk that needs to know whether a book is late. The clerk does not compare the "look" of two calendar pages; she compares day numbers. Whatever the form the data arrives in, you reduce it to the thing that can be compared.`,
        code: `const checkout = new Date('2025-03-10T09:00:00Z');
const sameMoment = new Date('2025-03-10T09:00:00Z');

console.log(checkout === sameMoment);
console.log(checkout == sameMoment);
console.log(checkout.getTime() === sameMoment.getTime());
console.log(checkout <= sameMoment, checkout >= sameMoment);

const isOverdue = (dueDate, today) => today.getTime() > dueDate.getTime();
console.log(isOverdue(checkout, new Date('2025-03-24T00:00:00Z')));`,
        output: `false
false
true
true true
true`,
        note: `<= and >= on two Dates are true for the same moment, while == is false. That asymmetry confuses people who check equality with <= && >= and then also with ==.`,
        mistakes: [
          `Comparing Date objects with === and wondering why identical dates are never equal.`,
          `Comparing date strings like '03/10/2025' with <. They compare as text, so the month goes first and the year barely matters. Use ISO strings (2025-03-10) or timestamps.`,
          `Comparing an invalid date. new Date('oops').getTime() is NaN, and every comparison with NaN is false.`
        ],
        subsections: [
          {
            heading: `5.1 Decimals and the 0.1 + 0.2 problem`,
            paragraphs: [
              `Floating-point numbers store most decimals approximately, so 0.1 + 0.2 is 0.30000000000000004. Comparing that to 0.3 with === is false even though a person would call them equal.`,
              `There are two sane options. Work in the smallest unit (cents instead of dollars) with integers, or compare with a tolerance. Use a tolerance that fits your scale: Number.EPSILON works around values near 1, but a fixed small epsilon is a poor fit for very large or very small numbers.`
            ],
            analogy: `Measuring a plank with a tape marked in millimetres. Two cuts that are "the same length" will differ by a hair, so the carpenter says "close enough" rather than demanding perfect equality.`,
            code: `const total = 0.1 + 0.2;
console.log(total === 0.3, total);

const nearlyEqual = (a, b, tolerance = 1e-9) => Math.abs(a - b) < tolerance;
console.log(nearlyEqual(total, 0.3));

const cents = Math.round(total * 100);
console.log(cents === 30);`,
            output: `false 0.30000000000000004
true
true`,
            note: `Round only at the edge where you need to compare or display. Rounding in the middle of a calculation spreads small errors around.`
          },
          {
            heading: `5.2 Version strings need a real comparator`,
            paragraphs: [
              `Versions like 1.10.0 and 1.9.0 are not numbers and not ordinary text. As text, '1.10.0' is less than '1.9.0' because '1' comes before '9'. As a number it is not even valid. You have to split the string into parts and compare part by part as numbers.`,
              `The helper below treats missing parts as 0, so '2.0' and '2.0.0' tie. For real-world version ranges with pre-release tags, use a maintained package; this lesson only needs the idea of converting to a comparable shape first.`
            ],
            analogy: `Floor numbers in a building where rooms are labelled 1.10 and 1.9, meaning floor one, room ten and room nine. Nobody thinks room nine is after room ten, because they read each part as its own number.`,
            code: `function compareVersions(a, b) {
  const partsA = a.split('.').map(Number);
  const partsB = b.split('.').map(Number);
  for (let i = 0; i < Math.max(partsA.length, partsB.length); i++) {
    const diff = (partsA[i] ?? 0) - (partsB[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

console.log('1.10.0' > '1.9.0');
console.log(compareVersions('1.10.0', '1.9.0') > 0);
console.log(compareVersions('2.0', '2.0.0'));
console.log(['1.10.0', '1.2.0', '1.9.5'].sort(compareVersions));`,
            output: `false
true
0
[ '1.2.0', '1.9.5', '1.10.0' ]`,
            note: `localeCompare with the numeric option ('1.10'.localeCompare('1.9', undefined, { numeric: true })) is a quick alternative for simple dotted numbers.`
          }
        ]
      }
    ],
    challenge: `A bookshop lists products as { title, price, inStock }. Sort them so that books in stock come first, then by price from lowest to highest, and by title alphabetically when prices tie. Do not mutate the original array.`,
    solution: `const products = [
  { title: 'Rust Notes', price: 25, inStock: false },
  { title: 'Cooking Basics', price: 18, inStock: true },
  { title: 'Atlas', price: 18, inStock: true },
  { title: 'Poetry Weekly', price: 9, inStock: true },
];

const sorted = [...products].sort(
  (a, b) =>
    Number(b.inStock) - Number(a.inStock) ||
    a.price - b.price ||
    a.title.localeCompare(b.title)
);

console.log(sorted.map(p => p.title));
// [ 'Poetry Weekly', 'Atlas', 'Cooking Basics', 'Rust Notes' ]`,
    miniProject: {
      title: `Library fines report`,
      description: [
        `Build a small report from loan records. Each loan has a due date and a return date, and one book has not been returned yet. You will compute days late, skip invalid dates safely, filter with relational operators, and sort the result by days late (largest first) and then by member name.`,
        `The project uses strict equality for the null check, Number.isNaN for invalid dates, getTime for date comparison, and a multi-field comparator.`
      ],
      code: `const loans = [
  { member: 'Priya', due: '2025-03-01', returned: '2025-03-08' },
  { member: 'Omar', due: '2025-03-05', returned: '2025-03-05' },
  { member: 'Lena', due: '2025-03-02', returned: '2025-03-12' },
  { member: 'Joel', due: '2025-03-04', returned: 'not yet' },
];

const dayMs = 24 * 60 * 60 * 1000;

function daysLate(loan) {
  const due = new Date(loan.due).getTime();
  const back = new Date(loan.returned).getTime();
  if (Number.isNaN(back)) return null;
  return Math.max(0, Math.round((back - due) / dayMs));
}

const report = loans
  .map(loan => ({ member: loan.member, late: daysLate(loan) }))
  .filter(row => row.late !== null && row.late > 0)
  .sort((a, b) => b.late - a.late || a.member.localeCompare(b.member));

report.forEach(row => {
  console.log(row.member + ': ' + row.late + ' days, fine ' + (row.late * 0.25).toFixed(2));
});
console.log('still out:', loans.filter(loan => daysLate(loan) === null).map(loan => loan.member));`,
      output: `Lena: 10 days, fine 2.50
Priya: 7 days, fine 1.75
still out: [ 'Joel' ]`
    },
    commonMistakes: [
      `Using == in application code and trusting the conversion rules to do the right thing for strings, null and booleans.`,
      `Writing value === NaN or relying on the global isNaN instead of Number.isNaN.`,
      `Calling sort() without a comparator on numbers, then wondering why 100 appears before 8.`,
      `Returning a boolean from a sort comparator instead of a negative, zero or positive number.`,
      `Comparing objects, arrays or Dates with === and expecting content comparison.`,
      `Chaining relational operators (a < b < c) as if JavaScript read them like algebra.`,
      `Comparing money or measured decimals with === after arithmetic.`,
      `Comparing version strings or date strings with < and trusting the text ordering.`
    ],
    bestPractices: [
      `Use === and !== by default, and parse input into numbers or dates before comparing.`,
      `Decide on one rule for null checks (value == null, or explicit checks) and apply it consistently.`,
      `Test for NaN with Number.isNaN and for generic sameness with Object.is when sign of zero or NaN matters.`,
      `Always supply a comparator to sort when the data is not plain text, and sort a copy of shared arrays.`,
      `Convert dates to timestamps (getTime) before comparing equality, and store ISO strings if you must keep text.`,
      `Keep money in integer cents, or compare with a tolerance that fits your scale.`,
      `Wrap non-trivial comparisons in named functions such as isOverdue so the rule is written once.`
    ],
    prerequisites: [
      `You should know the basic data types (numbers, strings, booleans, null, undefined) and how typeof reports them.`,
      `You should be comfortable with variables, arrow functions, and simple array methods such as map and filter.`,
      `Knowing what type conversion does helps, though section 1 explains the parts needed here.`
    ],
    summary: [
      `=== compares type and value; == converts first. Default to ===, and learn the one acceptable == null idiom.`,
      `Relational operators always coerce. Strings compare by character code, so '10' < '9' is true.`,
      `null >= 0 is true but null == 0 is false, because the two operator families use different algorithms.`,
      `NaN is never equal to itself. Use Number.isNaN, or Object.is when you also care about -0.`,
      `Objects compare by identity. Equal-looking objects are different unless they are the same reference.`,
      `A sort comparator returns a number, not a boolean. Chain fields with || and copy before sorting.`,
      `Dates, decimals and versions each need conversion to a comparable form before you compare them.`
    ],
    reviewQuestions: [
      {
        question: `Why does [] == false return true while [] is truthy?`,
        answer: `Truthiness (used by if) and loose equality are separate algorithms. == turns the boolean into 0, then converts the empty array to a primitive, which gives an empty string and then 0, so 0 == 0 is true. In an if statement the array is simply an object, and every object is truthy. The mismatch is a good example of why == is better avoided.`,
        code: `console.log([] == false); // true\nconsole.log(Boolean([])); // true`
      },
      {
        question: `How do you correctly test whether a value is NaN?`,
        answer: `Use Number.isNaN(value), or Object.is(value, NaN). value === NaN is always false. The global isNaN converts its argument first, so isNaN('abc') is true even though the string is not the NaN value.`
      },
      {
        question: `What is wrong with array.sort() on an array of numbers?`,
        answer: `Without a comparator, sort converts items to strings and compares those, so [10, 9, 1].sort() gives [1, 10, 9]. Pass (a, b) => a - b for ascending order.`
      },
      {
        question: `Why is null >= 0 true but null == 0 false?`,
        answer: `The relational operators convert null to 0 before comparing, so null >= 0 is 0 >= 0. The loose equality algorithm has a special rule: null is only equal to undefined, so null == 0 is false.`
      }
    ],
    faq: [
      {
        question: `Should I ever use == in JavaScript?`,
        answer: `Most style guides say no, with one common exception: value == null to match both null and undefined. Everywhere else, === avoids hidden conversion and makes the code easier to read.`
      },
      {
        question: `How do I compare two objects in JavaScript?`,
        answer: `=== compares references, so two separate objects are never equal. Compare the specific fields you care about, compare ids, or use a deep-equality helper. JSON.stringify works for plain data with stable key order but loses undefined values and functions.`
      },
      {
        question: `Why does 0.1 + 0.2 === 0.3 return false?`,
        answer: `Binary floating point cannot store 0.1 or 0.2 exactly, so the sum is 0.30000000000000004. Compare with a small tolerance, or keep money in whole cents.`,
        code: `console.log(0.1 + 0.2 === 0.3); // false\nconsole.log(Math.abs(0.1 + 0.2 - 0.3) < Number.EPSILON); // true`
      },
      {
        question: `How do I sort strings with accents or mixed case correctly?`,
        answer: `Use localeCompare or Intl.Collator in the comparator. The plain < operator compares character codes, so uppercase letters and accented letters land in surprising places.`
      }
    ],
    furtherReading: [
      { label: `MDN: Equality comparisons and sameness`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Equality_comparisons_and_sameness` },
      { label: `MDN: Array.prototype.sort()`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort` },
      { label: `MDN: Object.is()`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/is` },
      { label: `ECMAScript specification: IsLooselyEqual`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `Type conversions`, path: `/javascript/v1/fundamentals/type-conversions` },
      { label: `Conditional branching`, path: `/javascript/v1/fundamentals/conditional-branching` },
      { label: `Logical operators`, path: `/javascript/v1/fundamentals/logical-operators` },
      { label: `Nullish coalescing`, path: `/javascript/v1/fundamentals/nullish` }
    ],
    metaTitle: `JavaScript Comparison Operators: == vs === | Learnbyte`,
    metaDescription: `Learn JavaScript comparison operators and equality: == vs ===, string and number ordering, NaN, object identity, sort comparators, dates and decimals.`,
    keywords: [`javascript comparison operators`, `== vs ===`, `javascript equality`, `NaN comparison`, `javascript sort comparator`, `compare dates javascript`],
    level: `beginner`,
    readTime: 16
  },
  conditionals: {
    title: `JavaScript if, else and the Ternary Operator: Conditional Branching`,
    subtitle: `Decide what your code does next, and keep those decisions readable as the rules pile up.`,
    introduction: [
      `A program that always does the same thing is a calculator with one button. Real software has to react: charge a different parking fee after two hours, refuse a withdrawal when the balance is too low, show "sold out" instead of "add to cart". Conditional branching in JavaScript is how you express those reactions, mainly with if, else if, else and the ternary operator.`,
      `The syntax takes ten minutes to learn. The hard part is everything around it: knowing exactly which values count as true, ordering branches so none of them is unreachable, keeping nesting shallow, and not letting a clever one-liner replace a clear rule. This lesson goes from the first if statement to guard clauses, lookup tables and the truthiness mistakes that bite real projects.`
    ],
    sections: [
      {
        heading: `1. if, else if and else`,
        paragraphs: [
          `An if statement evaluates an expression in parentheses. If the result is truthy, the block runs. If you add an else, that block runs instead when the result is falsy. Chain more conditions with else if, and JavaScript tests them from top to bottom, stopping at the first one that passes.`,
          `The condition does not have to be a boolean. JavaScript converts whatever you write to true or false using its truthiness rules (more on those in 1.1). Internally the engine evaluates the expression, applies the ToBoolean conversion, and jumps to the matching block. Only one branch of an if/else if/else chain ever runs.`,
          `Always use braces, even for a single line. The syntax allows you to skip them, and that is exactly how bugs like the one in 1.2 sneak in.`
        ],
        analogy: `A parking-lot attendant works down a short checklist. Under an hour: free. Otherwise, did the driver get a validation stamp? Cheap rate. Otherwise, full price per hour. She stops at the first rule that fits and does not keep checking the rest.`,
        code: `const hoursParked = 3;
const hasValidation = false;
let fee;

if (hoursParked <= 1) {
  fee = 0;
} else if (hasValidation) {
  fee = 2;
} else {
  fee = hoursParked * 4;
}

console.log('fee:', fee);`,
        output: `fee: 12`,
        note: `else if is not a separate keyword. It is an else whose body is another if statement. That is why chains can be as long as you like, and why every branch after the first match is skipped.`,
        mistakes: [
          `Writing a single = inside the condition: if (status = 'paid'). This assigns instead of comparing, and the branch always runs because the assigned string is truthy.`,
          `Putting a semicolon right after the parentheses, as in if (isReady); { ... }. The if controls an empty statement and the block below it runs every time.`,
          `Declaring a variable with let inside one branch and using it after the chain. It only exists inside its block.`
        ],
        subsections: [
          {
            heading: `1.1 Truthy and falsy values`,
            paragraphs: [
              `JavaScript has exactly eight falsy values: false, 0, -0, 0n (the BigInt zero), the empty string, null, undefined and NaN. Everything else is truthy, including things that look empty or negative: '0', 'false', ' ', [], {} and -1.`,
              `Memorise the list rather than the vibe. Beginners tend to guess "empty things are falsy", and that is correct for strings but wrong for arrays and objects.`
            ],
            analogy: `A nightclub doorman who only turns away eight kinds of guests. Everyone else, even someone carrying an empty bag or wearing a "not a guest" badge, gets in. The doorman does not read the badge.`,
            code: `const samples = [false, 0, -0, 0n, '', null, undefined, NaN];

for (const sample of samples) {
  console.log(Boolean(sample), typeof sample);
}
console.log(Boolean('0'), Boolean('false'), Boolean([]), Boolean({}), Boolean(' '));`,
            output: `false boolean
false number
false number
false bigint
false string
false object
false undefined
false number
true true true true true`,
            note: `typeof null is 'object', a historical quirk. null is still falsy.`
          },
          {
            heading: `1.2 Why braces matter`,
            paragraphs: [
              `Without braces, an if controls only the very next statement. Indentation is for humans, and the engine ignores it. A second line that you indent to look like part of the branch will run unconditionally.`,
              `This bites people when they add a debugging line or a second action under a brace-less if. The fix is free: always write the braces, and let a formatter keep the layout honest.`
            ],
            analogy: `A sign on a door that says "Staff only: knock first. Then wait here." The part after the full stop is no longer part of the rule, and visitors cheerfully wait where they should not.`,
            code: `const stock = 0;

// Wrong way: indentation lies, only the first line belongs to the if
if (stock > 0)
  console.log('reserve item');
  console.log('print shipping label');

// Right way: the braces decide, not the indentation
if (stock > 0) {
  console.log('reserve item');
  console.log('print shipping label');
} else {
  console.log('add to waitlist');
}`,
            output: `print shipping label
add to waitlist`,
            note: `The first block prints a shipping label for an item that is out of stock. A linter rule such as curly catches this before it reaches production.`
          }
        ]
      },
      {
        heading: `2. Ordering branches and using guard clauses`,
        paragraphs: [
          `In a chain, order is logic. The first matching condition wins, so a broad rule placed above a narrow one swallows it. A reliable habit is to go from the most specific or most restrictive case down to the general one, and finish with a plain else or a final return.`,
          `Order also helps you cut nesting. A guard clause is an early return (or throw) at the top of a function that handles the invalid or unusual case and leaves the rest of the function for the main path. You end up with flat code in which each line tells you what is now guaranteed.`,
          `Under the hood nothing special happens: return exits the function, so the lines after it simply never run for that case. The benefit is purely for the reader.`
        ],
        analogy: `A school gate. The guard checks the easy things first: wrong day, no ID, visitor not on the list. Once you have passed those checks, nobody asks again. Compare that to a gate where every rule is nested inside the previous one and nobody remembers which question they are on.`,
        code: `function gradeFor(marks) {
  if (marks >= 90) return 'A';
  if (marks >= 75) return 'B';
  if (marks >= 50) return 'C';
  return 'F';
}

console.log([95, 80, 50, 49].map(gradeFor));`,
        output: `[ 'A', 'B', 'C', 'F' ]`,
        note: `Notice there is no else. Each return ends the function, so the next if only runs when the previous condition failed. This reads cleanly for short chains.`,
        mistakes: [
          `Testing the broad range first (marks >= 50 before marks >= 90), which makes the upper grades unreachable.`,
          `Forgetting a final fallback, so the function silently returns undefined for input you did not expect.`,
          `Nesting five levels deep to avoid early returns. If you need to scroll right to read it, flatten it.`
        ],
        subsections: [
          {
            heading: `2.1 Overlapping ranges and unreachable branches`,
            paragraphs: [
              `When two conditions can both be true for the same input, the earlier one shadows the later one. The code still runs without errors; it just does not do what you intended, and no test will flag the dead branch unless you cover that input.`,
              `Write the narrowest condition first, or make the conditions mutually exclusive with explicit bounds. When you review a chain, read it as "if this fails, then ...": every line is only reachable when everything above it was false.`
            ],
            analogy: `A cinema offering "senior price over 60" and "group price for 10 or more". A group of twelve pensioners holds both tickets. Whichever rule the cashier checks first is the price they pay, so the poster should say which comes first.`,
            code: `// Wrong way: the 100 rule can never be reached
function discountWrong(total, isMember) {
  if (total > 50) return 5;
  else if (total > 100) return 10;
  else if (isMember) return 3;
  return 0;
}

// Right way: most specific first
function discount(total, isMember) {
  if (total > 100) return 10;
  if (total > 50) return 5;
  if (isMember) return 3;
  return 0;
}

console.log(discountWrong(120, false), discount(120, false), discount(20, true));`,
            output: `5 10 3`,
            note: `A total above 100 is also above 50, so the second branch of the wrong version is dead code. No error message will ever tell you.`
          },
          {
            heading: `2.2 Guard clauses in practice`,
            paragraphs: [
              `Take a wallet withdrawal. There are three ways it can be refused, and one way it succeeds. Putting the refusals at the top means the success path is the last few lines, with no indentation to track.`,
              `Return early with a clear message or throw an Error, depending on whether the caller is expected to handle the failure. Return values suit small helpers; exceptions suit things that should not happen.`
            ],
            analogy: `Airport security before the boarding gate. Passport, bag scan, boarding pass: three checks that each send you away if you fail. By the time you reach the plane, you do not need to prove anything again.`,
            code: `function withdraw(wallet, amount) {
  if (!Number.isFinite(amount) || amount <= 0) return 'invalid amount';
  if (wallet.frozen) return 'wallet frozen';
  if (amount > wallet.balance) return 'insufficient funds';

  wallet.balance -= amount;
  return 'ok, balance ' + wallet.balance;
}

const wallet = { balance: 100, frozen: false };
console.log(withdraw(wallet, -5));
console.log(withdraw(wallet, 150));
console.log(withdraw(wallet, 40));
console.log(withdraw({ balance: 10, frozen: true }, 5));`,
            output: `invalid amount
insufficient funds
ok, balance 60
wallet frozen`,
            note: `Check the amount first. If you test wallet.frozen first, a caller passing garbage gets a misleading message about the wallet.`
          }
        ]
      },
      {
        heading: `3. The conditional (ternary) operator`,
        paragraphs: [
          `The ternary operator condition ? valueIfTrue : valueIfFalse is an expression, not a statement. It produces a value, so it fits places where an if cannot go: inside a template, as a function argument, in an object literal, or on the right of an assignment.`,
          `Only the chosen branch is evaluated. If the condition is truthy, the second operand is evaluated and the third is skipped, so a function call in the unused branch never runs. It has low precedence, just above assignment, which is the source of a classic mistake (see 3.2).`,
          `Use it when you are choosing between two values. Use if when you are choosing between two actions.`
        ],
        analogy: `A vending machine label that reads "price: 1 coin for a single, 2 coins for a double". You are not performing a procedure, you are reading off one value or the other depending on what you pressed.`,
        code: `const itemsInCart = 3;

const label = itemsInCart === 1 ? '1 item' : itemsInCart + ' items';
const shipping = itemsInCart >= 3 ? 0 : 4.99;

console.log(label);
console.log(shipping);`,
        output: `3 items
0`,
        note: `If both branches are booleans, you probably do not need a ternary: write isAdult = age >= 18, not age >= 18 ? true : false.`,
        mistakes: [
          `Using a ternary for side effects, like ok ? save() : showError(). It works, but an if/else says what you mean and survives a refactor.`,
          `Returning true and false from a ternary whose condition is already a boolean.`,
          `Forgetting the else part. condition ? 'yes' alone is a SyntaxError: Unexpected token.`
        ],
        subsections: [
          {
            heading: `3.1 Nested ternaries and readability`,
            paragraphs: [
              `Chaining ternaries works because the third operand can be another ternary, and it parses right to left as you would expect. It also becomes unreadable fast. Once you have three or more outcomes, an if chain or a lookup table is the kinder choice.`,
              `If you keep a chain, format it with each condition on its own line. The minimum rule: a person should be able to read it top to bottom without counting colons.`
            ],
            analogy: `Directions given as "turn left if the shop is open, otherwise right if the road is dry, otherwise straight if you have a map". Each extra "otherwise" makes the instruction harder to follow out loud, even though it is technically complete.`,
            code: `const temperature = 31;

const crowded = temperature > 35 ? 'stay inside' : temperature > 25 ? 'wear a hat' : temperature > 10 ? 'light jacket' : 'coat';

function adviceFor(t) {
  if (t > 35) return 'stay inside';
  if (t > 25) return 'wear a hat';
  if (t > 10) return 'light jacket';
  return 'coat';
}

console.log(crowded, '|', adviceFor(temperature));`,
            output: `wear a hat | wear a hat`,
            note: `Same result, different effort to read. Prefer the second form once the chain needs a comment.`
          },
          {
            heading: `3.2 Precedence: the ternary needs parentheses`,
            paragraphs: [
              `The ternary has lower precedence than +, so 'Status: ' + stock > 0 ? ... is parsed as ('Status: ' + stock) > 0 ? ... . That comparison turns the string into NaN, which makes it false, and you always get the "else" value.`,
              `Whenever you mix a ternary with other operators, wrap the whole ternary in parentheses. The mistake produces no error, only a wrong message on the page.`
            ],
            analogy: `Reading "I have two plus three times four" aloud: you silently apply the usual maths order, and a listener may apply a different one. Brackets stop the argument before it starts.`,
            code: `const stock = 5;
const isVip = true;

// Wrong way: parsed as ('Status: ' + stock) > 0 ? ...
const wrong = 'Status: ' + stock > 0 ? 'available' : 'sold out';

// Right way: parentheses around the whole ternary
const right = 'Status: ' + (stock > 0 ? 'available' : 'sold out');

const ticket = { id: 7, tier: isVip ? 'gold' : 'standard' };

console.log(wrong);
console.log(right);
console.log(ticket);`,
            output: `sold out
Status: available
{ id: 7, tier: 'gold' }`,
            note: `A stock of 5 printing "sold out" is the symptom. When a ternary always takes one side, check precedence before you check your data.`
          }
        ]
      },
      {
        heading: `4. Replacing long chains with lookup tables and named rules`,
        paragraphs: [
          `When every branch of a chain does the same kind of thing (map a key to a value), an object or Map is shorter and easier to extend than twelve else-if lines. You index into the object with the key, and add a new case by adding a property.`,
          `There is one trap: object keys also include inherited properties. shippingCost['toString'] is a function, not undefined. Check with Object.hasOwn(table, key) or use a Map, so user-supplied keys cannot pick up built-in names like constructor.`,
          `The other half of readability is naming. A condition with five operators is a business rule, so give it a name.`
        ],
        analogy: `A price list pinned next to the till. The cashier does not walk through "if it is a tea, charge 2; otherwise if it is a coffee, charge 3". She looks up the item on the list, and when the café adds a new drink, only the list changes.`,
        code: `const shippingCost = { standard: 4, express: 12, pickup: 0 };

function costFor(method) {
  return Object.hasOwn(shippingCost, method) ? shippingCost[method] : null;
}

console.log(costFor('express'), costFor('pickup'), costFor('drone'), costFor('toString'));`,
        output: `12 0 null null`,
        note: `The switch statement has its own lesson, and is a fine fit when branches run different code rather than just produce values.`,
        mistakes: [
          `Using a plain object as a lookup with untrusted keys, and getting inherited properties such as toString back.`,
          `Using the truthiness of the looked-up value to detect a missing key. A price of 0 (pickup) is falsy and would be treated as missing.`,
          `Hiding a table far from the function that uses it, so changes to one are forgotten in the other.`
        ],
        subsections: [
          {
            heading: `4.1 Tables of functions`,
            paragraphs: [
              `The table can hold behaviour as well as data. Map each transaction type to a small function, then look up and call the handler. A missing key is explicit: you decide what to do, instead of falling off the end of an if chain.`,
              `This is a light form of the strategy pattern. It keeps each rule isolated and easy to test, and makes the list of supported types visible in one place.`
            ],
            analogy: `A switchboard with labelled plugs. An incoming call says "deposit", and the operator plugs into the deposit socket. If the label does not exist, she tells the caller straight away rather than guessing.`,
            code: `const handlers = {
  deposit: (balance, amount) => balance + amount,
  withdraw: (balance, amount) => balance - amount,
};

function applyTransaction(balance, type, amount) {
  const handler = Object.hasOwn(handlers, type) ? handlers[type] : null;
  if (!handler) throw new Error('unknown transaction: ' + type);
  return handler(balance, amount);
}

console.log(applyTransaction(100, 'deposit', 25));
try {
  applyTransaction(100, 'refund', 5);
} catch (error) {
  console.log(error.message);
}`,
            output: `125
unknown transaction: refund`,
            note: `Without the hasOwn check, applyTransaction(100, 'toString', 1) would find the inherited toString function and run it instead of reporting an error.`
          },
          {
            heading: `4.2 Naming complex conditions`,
            paragraphs: [
              `A condition like !user.banned && (user.age >= 18 || user.hasParentConsent) is a rule about who may book a ticket. Wrap it in a function with that name, and pull out the pieces that deserve names too. Now the if statement reads like English and the rule lives in exactly one place.`,
              `Parenthesise mixed && and || even when you know the precedence. Teammates read faster than they parse.`
            ],
            analogy: `A club's membership rules printed on a card: "Adults, or minors with a signed form, unless suspended." The doorman uses the card, and does not re-derive the policy from scratch each night.`,
            code: `const user = { age: 17, hasParentConsent: true, banned: false };

const isAdult = u => u.age >= 18;
const canBookTicket = u => !u.banned && (isAdult(u) || u.hasParentConsent);

console.log(canBookTicket(user));
console.log(canBookTicket({ ...user, hasParentConsent: false }));
console.log(canBookTicket({ ...user, banned: true }));`,
            output: `true
false
false`,
            note: `Test the rule function on its own with a handful of inputs. It is much easier than testing the whole page that calls it.`
          }
        ]
      },
      {
        heading: `5. Truthiness pitfalls with real data`,
        paragraphs: [
          `Using the value itself as the condition (if (qty)) is short and works for the common case. It also treats a legitimate zero, an empty string, or false as "missing", and real data has all three. This is the single most common source of subtle bugs in conditions.`,
          `Choose the check that matches the question. "Was anything supplied?" is value != null or an explicit comparison to undefined. "Is it a usable non-empty string?" is typeof value === 'string' && value.trim() !== ''. "Does the list have items?" is list.length > 0. A bare if (value) is the right check only when every falsy value means "no".`
        ],
        analogy: `A pharmacy counter that treats "0 tablets prescribed" the same as "prescription lost". One means the doctor decided on no medication, the other means someone must look for the paper. Collapsing them into "nothing here" loses information that matters.`,
        code: `function showQuantity(qty) {
  if (qty) return 'qty: ' + qty;          // wrong way: 0 is a real quantity
  return 'qty missing';
}

function showQuantityFixed(qty) {
  if (qty == null) return 'qty missing';  // right way: only null and undefined
  return 'qty: ' + qty;
}

console.log(showQuantity(0));
console.log(showQuantityFixed(0));
console.log(showQuantityFixed(undefined));`,
        output: `qty missing
qty: 0
qty missing`,
        note: `The nullish coalescing lesson goes further: ?? picks a default only for null and undefined, which pairs well with this kind of check.`,
        mistakes: [
          `Writing if (price) where 0 is a valid price, like a free sample.`,
          `Using if (name) to validate input. A string of spaces is truthy and passes the check.`,
          `Using if (list) to see whether an array has items. An empty array is truthy.`
        ],
        subsections: [
          {
            heading: `5.1 Whitespace-only strings`,
            paragraphs: [
              `A user who presses the space bar in a required field has entered a truthy string. If your check is only if (nickname), the form accepts a nickname that renders as nothing.`,
              `Trim first, then test. trim() returns a new string without leading and trailing whitespace, so an all-space string becomes the empty string and is falsy.`
            ],
            analogy: `A guest book where someone has signed with a single dot of ink. The page is not blank, so the clerk marks it as signed, but nobody can read who came.`,
            code: `const nickname = '   ';

console.log(Boolean(nickname));
console.log(Boolean(nickname.trim()));

function cleanNickname(raw) {
  const value = typeof raw === 'string' ? raw.trim() : '';
  return value || 'anonymous';
}
console.log(cleanNickname(nickname), cleanNickname('Dev'), cleanNickname(42));`,
            output: `true
false
anonymous Dev anonymous`,
            note: `Here || is appropriate because an empty string should fall back to a default. The logical operators lesson covers when that choice is right.`
          },
          {
            heading: `5.2 Empty arrays, objects and the string "false"`,
            paragraphs: [
              `Arrays and objects are always truthy, even empty ones. To test "has items", look at length. To test "has keys", use Object.keys(obj).length. Query strings and environment variables bring the same trap in a different form: the text 'false' is a non-empty string, so it is truthy.`,
              `Parse such values explicitly: compare with 'true', or map allowed text values to booleans in one helper.`
            ],
            analogy: `A shopping basket on a shelf. The basket exists, so a lazy clerk says "someone's shopping here", but nothing is inside it. You have to look inside to know.`,
            code: `const cart = [];
if (cart) console.log('cart object exists');
console.log(cart.length > 0 ? 'cart has items' : 'cart is empty');

const darkModeFromUrl = 'false';
if (darkModeFromUrl) console.log('the text "false" is truthy');
console.log(darkModeFromUrl === 'true');`,
            output: `cart object exists
cart is empty
the text "false" is truthy
false`,
            note: `Environment variables in Node are always strings. Treat process.env.FLAG as text and parse it, never as a boolean.`
          }
        ]
      }
    ],
    challenge: `Write shippingFee(order) for an online shop. Return an error message string if order.weightKg is not a positive number. Orders of 50 or more get free shipping. Otherwise the fee is 5 for orders up to 2 kg and 9 for heavier orders. Use a guard clause and one ternary.`,
    solution: `function shippingFee(order) {
  if (!Number.isFinite(order.weightKg) || order.weightKg <= 0) {
    return 'invalid weight';
  }
  if (order.total >= 50) return 0;
  return order.weightKg <= 2 ? 5 : 9;
}

console.log(shippingFee({ total: 60, weightKg: 3 }));  // 0
console.log(shippingFee({ total: 20, weightKg: 1.5 })); // 5
console.log(shippingFee({ total: 20, weightKg: 4 }));   // 9
console.log(shippingFee({ total: 20, weightKg: 0 }));   // invalid weight`,
    miniProject: {
      title: `Ticket price calculator`,
      description: [
        `Write priceTicket(order) for a small theatre. It must reject missing or unknown input with guard clauses, look up the base price from a table, apply child and senior discounts with an ordered if chain, give a group discount for four or more seats, apply a coupon, and label the seats with a ternary.`,
        `Run it with four orders: a plain one, a discounted group, an unknown tier and zero seats.`
      ],
      code: `const basePrices = { standard: 12, premium: 20, vip: 35 };

function priceTicket(order) {
  if (!order || typeof order !== 'object') return { error: 'no order' };
  const { tier, age, seats, coupon } = order;
  if (!Object.hasOwn(basePrices, tier)) return { error: 'unknown tier: ' + tier };
  if (!Number.isInteger(seats) || seats < 1) return { error: 'seats must be 1 or more' };

  let perSeat = basePrices[tier];
  if (age < 12) perSeat *= 0.5;
  else if (age >= 65) perSeat *= 0.8;

  let total = perSeat * seats;
  if (seats >= 4) total *= 0.9;
  if (coupon === 'WELCOME5') total -= 5;

  return {
    total: Math.max(0, Number(total.toFixed(2))),
    label: seats === 1 ? '1 seat' : seats + ' seats',
  };
}

console.log(priceTicket({ tier: 'standard', age: 30, seats: 1 }));
console.log(priceTicket({ tier: 'vip', age: 70, seats: 4, coupon: 'WELCOME5' }));
console.log(priceTicket({ tier: 'gold', age: 30, seats: 2 }));
console.log(priceTicket({ tier: 'premium', age: 8, seats: 0 }));`,
      output: `{ total: 12, label: '1 seat' }
{ total: 95.8, label: '4 seats' }
{ error: 'unknown tier: gold' }
{ error: 'seats must be 1 or more' }`
    },
    commonMistakes: [
      `Using = instead of === inside an if condition, and getting a branch that always runs.`,
      `Skipping braces on a one-line if and later adding a second line that is not actually guarded.`,
      `Putting a broad condition above a narrow one, which leaves the narrow branch unreachable.`,
      `Nesting conditions several levels deep instead of returning early.`,
      `Using if (value) when 0, an empty string or false are legitimate values.`,
      `Assuming an empty array or object is falsy, or that the string 'false' is.`,
      `Mixing a ternary with + or other operators without parentheses.`,
      `Nesting ternaries three deep and calling it concise.`
    ],
    bestPractices: [
      `Always write braces around if and else bodies, and let a formatter enforce the layout.`,
      `Order chains from most specific to most general, and end with a clear else or fallback return.`,
      `Use guard clauses to handle invalid input first so the main path is not indented.`,
      `Pick a check that matches the question: != null for "present", .length for "has items", .trim() for text.`,
      `Use the ternary for choosing a value, and an if statement for choosing an action.`,
      `Replace long key-to-value chains with an object or Map, and check keys with Object.hasOwn.`,
      `Name complicated conditions with functions such as canBookTicket so the rule exists once.`
    ],
    prerequisites: [
      `You should know how to declare variables with let and const and how to call functions.`,
      `You should understand the basic comparison operators, especially the difference between == and ===.`,
      `Some familiarity with arrays and objects helps in sections 4 and 5, but nothing advanced is needed.`
    ],
    summary: [
      `An if/else if/else chain runs at most one branch, testing conditions top to bottom.`,
      `Eight values are falsy: false, 0, -0, 0n, '', null, undefined and NaN. Everything else is truthy, including [] and {}.`,
      `Order matters: put narrow conditions before broad ones or they will never run.`,
      `Guard clauses flatten code by dealing with invalid input first.`,
      `The ternary is an expression for choosing between two values, and needs parentheses when mixed with other operators.`,
      `A lookup table beats a long chain when branches only map keys to values; check keys with Object.hasOwn.`,
      `Bare truthiness checks hide bugs with 0, '', false and whitespace; test for what you actually mean.`
    ],
    reviewQuestions: [
      {
        question: `Which values are falsy in JavaScript, and is an empty array one of them?`,
        answer: `The falsy values are false, 0, -0, 0n, the empty string, null, undefined and NaN. An empty array is not falsy, because every object is truthy. Check array.length instead.`,
        code: `if ([]) console.log('empty array is truthy');\nif (![].length) console.log('but its length is falsy');`
      },
      {
        question: `What does the ternary operator evaluate, and when is its unused branch skipped?`,
        answer: `condition ? a : b evaluates the condition and then only the chosen branch. The other operand is never evaluated, so function calls inside it do not run. It is an expression, so it can sit inside templates, arguments and object literals.`
      },
      {
        question: `Why does 'Total: ' + count > 0 ? 'yes' : 'no' always return 'no'?`,
        answer: `The ternary has lower precedence than + and >, so the condition is ('Total: ' + count) > 0. The string converts to NaN, the comparison is false, and the else value is returned. Parenthesise the ternary.`
      },
      {
        question: `When would you choose a lookup object over an if/else if chain?`,
        answer: `When each branch maps one key to one value or one function, and new cases will be added over time. Use Object.hasOwn or a Map to avoid inherited properties such as toString.`
      }
    ],
    faq: [
      {
        question: `What is the difference between if else and ternary in JavaScript?`,
        answer: `An if statement runs blocks of code and returns nothing. The ternary operator is an expression that produces one of two values, so you can assign it or embed it in other expressions. Use if for actions and the ternary for picking a value.`
      },
      {
        question: `Can I write else if in JavaScript without braces?`,
        answer: `It is legal, because else if is an else followed by another if statement. It is also error-prone once a branch grows to two lines, so always use braces.`
      },
      {
        question: `How do I check if an array is empty in JavaScript?`,
        answer: `Use array.length === 0, or array.length > 0 for "has items". Do not use if (array), since an empty array is truthy.`,
        code: `const items = [];\nconsole.log(items.length === 0); // true`
      },
      {
        question: `Is it bad to use nested ternary operators?`,
        answer: `One level is usually fine. Beyond that, readability drops quickly. Switch to an if chain, a lookup table, or a small function with early returns.`
      }
    ],
    furtherReading: [
      { label: `MDN: if...else`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/if...else` },
      { label: `MDN: Conditional (ternary) operator`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Conditional_operator` },
      { label: `MDN: Truthy`, url: `https://developer.mozilla.org/en-US/docs/Glossary/Truthy` },
      { label: `MDN: Falsy`, url: `https://developer.mozilla.org/en-US/docs/Glossary/Falsy` }
    ],
    related: [
      { label: `Comparisons and equality`, path: `/javascript/v1/fundamentals/comparisons` },
      { label: `Logical operators`, path: `/javascript/v1/fundamentals/logical-operators` },
      { label: `The switch statement`, path: `/javascript/v1/fundamentals/switch` },
      { label: `Nullish coalescing`, path: `/javascript/v1/fundamentals/nullish` }
    ],
    metaTitle: `JavaScript if else and Ternary Conditionals | Learnbyte`,
    metaDescription: `Learn JavaScript conditional branching: if, else if, else, the ternary operator, truthy and falsy values, guard clauses and lookup tables, with examples.`,
    keywords: [`javascript if else`, `javascript ternary operator`, `truthy and falsy javascript`, `conditional branching`, `javascript guard clause`, `javascript conditions`],
    level: `beginner`,
    readTime: 16
  },
  logical: {
    title: `JavaScript Logical Operators: && || ! and Short-Circuit Evaluation`,
    subtitle: `Combine conditions, pick fallback values and skip work, while knowing exactly what each operator returns.`,
    introduction: [
      `JavaScript logical operators (&&, || and !) look like the boolean algebra you meet in school. They are not quite that. && and || do not return true or false; they return one of the actual operands, and they stop evaluating as soon as the answer is known. Miss that, and you will write code that works for strings and breaks for zero.`,
      `This lesson builds up from the plain meaning of each operator to the real return values, the short-circuit rule that makes patterns like user && user.name safe, the precedence order that trips people up when && and || are mixed, and the logical assignment operators (&&=, ||= and ??=) that arrived in modern JavaScript.`,
      `Along the way you will see where the old "|| default" habit goes wrong, and where it is still the right tool.`
    ],
    sections: [
      {
        heading: `1. AND (&&): every condition must pass`,
        paragraphs: [
          `The && operator reads left to right. If the left operand is falsy, it stops and returns that operand. If the left operand is truthy, it returns the right operand. So a && b gives you either the first falsy value it meets, or the last value if everything before it was truthy.`,
          `In an if condition you only care whether the result is truthy, so && behaves like "both must be true". But the returned value is the real operand, not a converted boolean. That is why 'member' && 42 evaluates to 42.`,
          `The engine does this lazily: when the left side is falsy, the right side is never evaluated at all. That is called short-circuit evaluation, and it is what makes && useful as a guard.`
        ],
        analogy: `An airport gate with several checks in a row: passport, boarding pass, bag tag. The officer stops at the first one you cannot show. If you pass every check, the last thing the officer sees is your final document, and that is what goes on record.`,
        code: `console.log(true && 'ticket printed');
console.log(0 && 'ticket printed');
console.log('member' && 42 && 'done');
console.log('member' && '' && 'done');
console.log(null && undefined);`,
        output: `ticket printed
0
done

null`,
        note: `The fourth line prints an empty string, which shows as a blank line. && returned '' because it was the first falsy value.`,
        mistakes: [
          `Assuming a && b always returns a boolean and then comparing the result with === true. It returns an operand, so that comparison fails for 'done'.`,
          `Putting a function call with a side effect on the right and expecting it to run every time. If the left side is falsy it never runs.`,
          `Writing the cheap check last. Put the quick guard first so the expensive or risky operand is skipped.`
        ],
        subsections: [
          {
            heading: `1.1 && as a safety guard`,
            paragraphs: [
              `Reading a property of null or undefined throws a TypeError. Putting the object on the left of && stops the read when the object is missing, because null and undefined are falsy.`,
              `It is a safe pattern, with one catch: && stops at any falsy value, not just null. A property that is legitimately 0 or '' will also stop the chain. For pure "might be missing" checks, optional chaining (?.) says it more precisely.`
            ],
            analogy: `A delivery driver who checks the doorbell exists before pressing it. If there is no door, he does not try to ring the bell, and he does not crash into the wall.`,
            code: `const order = { customer: { name: 'Ravi', address: null } };

console.log(order.customer && order.customer.name);
console.log(order.customer.address && order.customer.address.city);

const missing = null;
console.log(missing && missing.name);
try {
  console.log(missing.name);
} catch (error) {
  console.log(error.message);
}`,
            output: `Ravi
null
null
Cannot read properties of null (reading 'name')`,
            note: `The second line prints null, not an error: address was null, and && returned that null without touching .city.`
          },
          {
            heading: `1.2 Running code conditionally, and when not to`,
            paragraphs: [
              `Because the right side only runs when the left side is truthy, cond && doSomething() works as a one-line if. You will see it in older code and in templating.`,
              `For statements that perform actions, a normal if is clearer and does not trigger lint warnings about unused expressions. Keep && for producing values.`
            ],
            analogy: `A light switch wired to a door sensor: the light only comes on if the door is open. It works, but a sign saying "open the door, then turn on the light" is easier for the next electrician to read.`,
            code: `const user = { role: 'admin' };
const auditLog = [];

user.role === 'admin' && auditLog.push('purge started');
user.role === 'guest' && auditLog.push('guest greeted');

console.log(auditLog);`,
            output: `[ 'purge started' ]`,
            note: `Fine in a throwaway script. In production code, write if (user.role === 'admin') { ... } and save the next reader a pause.`
          }
        ]
      },
      {
        heading: `2. OR (||): the first truthy value wins`,
        paragraphs: [
          `|| mirrors && from the other side. If the left operand is truthy, it returns that operand and ignores the right. Otherwise it returns the right operand, whatever that is. A chain of || returns the first truthy value, or the last value if none are truthy.`,
          `That makes || the classic way to supply a default: name || 'guest'. The catch is that "falsy" is wider than "missing". 0, an empty string, false and NaN will all be replaced by the default, even when they were valid data. Section 2.1 shows a concrete case.`,
          `Like &&, it is lazy. When the left side is truthy, the right side is not evaluated, so an expensive fallback only runs when needed.`
        ],
        analogy: `A cook looking for salt: the shaker on the counter, then the jar in the cupboard, then the packet in the drawer. She takes the first one she finds and stops looking. If there is none anywhere, she is left with whatever the last place held, which is nothing.`,
        code: `console.log(0 || 'default');
console.log('' || 'guest');
console.log('Asha' || 'guest');
console.log(null || undefined || 'fallback');
console.log(0 || '' || null);`,
        output: `default
guest
Asha
fallback
null`,
        note: `The last line returns null because it is the last operand and nothing before it was truthy. A chain does not invent a default for you.`,
        mistakes: [
          `Using || for a numeric default where 0 is a valid value, such as volume, retries or a delay.`,
          `Using || to default a boolean option. options.enabled || true is always true, even if the caller passes false.`,
          `Chaining || and && without parentheses and trusting your reading of the precedence.`
        ],
        subsections: [
          {
            heading: `2.1 Defaults and the zero trap`,
            paragraphs: [
              `Here is the bug in its natural habitat. A caller passes { delay: 0 } to say "no delay, please". The code options.delay || 500 sees a falsy 0 and silently replaces it with 500.`,
              `?? only substitutes for null and undefined, so zero survives. The nullish coalescing lesson covers it in full; here it is enough to know the two operators are different tools.`
            ],
            analogy: `A form with a "number of guests" box. Writing 0 means "I am coming alone". A clerk who treats 0 as "left blank" books a table for a default of four.`,
            code: `function openTab(options) {
  const wrong = options.delay || 500;    // 0 becomes 500
  const right = options.delay ?? 500;    // only null/undefined become 500
  return [wrong, right];
}

console.log(openTab({ delay: 0 }), openTab({}));`,
            output: `[ 500, 0 ] [ 500, 500 ]`,
            note: `If an empty string should also fall back (for example a blank name), || is the right operator. Choose by asking which values are invalid.`
          },
          {
            heading: `2.2 Fallback chains across sources`,
            paragraphs: [
              `Real apps get the same setting from several places: the URL, local storage, the user's profile, a built-in default. A || chain walks them in priority order and picks the first non-empty one.`,
              `If you need the same behaviour with a list that is built at runtime, Array.prototype.find(Boolean) does the same job, and you can add ?? at the end for a final default.`
            ],
            analogy: `A traveller choosing a language for a menu. First the one the waiter was just asked for, then the one the phone is set to, then the country default. The first one on the list that exists is used.`,
            code: `const fromUrl = '';
const fromStorage = null;
const fromProfile = 'fr';

const language = fromUrl || fromStorage || fromProfile || 'en';
console.log(language);

function pick(...candidates) {
  return candidates.find(Boolean) ?? 'en';
}
console.log(pick('', null, undefined));`,
            output: `fr
en`,
            note: `Order your chain from most specific to least specific. Moving the built-in default to the front would silence everything else.`
          }
        ]
      },
      {
        heading: `3. NOT (!) and converting to a boolean`,
        paragraphs: [
          `! is the only logical operator that always returns a real boolean. It converts its operand to a boolean with the truthiness rules, then flips it. !0 is true, !'hello' is false, ![] is false because an empty array is truthy.`,
          `Applying it twice (!!value) is a common idiom to convert any value to its boolean form, and it does exactly what Boolean(value) does. Pick the one your team finds more readable. ! binds tightly: it applies only to the thing directly after it, which is why !a === b is not the same as !(a === b).`
        ],
        analogy: `A "closed" sign on a shop door. It reads the real state (is anyone inside?) and tells you the opposite in plain words. Hang up two signs and you have restated the original state, but now in a yes/no form.`,
        code: `console.log(!true, !0, !'', !'hello', !null, ![]);
console.log(!!'text', !!0, !!{});
const price = 50;
console.log(!price === 0, !(price === 0));`,
        output: `false true true false true false
true false true
false true`,
        note: `!price === 0 flips price first (giving false) and then compares false to 0, which is false. Wrap the comparison in parentheses to negate the comparison itself.`,
        mistakes: [
          `Writing !x === y when you meant !(x === y). Use !== instead and skip the parentheses.`,
          `Using !! on a value and then comparing it with == to another truthy value, which mixes types again.`,
          `Stacking three or four negations in one condition. Rename the pieces so they read as positives.`
        ],
        subsections: [
          {
            heading: `3.1 !! versus Boolean()`,
            paragraphs: [
              `!!value and Boolean(value) give identical results; the second spells out the intent. In a codebase where a lot of people read the code, Boolean(value) is easier to spot in a search and harder to misread.`,
              `Remember that the converted value is only a boolean when you use ! or Boolean. a && b may still return a string or a number, and that is sometimes what you want.`
            ],
            analogy: `Turning a whole inventory sheet into a single yes/no: "do we have any stock?". You throw away the counts because the question only needs the answer.`,
            code: `const cart = { items: [] };

const hasCart = !!cart;
const hasItems = !!cart.items.length;
console.log(hasCart, hasItems, Boolean(cart.items.length) === hasItems);
console.log(typeof !!'x', typeof ('x' && 1));`,
            output: `true false true
boolean number`,
            note: `A cart with an empty items list is still a truthy object. Test the thing you care about, which here is the length.`
          },
          {
            heading: `3.2 Negating whole conditions (De Morgan)`,
            paragraphs: [
              `Two rewrite rules help you simplify negated conditions. !(a || b) is the same as !a && !b, and !(a && b) is the same as !a || !b. They are named after Augustus De Morgan, and they are handy when you want to move a not inside or outside brackets.`,
              `Prefer the form that is easiest to read aloud. "Not a member and no coupon" often reads better than "not (member or coupon)".`
            ],
            analogy: `"It is not true that you may enter if you have a pass or a guest invitation" is the same as "no pass, and no invitation". Both mean you are outside.`,
            code: `const isMember = true;
const hasCoupon = false;

console.log(!(isMember || hasCoupon), !isMember && !hasCoupon);
console.log(!(isMember && hasCoupon), !isMember || !hasCoupon);`,
            output: `false false
true true`,
            note: `When you flip between the two forms, && and || swap. Forgetting that swap is the usual error.`
          }
        ]
      },
      {
        heading: `4. Precedence, and mixing with ??`,
        paragraphs: [
          `Precedence decides how an expression with several operators is grouped. For logical operators the order is: ! first, then &&, then ||. So a || b && c means a || (b && c), exactly like multiplication before addition. Comparisons (<, ===) bind tighter than all three.`,
          `The ?? operator sits at the same low level as ||, and the language refuses to guess the grouping when you mix them. Writing a ?? b || c without parentheses is a SyntaxError. The fix is to parenthesise whichever side you mean.`,
          `The rule of thumb: when you mix && and || in a single expression, add parentheses even if the default grouping is right. They cost nothing and answer the question before a reviewer asks.`
        ],
        analogy: `A recipe saying "add flour and sugar or honey". Is it flour with either sweetener, or flour and sugar, or just honey? Written with brackets, the cook never has to phone you.`,
        code: `const isMember = true;
const hasCoupon = false;
const isWeekend = false;

console.log(isMember || hasCoupon && isWeekend);
console.log((isMember || hasCoupon) && isWeekend);
console.log(true || false && false);
console.log((true || false) && false);`,
        output: `true
false
true
false`,
        note: `Same three variables, opposite answers. Only the position of the parentheses changed.`,
        mistakes: [
          `Reading a && b || c as a && (b || c). && always binds first, so it groups as (a && b) || c.`,
          `Mixing ?? with || or && without parentheses, which fails with SyntaxError: Unexpected token '||'.`,
          `Assuming operands on the right are always evaluated. Short-circuiting can skip them, including calls with side effects.`
        ],
        subsections: [
          {
            heading: `4.1 The staff-pass bug`,
            paragraphs: [
              `A very common slip: you want "adults who have a pass or are staff", write age >= 18 && hasPass || isStaff, and let a fifteen-year-old member of staff through. Because && binds first, the staff check sits outside the age rule.`,
              `The fix is to put the alternative in parentheses so the age rule applies to both.`
            ],
            analogy: `A rule on a door: "Over 18 with a ticket or staff." A teenager in a staff t-shirt reads it as "or staff", and walks in, because the rule never said the age applies to staff too.`,
            code: `function canEnter(age, hasPass, isStaff) {
  return age >= 18 && hasPass || isStaff;      // staff of any age gets in
}

function canEnterStrict(age, hasPass, isStaff) {
  return age >= 18 && (hasPass || isStaff);    // age applies to everybody
}

console.log(canEnter(15, false, true), canEnterStrict(15, false, true));
console.log(canEnter(20, true, false), canEnterStrict(20, false, true));`,
            output: `true false
true true`,
            note: `The two functions agree on most inputs. The one input where they disagree is exactly the one a unit test will miss if you do not think of it.`
          },
          {
            heading: `4.2 Why ?? refuses to mix`,
            paragraphs: [
              `The designers decided that a ?? b || c is too ambiguous to allow. Instead of picking a grouping silently, the parser throws a SyntaxError when it sees them side by side without brackets.`,
              `That is a feature. It forces you to say whether the fallback applies before or after the truthiness check. The nullish lesson covers ?? in depth.`
            ],
            analogy: `A form that says "write your nickname or, if blank, your first name, or if that is blank too, 'guest'" is fine in one reading and confusing in another. The form asks you to put numbers in the boxes so there is only one reading.`,
            code: `try {
  new Function("return null ?? 'a' || 'b'");
} catch (error) {
  console.log(error.name);
}

console.log((null ?? 'a') || 'b');
console.log(null ?? ('a' || 'b'));`,
            output: `SyntaxError
a
a`,
            note: `We use new Function here only so the error can be caught and printed. In a normal file the same mistake stops the whole script from loading.`
          }
        ]
      },
      {
        heading: `5. Short-circuit control flow and logical assignment`,
        paragraphs: [
          `Short-circuiting is more than an optimisation: it decides whether code runs at all. In a && b, b only runs if a is truthy. In a || b, b only runs if a is falsy. Use that on purpose, with cheap checks on the left and expensive or risky ones on the right.`,
          `Modern JavaScript adds three assignment forms that apply the same lazy rule to a variable. a ||= b assigns b only when a is falsy. a &&= b assigns only when a is truthy. a ??= b assigns only when a is null or undefined. They are not the same as a = a || b, because they skip the assignment entirely when no change is needed, which matters for setters and for objects that track writes.`
        ],
        analogy: `A tidy desk rule: "put the stapler back only if it is missing". If the stapler is there, you do not even walk to the cupboard. The check decides whether any work happens.`,
        code: `const settings = { theme: '', retries: 0, debug: null, volume: 5 };

settings.theme ||= 'light';          // '' is falsy, so it is replaced
settings.retries ??= 3;              // 0 is not nullish, so it is kept
settings.debug ??= false;            // null is nullish, so it is replaced
settings.volume &&= settings.volume * 2;  // only changes truthy values

console.log(settings);`,
        output: `{ theme: 'light', retries: 0, debug: false, volume: 10 }`,
        note: `Logical assignment needs Node 15+ or a current browser. In older targets, TypeScript and Babel compile it down for you.`,
        mistakes: [
          `Using ||= for a numeric setting where 0 is valid. Use ??= instead.`,
          `Expecting the right-hand side to run every time. With the logical assignments it only runs when the left side qualifies.`,
          `Using &&= on a value that might be null, then being surprised that nothing is assigned.`
        ],
        subsections: [
          {
            heading: `5.1 Lazy initialisation with ||=`,
            paragraphs: [
              `A cache is the usual place for ||=. If a value is already stored, keep it. If not, compute it. Because the right side is skipped when the left is truthy, the expensive lookup runs at most once.`,
              `Be careful with falsy but valid cached values (an empty string, 0). If the cached result could legitimately be one of those, use ??= so you do not recompute it every time.`
            ],
            analogy: `Looking up a phone number: if it is already written on the sticky note, you do not call directory enquiries again. You only call when the note is blank.`,
            code: `let calls = 0;
const expensiveLookup = () => {
  calls++;
  return 'computed';
};

let ready = 'cached';
ready ||= expensiveLookup();

let empty = '';
empty ||= expensiveLookup();

console.log(ready, empty, calls);`,
            output: `cached computed 1`,
            note: `calls ends at 1. The lookup ran for the empty value only; the cached value never triggered it.`
          },
          {
            heading: `5.2 Seeing the evaluation order`,
            paragraphs: [
              `The easiest way to build confidence in short-circuiting is to log from the operands. A function that prints its name before returning shows you which parts of an expression actually ran.`,
              `Evaluation is always left to right, and an operand is only evaluated when the earlier ones have not already decided the result. This is also why side effects hidden in the right operand are a bad idea.`
            ],
            analogy: `A relay race: the second runner only starts if the first one passes the baton. If the first falls, the second never leaves the blocks.`,
            code: `function check(label, value) {
  console.log('evaluating', label);
  return value;
}

console.log(check('A', false) && check('B', true));
console.log(check('C', true) || check('D', false));
console.log(check('E', 0) || check('F', 'x'));`,
            output: `evaluating A
false
evaluating C
true
evaluating E
evaluating F
x`,
            note: `B and D never print. If either of them updated state, that update would silently be skipped.`
          }
        ]
      }
    ],
    challenge: `Write mergeSettings(userSettings) that returns a new object with theme defaulting to 'light' when it is missing or blank, retries defaulting to 3 only when it is null or undefined, and notifications turned off only if the user explicitly passed false. Use ||, ?? and the logical assignment operators where each fits.`,
    solution: `function mergeSettings(userSettings = {}) {
  const settings = { ...userSettings };
  settings.theme ||= 'light';
  settings.retries ??= 3;
  settings.notifications ??= true;
  return settings;
}

console.log(mergeSettings({ theme: '', retries: 0 }));
// { theme: 'light', retries: 0, notifications: true }
console.log(mergeSettings({ notifications: false }));
// { notifications: false, theme: 'light', retries: 3 }`,
    miniProject: {
      title: `Library borrowing check`,
      description: [
        `Write describeVisitor(visitor) for a library desk. It must tolerate a missing visitor, clean up the name with a || fallback, read the age safely, and decide whether the person may borrow: they must be an adult, have either a card or a staff badge, and not be banned.`,
        `The project uses && as a guard, || as a fallback, ! for the ban flag, ?? for the age, and parentheses to make the grouping explicit.`
      ],
      code: `function describeVisitor(visitor) {
  const name = (visitor && visitor.name && visitor.name.trim()) || 'guest';
  const age = visitor?.age ?? null;
  const isAdult = age !== null && age >= 18;
  const canBorrow = isAdult && (visitor.hasCard || visitor.isStaff) && !visitor.banned;
  return name + ': ' + (canBorrow ? 'may borrow' : 'cannot borrow');
}

const visitors = [
  { name: ' Mira ', age: 34, hasCard: true },
  { name: 'Tom', age: 0, hasCard: true },
  { name: '', age: 40, isStaff: true },
  { name: 'Ana', age: 29, hasCard: true, banned: true },
  null,
];

visitors.forEach(visitor => console.log(describeVisitor(visitor)));`,
      output: `Mira: may borrow
Tom: cannot borrow
guest: may borrow
Ana: cannot borrow
guest: cannot borrow`
    },
    commonMistakes: [
      `Expecting && and || to return booleans, then comparing the result with === true.`,
      `Using || for defaults when 0, false or an empty string are valid values.`,
      `Mixing && and || without parentheses and misreading the grouping.`,
      `Putting side effects in the right-hand operand and forgetting that it may never run.`,
      `Mixing ?? with || or && without brackets and hitting a SyntaxError.`,
      `Writing !a === b when !(a === b) or a !== b is what was meant.`,
      `Using && as a replacement for if when the result is not used, and hiding actions in expressions.`,
      `Using ||= with numeric or boolean options where ??= is correct.`
    ],
    bestPractices: [
      `Remember the rule: && returns the first falsy operand or the last one, || returns the first truthy operand or the last one.`,
      `Use ?? for defaults when 0, false and '' are valid, and || only when every falsy value really means "use the default".`,
      `Put cheap, safe checks on the left and expensive or risky operands on the right.`,
      `Add parentheses whenever && and || appear together.`,
      `Prefer optional chaining (?.) over a && a.b when you only need to guard against null or undefined.`,
      `Use if statements for actions and logical operators for values.`,
      `Rewrite negated conditions with De Morgan's laws when the positive form reads more clearly.`
    ],
    prerequisites: [
      `You should understand truthy and falsy values and how if statements use them.`,
      `You should know the comparison operators and the difference between == and ===.`,
      `Basic familiarity with objects and property access is enough for the examples here.`
    ],
    summary: [
      `&& returns the first falsy operand, or the last operand when all are truthy. || returns the first truthy operand, or the last.`,
      `Both are lazy: once the answer is known, the remaining operands are never evaluated.`,
      `! always returns a boolean, and !!value is the same as Boolean(value).`,
      `Precedence is ! first, then &&, then ||. Parenthesise mixed expressions anyway.`,
      `?? cannot be mixed with || or && without parentheses; the parser rejects it.`,
      `|| defaults replace every falsy value, which includes a valid 0 or ''. ?? only replaces null and undefined.`,
      `||=, &&= and ??= assign only when the left-hand side qualifies, and skip evaluating the right side otherwise.`
    ],
    reviewQuestions: [
      {
        question: `What does 'a' && 'b' || 'c' return, and what about '' && 'b' || 'c'?`,
        answer: `'a' && 'b' is 'b', which is truthy, so || returns 'b'. '' && 'b' short-circuits to '', which is falsy, so || moves on and returns 'c'. && has higher precedence, so the expression groups as ('a' && 'b') || 'c'.`,
        code: `console.log('a' && 'b' || 'c'); // 'b'\nconsole.log('' && 'b' || 'c');  // 'c'`
      },
      {
        question: `What is short-circuit evaluation and why does it matter?`,
        answer: `The right operand of && or || is only evaluated if the left one does not already decide the result. It matters for guarding against errors (user && user.name), for avoiding expensive work, and as a reason to keep side effects out of the right-hand operand.`
      },
      {
        question: `What is the difference between a || b and a ?? b?`,
        answer: `a || b returns b when a is any falsy value (0, '', false, NaN, null, undefined). a ?? b returns b only when a is null or undefined. Use ?? when zero or an empty string is meaningful data.`
      },
      {
        question: `Why does null ?? 'a' || 'b' throw a SyntaxError?`,
        answer: `The language forbids mixing ?? directly with || or && because the intended grouping is ambiguous. You have to write (null ?? 'a') || 'b' or null ?? ('a' || 'b').`
      }
    ],
    faq: [
      {
        question: `Does JavaScript && return true or false?`,
        answer: `Not necessarily. It returns one of its operands: the first falsy one, or the last one if all are truthy. Only when the operands are booleans is the result a boolean.`,
        code: `console.log(1 && 'two'); // 'two'\nconsole.log(0 && 'two'); // 0`
      },
      {
        question: `What is the difference between || and ?? in JavaScript?`,
        answer: `|| falls back for every falsy value, ?? falls back only for null and undefined. That means count ?? 10 keeps a count of 0, while count || 10 replaces it.`
      },
      {
        question: `How do I use !! in JavaScript?`,
        answer: `!!value converts a value to a boolean by negating it twice. It is equivalent to Boolean(value). It is useful when you need a real true or false, for example before storing a flag.`
      },
      {
        question: `What does ||= do in JavaScript?`,
        answer: `x ||= y assigns y to x only if x is falsy. If x is truthy, the assignment and the evaluation of y are skipped.`
      }
    ],
    furtherReading: [
      { label: `MDN: Logical AND (&&)`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Logical_AND` },
      { label: `MDN: Logical OR (||)`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Logical_OR` },
      { label: `MDN: Logical NOT (!)`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Logical_NOT` },
      { label: `MDN: Operator precedence`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Operator_precedence` }
    ],
    related: [
      { label: `Conditional branching`, path: `/javascript/v1/fundamentals/conditional-branching` },
      { label: `Nullish coalescing`, path: `/javascript/v1/fundamentals/nullish` },
      { label: `Comparisons and equality`, path: `/javascript/v1/fundamentals/comparisons` },
      { label: `Basic operators`, path: `/javascript/v1/fundamentals/basic-operators` }
    ],
    metaTitle: `JavaScript Logical Operators: &&, ||, ! | Learnbyte`,
    metaDescription: `Understand JavaScript logical operators &&, || and !: return values, short-circuit evaluation, precedence, logical assignment and common mistakes with examples.`,
    keywords: [`javascript logical operators`, `short-circuit evaluation`, `javascript && and ||`, `operator precedence`, `logical assignment`, `javascript not operator`],
    level: `beginner`,
    readTime: 17
  },
  nullish: {
    title: `JavaScript Nullish Coalescing (??) and Optional Chaining (?.)`,
    subtitle: `Fall back only when a value is truly missing, and stop reading properties that are not there.`,
    introduction: [
      `Optional data is everywhere. A user might not have a nickname, an API might leave out a nested address, a setting might be deliberately set to zero. The hard part is telling "nothing was supplied" apart from "a falsy value was supplied on purpose". The JavaScript nullish coalescing operator (??) exists for exactly that distinction, and optional chaining (?.) is its companion for reading deep properties safely.`,
      `Before these operators, people wrote value || defaultValue and user && user.address && user.address.city. Both work most of the time, and both fail in ways that only show up with real data: a quantity of 0 turned into 1, a thrown TypeError in the middle of a render.`,
      `This lesson covers what null and undefined mean for these operators, how ?? differs from ||, how ?. short-circuits, how to combine them, and the syntax rules that produce SyntaxError messages when you step outside them.`
    ],
    sections: [
      {
        heading: `1. The nullish coalescing operator (??)`,
        paragraphs: [
          `a ?? b returns b when a is null or undefined, and returns a for every other value. That is the whole rule. 0, the empty string, false and NaN all count as "a real value" and are kept.`,
          `The word "nullish" refers to those two values together. The engine evaluates the left operand once, checks whether it is exactly null or undefined (no truthiness conversion at all), and only then evaluates the right side. So the right operand is lazy, in the same way as in && and ||.`,
          `Reach for ?? whenever you are supplying a default for something that might be missing. It says what it means, and it will not overwrite a valid zero.`
        ],
        analogy: `A hotel receptionist filling in a form. If the guest left the "special requests" line empty (nothing supplied), she writes "none". If the guest wrote "0 extra pillows", that is an actual answer, and she does not overwrite it with "two extra pillows".`,
        code: `const reportedTemp = 0;

console.log(reportedTemp ?? 20);
console.log(reportedTemp || 20);
console.log(null ?? 'n/a', undefined ?? 'n/a');
console.log(NaN ?? 'n/a', false ?? 'n/a');
console.log(('' ?? 'n/a') === '');`,
        output: `0
20
n/a n/a
NaN false
true`,
        note: `A thermometer reading of 0 degrees is data. If the display shows 20 instead, the bug was almost always an || somewhere.`,
        mistakes: [
          `Replacing every || with ?? blindly. Where an empty string should also trigger the default, || is the right choice.`,
          `Expecting ?? to handle NaN. NaN is not nullish, so NaN ?? 0 is NaN.`,
          `Using ?? to turn a value into a boolean. It returns the operand itself, not true or false.`
        ],
        subsections: [
          {
            heading: `1.1 Defaults for form-like data`,
            paragraphs: [
              `Form values and query parameters are where legitimate falsy values live: a quantity of 0, an empty note, a checkbox that is false. A ?? default keeps those and only fills in what was truly omitted.`,
              `One catch: an HTML text input that is left blank gives you an empty string, not undefined. If blank should mean "missing", normalise it first (for example, trim and convert '' to null) and then apply ??.`
            ],
            analogy: `An order slip at a bakery. "Rolls: 0" means no rolls. A blank line means "ask the customer". The baker needs to tell those apart, or someone ends up with a dozen rolls they did not want.`,
            code: `function readSettings(form) {
  return {
    quantity: form.quantity ?? 1,
    note: form.note ?? 'none',
    gift: form.gift ?? false,
  };
}

console.log(readSettings({ quantity: 0, note: '', gift: false }));
console.log(readSettings({ quantity: null }));`,
            output: `{ quantity: 0, note: '', gift: false }
{ quantity: 1, note: 'none', gift: false }`,
            note: `Keeping the empty note is intentional here. If your product treats '' as missing, convert it before the ?? step.`
          },
          {
            heading: `1.2 The right side is evaluated lazily`,
            paragraphs: [
              `If the left side has a value, the right side is skipped entirely. That is helpful when the default is expensive to build or has side effects, like reading a file or creating an object.`,
              `The same skip applies to the logical assignment ??=, which only evaluates the right side when the target is nullish. Section 5 comes back to that.`
            ],
            analogy: `A spare-key drawer. If you are already holding your key, you do not walk to the drawer. You only walk there when your pocket turns out to be empty.`,
            code: `let created = 0;
const makeDefaultProfile = () => {
  created++;
  return { name: 'guest' };
};

const saved = { name: 'Ila' };
const first = saved ?? makeDefaultProfile();
const second = null ?? makeDefaultProfile();

console.log(first, second, created);`,
            output: `{ name: 'Ila' } { name: 'guest' } 1`,
            note: `created is 1, not 2. The default factory ran only for the null case.`
          }
        ]
      },
      {
        heading: `2. Optional chaining (?.) for properties`,
        paragraphs: [
          `Reading a property of null or undefined throws a TypeError. The optional chaining operator ?. changes that: if the value to its left is null or undefined, the whole expression stops and evaluates to undefined. Otherwise it behaves like a normal dot.`,
          `The key detail is that it short-circuits the rest of the chain, not just one step. In a?.b.c.d, if a is nullish the engine skips b, c and d entirely, and never evaluates any function calls or index expressions in them. It only protects the position where you wrote ?., though, which is the subject of 2.1.`
        ],
        analogy: `A courier delivering to an apartment building. If the building does not exist at that address, the courier does not keep searching for floor three and flat eleven. The whole delivery is marked "undeliverable" at the first missing step.`,
        code: `const library = { branch: { manager: { name: 'Dana' } } };
const closed = { branch: null };

console.log(library.branch?.manager?.name);
console.log(closed.branch?.manager?.name);

try {
  console.log(closed.branch.manager.name);
} catch (error) {
  console.log(error.message);
}`,
        output: `Dana
undefined
Cannot read properties of null (reading 'manager')`,
        note: `The third case is the old behaviour: a plain dot on null throws. The ?. versions turn that crash into undefined.`,
        mistakes: [
          `Putting ?. everywhere "just in case". It hides data-shape bugs: a typo in a property name silently gives undefined.`,
          `Using ?. on the left side of an assignment, such as user?.name = 'x'. That is a SyntaxError.`,
          `Expecting ?. to guard against an undeclared variable. It does not; you still get a ReferenceError.`
        ],
        subsections: [
          {
            heading: `2.1 Only the marked step is protected`,
            paragraphs: [
              `?. checks the value immediately to its left. In user.profile?.address.city, a missing profile is handled, but a missing address is not, and you get a TypeError on .city. Put a ?. wherever a link in the chain might be missing.`,
              `This is the most common mistake with optional chaining: adding it once at the top and assuming the rest is safe.`
            ],
            analogy: `A row of five doors with a lock check only on the first. The guard stops you at door one if it is locked, but nobody is posted at door three.`,
            code: `const user = { profile: {} };

try {
  console.log(user.profile?.address.city);
} catch (error) {
  console.log(error.message);
}

console.log(user.profile?.address?.city);

let lookups = 0;
const shelf = null;
const value = shelf?.books[(lookups++, 0)].title;
console.log(value, lookups);`,
            output: `Cannot read properties of undefined (reading 'city')
undefined
undefined 0`,
            note: `The last case shows the short-circuit: lookups stays 0 because nothing after shelf?. was evaluated.`
          },
          {
            heading: `2.2 Optional chaining with brackets and arrays`,
            paragraphs: [
              `For dynamic keys and array indexes, write ?.[ ] instead of ?. followed by a bracket. The syntax feels odd at first because there is a dot before the bracket, which is there so the parser can tell it apart from the conditional operator.`,
              `It pairs well with ?? when you want a default for a list that may be empty or absent: the empty list gives undefined for item zero, and ?? replaces it.`
            ],
            analogy: `Looking for the first book on a reader's hold list. If the reader has no list, or the list is empty, the answer is "nothing on hold", not an error.`,
            code: `const holds = { alice: ['Dune', 'Emma'], bob: [] };
const person = 'carol';

console.log(holds[person]?.[0]);
console.log(holds.alice?.[1]);
console.log(holds.bob?.[0] ?? 'nothing on hold');

const key = 'alice';
console.log(holds?.[key]?.length);`,
            output: `undefined
Emma
nothing on hold
2`,
            note: `Plain holds[person][0] would throw for carol, since holds.carol is undefined.`
          }
        ]
      },
      {
        heading: `3. Optional calls: method?.()`,
        paragraphs: [
          `The third form of optional chaining is the call: callback?.(args). If the value before ?.( is null or undefined, the call is skipped and the expression is undefined. If it holds a function, the function is called normally, with the right this when it was reached as a method.`,
          `This replaces the old if (callback) callback(x) pattern for optional callbacks and hooks, and for methods that exist only in some environments or versions of an object.`,
          `It checks only for null and undefined. If the property holds something that is not a function, the call still throws.`
        ],
        analogy: `A suggestion box with a note: "if there is a manager's phone number on the card, call it". No number on the card means nothing happens. A number that turns out to be a postcode is still a problem.`,
        code: `const widget = { title: 'Weather', onRefresh: () => 'refreshed' };
const plain = { title: 'Clock' };

console.log(widget.onRefresh?.());
console.log(plain.onRefresh?.());`,
        output: `refreshed
undefined`,
        note: `The returned undefined also appears when the function itself returns nothing, so do not use the result to tell the two cases apart.`,
        mistakes: [
          `Calling an optional method directly, as in plain.onRefresh(), which throws "plain.onRefresh is not a function".`,
          `Using ?.() on a value that may be a string or number, and getting a TypeError anyway.`,
          `Relying on the return value to detect whether the call happened.`
        ],
        subsections: [
          {
            heading: `3.1 Optional callbacks in a function`,
            paragraphs: [
              `Libraries often accept an options object with optional hooks like onProgress and onDone. Destructure them with defaults for the whole object ({} ) and call each hook with ?.(). The calling code stays flat and has no checks.`,
              `Default the options argument to {} so that calling the function with no options at all does not throw while destructuring.`
            ],
            analogy: `A courier who calls a recipient only if a phone number is provided. Some parcels have a number, some do not, and the courier does not need a separate procedure for each.`,
            code: `function download(url, { onProgress, onDone } = {}) {
  onProgress?.(50);
  onDone?.('finished ' + url);
  return url;
}

download('a.zip', { onDone: message => console.log(message) });
download('b.zip');
download('c.zip', {
  onProgress: percent => console.log(percent + '%'),
  onDone: message => console.log(message),
});`,
            output: `finished a.zip
50%
finished c.zip`,
            note: `The second call prints nothing. That is correct, since it passed no hooks.`
          },
          {
            heading: `3.2 When the value is not a function`,
            paragraphs: [
              `?.() only skips for null and undefined. If a config file accidentally has onSave: 'yes', calling it throws a TypeError whose message names the property.`,
              `For data from outside your control, check typeof value === 'function'. A small helper keeps the check in one place.`
            ],
            analogy: `A phone number field containing "ask at reception". The call is attempted because the field is not empty, and it fails because the content is not a number.`,
            code: `const config = { onSave: 'yes' };

try {
  config.onSave?.();
} catch (error) {
  console.log(error.message);
}

const safeCall = (fn, ...args) => (typeof fn === 'function' ? fn(...args) : undefined);
console.log(safeCall(config.onSave, 1), safeCall(Math.max, 1, 9));`,
            output: `config.onSave is not a function
undefined 9`,
            note: `Type checks at the boundary (where outside data enters) are cheaper than hunting a TypeError deep in a stack trace.`
          }
        ]
      },
      {
        heading: `4. Combining ?. and ?? in real data`,
        paragraphs: [
          `The two operators are designed to be used together. ?. turns a missing path into undefined, and ?? turns undefined into a default. The pair handles API responses, nested configuration and partially filled records in a single readable line.`,
          `Because ?? only reacts to null and undefined, a legitimate empty string or zero found at the end of the path is preserved. If you actually want empty strings to fall back too, add || at the end or normalise the value first.`
        ],
        analogy: `A tourist information desk answering "which city is this visitor from?". If the form has no address, no city, or a city line that is blank on purpose, the desk answers with a stand-in only when there was truly nothing, and not when someone wrote a blank.`,
        code: `const response = { data: { user: { profile: { city: '' } } } };

const city = response.data?.user?.profile?.city ?? 'unknown city';
const country = response.data?.user?.profile?.country ?? 'unknown country';

console.log(JSON.stringify(city), country);`,
        output: `"" unknown country`,
        note: `JSON.stringify makes the empty string visible. The city was kept because an empty string is not nullish.`,
        mistakes: [
          `Writing a ?? b || c without parentheses, which is a SyntaxError.`,
          `Defaulting at every level of a long chain. Apply ?. along the path, and a single ?? at the end.`,
          `Using destructuring defaults and assuming they behave like ??. They only react to undefined.`
        ],
        subsections: [
          {
            heading: `4.1 Summarising a partly filled order`,
            paragraphs: [
              `A summary function for orders must survive an undefined order, an order without items and a note full of spaces. Each line uses the operator that matches its question: ?. and ?? for "is it there?", and || for "is the text usable?".`,
              `The mix of ?? and || is deliberate. Spaces-only text trims to '', which ?? would keep but || replaces.`
            ],
            analogy: `A receipt printer that must handle an empty basket, a basket without a note and a note that is only blank space. It fills each gap in a way that makes sense for that gap.`,
            code: `function orderSummary(order) {
  const first = order?.items?.[0]?.name ?? 'no items';
  const count = order?.items?.length ?? 0;
  const note = order?.note?.trim() || 'no note';
  return first + ' (' + count + ') / ' + note;
}

console.log(orderSummary({ items: [{ name: 'Lamp' }, { name: 'Desk' }], note: '  ' }));
console.log(orderSummary({ items: [] }));
console.log(orderSummary(undefined));`,
            output: `Lamp (2) / no note
no items (0) / no note
no items (0) / no note`,
            note: `The empty items array gives items[0] undefined, which ?. then turns into undefined for .name, and ?? supplies the label.`
          },
          {
            heading: `4.2 Destructuring defaults are not the same as ??`,
            paragraphs: [
              `A default in destructuring ({ retries = 3 }) applies only when the property is undefined. A property that is null keeps its null. That is different from ??, which also replaces null.`,
              `This matters with JSON from servers, where null is the common way to say "no value". If you want both null and undefined replaced, follow the destructuring with ??, or skip the default and use ?? directly.`
            ],
            analogy: `Two clerks with different instructions. One fills in a blank box. The other fills in a blank box or one marked "N/A". The second would have filled in more of your forms.`,
            code: `const { retries = 3, label = 'job' } = { retries: null, label: undefined };
console.log(retries, label);

const input = { retries: null };
console.log(input.retries ?? 3);`,
            output: `null job
3`,
            note: `retries stays null after destructuring, even though a default is written. Many bugs with API data begin exactly here.`
          }
        ]
      },
      {
        heading: `5. Syntax boundaries and ??=`,
        paragraphs: [
          `Both operators come with rules designed to prevent surprises. ?? cannot be combined with || or && without parentheses. ?. cannot be used on the left of an assignment, and it cannot be used with new or a tagged template. Violating any of these is a SyntaxError that appears when the file is parsed, before any code runs.`,
          `The logical assignment operator ??= completes the set: a ??= b means "if a is null or undefined, assign b". It short-circuits, so b is not evaluated and no assignment happens when a already has a value. That is helpful for filling in optional fields on an object without overwriting real data.`
        ],
        analogy: `A building's safety rules: you may use the lift or the stairs, but not the lift and a rope at the same time. Some combinations are simply not allowed, and the inspector tells you at the door instead of after an accident.`,
        code: `const samples = [
  "null ?? 'x' || 'y'",
  "(null ?? 'x') || 'y'",
  "a?.b = 1",
  "new a?.b()",
];

for (const source of samples) {
  try {
    new Function(source);
    console.log('ok', source);
  } catch (error) {
    console.log(error.name, source);
  }
}`,
        output: `SyntaxError null ?? 'x' || 'y'
ok (null ?? 'x') || 'y'
SyntaxError a?.b = 1
SyntaxError new a?.b()`,
        note: `new Function(source) only compiles the text, so we can test syntax safely. Nothing is executed.`,
        mistakes: [
          `Writing options?.retries = 5 to set a value only if options exists. Use an if statement.`,
          `Trying to combine ?? with || in one expression because "it is obvious what it means".`,
          `Using ??= on a variable that has not been declared. It throws a ReferenceError like any other read.`
        ],
        subsections: [
          {
            heading: `5.1 Filling gaps with ??=`,
            paragraphs: [
              `Use ??= to add default fields to an object only where they are missing. A value of 0 or '' that was set on purpose stays; a null or an absent field is filled.`,
              `Compared with obj.x = obj.x ?? value, the shorthand skips the write when nothing needs to change. That matters for objects with setters, frozen objects in strict mode, and Proxy objects that watch writes.`
            ],
            analogy: `A form clerk who tops up empty boxes only. She never touches a box that already has an answer, even if the answer is "0".`,
            code: `const profile = { nickname: null, age: 0 };

profile.nickname ??= 'reader';
profile.age ??= 18;
profile.city ??= 'unknown';

console.log(profile);`,
            output: `{ nickname: 'reader', age: 0, city: 'unknown' }`,
            note: `age stayed 0 because 0 is not nullish. With ||= it would have become 18.`
          },
          {
            heading: `5.2 What optional chaining does not protect`,
            paragraphs: [
              `?. checks for null and undefined and nothing else. An identifier that was never declared still throws a ReferenceError, because the failure happens before the operator is even reached. Other falsy values such as 0 or '' are not stopped by it; they simply continue down the chain.`,
              `To test whether a global exists, use typeof name, which does not throw for undeclared names.`
            ],
            analogy: `A bouncer who only stops people with no ticket. Someone who arrives at the wrong building altogether never even reaches the bouncer.`,
            code: `try {
  console.log(notDeclared?.name);
} catch (error) {
  console.log(error.name + ': ' + error.message);
}
console.log(typeof notDeclared);

const maybe = undefined;
console.log(maybe?.name);
console.log((0)?.toFixed(1));`,
            output: `ReferenceError: notDeclared is not defined
undefined
undefined
0.0`,
            note: `typeof on an undeclared name returns 'undefined' instead of throwing, which is the one safe way to probe for a global.`
          }
        ]
      }
    ],
    challenge: `A delivery order looks like { id, delivery?: { instructions?: string }, onDelivered?: function }. Write finish(order) that returns the delivery instructions, defaulting to 'leave at door' only when they are missing (an empty string should be kept), and calls onDelivered with the order id if the callback exists.`,
    solution: `function finish(order) {
  order.onDelivered?.(order.id);
  return order.delivery?.instructions ?? 'leave at door';
}

console.log(finish({ id: 1, delivery: { instructions: '' } }));
console.log(finish({ id: 2 }));
console.log(finish({ id: 3, delivery: { instructions: 'ring twice' }, onDelivered: id => console.log('delivered', id) }));`,
    miniProject: {
      title: `Weather station summary`,
      description: [
        `A set of stations report their data in uneven shapes. Some have no reading, some have a null wind block, and one reports a temperature of zero. Build a summary that never throws, keeps valid zeros, raises an alert through an optional callback, and counts online and offline stations.`,
        `It combines ?? for defaults, ?. for nested reads and optional calls, and ??= to initialise counters.`
      ],
      code: `const stations = [
  { id: 'N1', reading: { temp: 0, wind: { speed: 12 } } },
  { id: 'N2', reading: { temp: null, wind: null } },
  { id: 'N3' },
  { id: 'N4', reading: { temp: 31, wind: { speed: 0 } }, onAlert: text => console.log('ALERT', text) },
];

function summarize(station) {
  const temp = station.reading?.temp ?? 'n/a';
  const wind = station.reading?.wind?.speed ?? 'n/a';
  if (typeof temp === 'number' && temp > 30) station.onAlert?.('heat at ' + station.id);
  return station.id + ' temp=' + temp + ' wind=' + wind;
}

const counts = {};
for (const station of stations) {
  console.log(summarize(station));
  const key = station.reading ? 'online' : 'offline';
  counts[key] ??= 0;
  counts[key]++;
}
console.log(counts);`,
      output: `N1 temp=0 wind=12
N2 temp=n/a wind=n/a
N3 temp=n/a wind=n/a
ALERT heat at N4
N4 temp=31 wind=0
{ online: 3, offline: 1 }`
    },
    commonMistakes: [
      `Using || for defaults and losing valid values like 0, '' and false.`,
      `Putting ?. at the top of a long chain and assuming the rest is protected.`,
      `Sprinkling ?. over code whose data should never be missing, which hides real bugs.`,
      `Mixing ?? with || or && without parentheses.`,
      `Calling an optional callback that is not actually a function, such as a string from a config file.`,
      `Assuming a destructuring default replaces null.`,
      `Trying to assign through ?. as in obj?.prop = value.`,
      `Expecting ?. to help with undeclared variables.`
    ],
    bestPractices: [
      `Use ?? for "fill in only if missing" and || only when every falsy value should be replaced.`,
      `Put ?. exactly where data may be absent, and leave it out where absence would be a bug.`,
      `Apply one ?? at the end of a ?. chain instead of defaulting at every step.`,
      `Normalise outside data once at the boundary (parse, trim, convert '' to null) and keep the rest of the code simple.`,
      `Use optional calls for hooks and callbacks, and add a typeof check when the value comes from untrusted data.`,
      `Prefer ??= over x = x ?? y when you only want to write on missing values.`,
      `Add parentheses around any ?? that sits next to || or &&, even where the language lets you skip them.`
    ],
    prerequisites: [
      `You should know the difference between null and undefined and have seen truthy and falsy values.`,
      `You should be comfortable with objects, arrays and property access with dot and bracket notation.`,
      `Knowing the logical operators && and || helps, since ?? is easiest to understand next to them.`
    ],
    summary: [
      `a ?? b returns b only when a is null or undefined, so 0, '' and false survive.`,
      `?? is lazy: its right side is evaluated only when needed.`,
      `?. stops a whole chain at the first null or undefined and returns undefined. It only protects the position where it is written.`,
      `Optional calls (fn?.()) skip a missing function but still throw if the value is not callable.`,
      `?. and ?? work well together: one reads a path safely, the other supplies a default.`,
      `Destructuring defaults react to undefined only; null is kept.`,
      `?? cannot be mixed with || or && unparenthesised, and ?. cannot appear on the left of an assignment, with new, or with an undeclared variable.`
    ],
    reviewQuestions: [
      {
        question: `What is the difference between a ?? b and a || b?`,
        answer: `a ?? b falls back only if a is null or undefined. a || b falls back for any falsy value, including 0, '', false and NaN. Use ?? when those values are legitimate.`,
        code: `console.log(0 ?? 5); // 0\nconsole.log(0 || 5); // 5`
      },
      {
        question: `What does user?.profile.city return if user is null? What if user exists but profile is undefined?`,
        answer: `If user is null, the whole chain short-circuits and returns undefined. If user exists but profile is undefined, the ?. after user passes, and .city is read from undefined, which throws a TypeError. Add ?. after profile too.`
      },
      {
        question: `Why does callback?.() still sometimes throw?`,
        answer: `?.() only checks for null and undefined. If callback holds a string or number, JavaScript tries to call it and throws a TypeError ("callback is not a function"). Use typeof callback === 'function' for untrusted values.`
      },
      {
        question: `Why is a ?? b || c a SyntaxError?`,
        answer: `The language does not allow ?? to be mixed with || or && without parentheses, to avoid ambiguity about grouping. Write (a ?? b) || c or a ?? (b || c).`
      }
    ],
    faq: [
      {
        question: `What does ?? mean in JavaScript?`,
        answer: `It is the nullish coalescing operator. a ?? b gives b when a is null or undefined, and a otherwise.`
      },
      {
        question: `What is the difference between ?? and || in JavaScript?`,
        answer: `|| treats every falsy value as missing, ?? only treats null and undefined as missing. So 0 ?? 10 is 0 while 0 || 10 is 10.`
      },
      {
        question: `How do I use optional chaining with arrays and functions?`,
        answer: `Use ?.[index] for arrays and dynamic keys, and ?.() for optional functions. Each form returns undefined if the value on its left is null or undefined.`,
        code: `const list = null;\nconsole.log(list?.[0]);        // undefined\nconsole.log(list?.at?.(0));    // undefined`
      },
      {
        question: `Does optional chaining work in Node and older browsers?`,
        answer: `Optional chaining and ?? are supported in Node 14 and later and in all current browsers. For older targets, TypeScript or Babel can compile them down.`
      }
    ],
    furtherReading: [
      { label: `MDN: Nullish coalescing operator (??)`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing` },
      { label: `MDN: Optional chaining (?.)`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining` },
      { label: `MDN: Nullish coalescing assignment (??=)`, url: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing_assignment` },
      { label: `ECMAScript specification`, url: `https://tc39.es/ecma262/` }
    ],
    related: [
      { label: `Logical operators`, path: `/javascript/v1/fundamentals/logical-operators` },
      { label: `Conditional branching`, path: `/javascript/v1/fundamentals/conditional-branching` },
      { label: `Comparisons and equality`, path: `/javascript/v1/fundamentals/comparisons` },
      { label: `Type conversions`, path: `/javascript/v1/fundamentals/type-conversions` }
    ],
    metaTitle: `JavaScript ?? and ?. Nullish Operators Explained | Learnbyte`,
    metaDescription: `Learn the JavaScript nullish coalescing operator (??) and optional chaining (?.): defaults versus ||, safe property reads, optional calls and syntax limits.`,
    keywords: [`nullish coalescing`, `javascript optional chaining`, `?? vs ||`, `javascript default values`, `??= operator`, `javascript null undefined`],
    level: `intermediate`,
    readTime: 17
  },
};
