// Built-in utility types, applied to a student profile and a marks service.

interface Student {
  id: number;
  name: string;
  email: string;
  grade: 'A' | 'B' | 'C' | 'D';
  marks: Record<string, number>;
}

const ravi: Student = {
  id: 7,
  name: 'Ravi Menon',
  email: 'ravi@school.test',
  grade: 'B',
  marks: { maths: 78, physics: 64 },
};

// Partial<T>: every property becomes optional. Perfect for "patch" payloads.
function patchStudent(student: Student, changes: Partial<Student>): Student {
  return { ...student, ...changes };
}
console.log(patchStudent(ravi, { grade: 'A' }).grade);

// Pick<T, K>: keep only some properties. Omit<T, K>: drop some.
type StudentCard = Pick<Student, 'name' | 'grade'>;
type NewStudent = Omit<Student, 'id'>;

const card: StudentCard = { name: ravi.name, grade: ravi.grade };
console.log(card);

const draft: NewStudent = { name: 'Isha Rao', email: 'isha@school.test', grade: 'A', marks: {} };
console.log(Object.keys(draft));

// Required<T> and Readonly<T>.
interface ExamOptions { subject?: string; retake?: boolean }
const defaults: Required<ExamOptions> = { subject: 'maths', retake: false };
const frozenStudent: Readonly<Student> = ravi;
console.log(defaults, frozenStudent.name);
// frozenStudent.name = 'x'; // error TS2540: Cannot assign to 'name' because it is a read-only property.

// Record<K, V>: a dictionary with a known key set.
type Subject = 'maths' | 'physics' | 'chemistry';
const passMark: Record<Subject, number> = { maths: 35, physics: 33, chemistry: 30 };
console.log(passMark);

// ReturnType<F> and Parameters<F> follow a function's signature, so nothing gets out of sync.
function buildReport(student: Student, subject: Subject) {
  const score = student.marks[subject] ?? 0;
  return { name: student.name, subject, score, passed: score >= passMark[subject] };
}
type Report = ReturnType<typeof buildReport>;
type ReportArgs = Parameters<typeof buildReport>;

const args: ReportArgs = [ravi, 'physics'];
const report: Report = buildReport(...args);
console.log(report);

// Exclude / Extract / NonNullable work on unions.
type Grade = Student['grade'];
type PassingGrade = Exclude<Grade, 'D'>;
type OnlyAB = Extract<Grade, 'A' | 'B'>;
const maybeEmail: string | null | undefined = ravi.email;
const definiteEmail: NonNullable<typeof maybeEmail> = 'x@school.test';
const pg: PassingGrade = 'C';
const ab: OnlyAB = 'A';
console.log(pg, ab, definiteEmail);

// Awaited<T> unwraps promises, handy for async return types.
async function loadStudent(): Promise<Student> {
  return ravi;
}
type Loaded = Awaited<ReturnType<typeof loadStudent>>;
loadStudent().then((s: Loaded) => console.log('Loaded:', s.name));

// Gotcha: Partial/Readonly are shallow. `Readonly<Student>` still lets you do
// `student.marks.maths = 100` because `marks` is only readonly as a reference.

/*
Expected output:
A
{ name: 'Ravi Menon', grade: 'B' }
[ 'name', 'email', 'grade', 'marks' ]
{ subject: 'maths', retake: false } Ravi Menon
{ maths: 35, physics: 33, chemistry: 30 }
{ name: 'Ravi Menon', subject: 'physics', score: 64, passed: true }
C A x@school.test
Loaded: Ravi Menon
*/

export {};
