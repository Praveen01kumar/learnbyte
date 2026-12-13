// Arrays and objects
// Scenario: a class teacher analysing student marks.

const students = [
  { id: 1, name: 'Meera', marks: { maths: 91, science: 84, english: 78 }, house: 'Red' },
  { id: 2, name: 'Arjun', marks: { maths: 62, science: 70, english: 88 }, house: 'Blue' },
  { id: 3, name: 'Fatima', marks: { maths: 99, science: 95, english: 90 }, house: 'Red' },
  { id: 4, name: 'Kabir', marks: { maths: 45, science: 52, english: 60 }, house: 'Green' },
];

const total = (s) => Object.values(s.marks).reduce((sum, m) => sum + m, 0);

// map / filter / reduce
const report = students.map((s) => ({ name: s.name, total: total(s), avg: +(total(s) / 3).toFixed(1) }));
console.log(report);

const toppers = report.filter((r) => r.avg >= 80).map((r) => r.name);
console.log('Toppers:', toppers);

const classTotal = report.reduce((sum, r) => sum + r.total, 0);
console.log('Class average:', (classTotal / report.length / 3).toFixed(2));

// find, some, every, findLast
console.log(students.find((s) => s.marks.maths < 50)?.name);   // Kabir
console.log(students.some((s) => s.marks.english > 85), students.every((s) => s.marks.maths > 50));
console.log(students.findLast((s) => s.house === 'Red').name);  // Fatima

// sort: copy first, because sort mutates. Default sort is alphabetical, even for numbers!
console.log([10, 9, 1, 100].sort());                  // [ 1, 10, 100, 9 ]
console.log([10, 9, 1, 100].sort((a, b) => a - b));   // [ 1, 9, 10, 100 ]
const ranked = [...report].sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
console.log(ranked.map((r, i) => `${i + 1}. ${r.name} (${r.total})`).join('\n'));

// Grouping with reduce (works in every browser; Object.groupBy is newer and not everywhere yet)
const byHouse = students.reduce((acc, s) => {
  (acc[s.house] ||= []).push(s.name);
  return acc;
}, {});
console.log(byHouse);

// Object helpers
const mathMarks = Object.fromEntries(students.map((s) => [s.name, s.marks.maths]));
console.log(mathMarks);
console.log(Object.entries(mathMarks).filter(([, m]) => m > 90));

// Copies: shallow vs deep
const original = students[0];
const shallow = { ...original };
shallow.marks.maths = 0;                // oops: marks object is shared
console.log('original maths after shallow edit:', original.marks.maths);
original.marks.maths = 91;              // restore
const deep = structuredClone(original);
deep.marks.maths = 5;
console.log('original maths after deep edit:', original.marks.maths);

// flat, flatMap, at, includes
console.log([[1, 2], [3, [4]]].flat(2), students.flatMap((s) => Object.keys(s.marks)).slice(0, 3));
console.log(students.at(-1).name, ['Red', 'Blue'].includes('Red'));

// Property edge cases
const sparse = [1, , 3];
console.log(sparse, sparse.length, 1 in sparse);
console.log(Object.keys('hi'), Object.keys([7, 8]));
