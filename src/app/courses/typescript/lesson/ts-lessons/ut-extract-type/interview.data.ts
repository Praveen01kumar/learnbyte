import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `How does Extract work internally?`,
    answer: `It is the conditional type T extends U ? T : never. T is a bare type parameter, so a union passed for it is processed member by member. Members that are assignable to U are returned, the others become never, and never vanishes from the resulting union.`
  },
  {
    question: `What is the difference between Extract<A, B> and A & B?`,
    answer: `Extract keeps or drops whole members of A. An intersection combines types and can narrow a member: string & "x" is "x", while Extract<string, "x"> is never. For unions of plain literals the two often give the same result.`
  },
  {
    question: `How do you get the type of one variant of a discriminated union?`,
    answer: `Pass a pattern containing the tag: Extract<Shipment, { status: "lost" }>. For repeated use, wrap it in a helper whose parameter is constrained to Shipment["status"], so that an invalid tag is reported.`
  },
  {
    question: `Why do libraries write Extract<keyof T, string>?`,
    answer: `For a generic T, keyof T includes number and symbol. Code that concatenates keys or passes them to string functions needs the string part only, and Extract filters it out of the union.`
  }
];
