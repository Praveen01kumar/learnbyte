import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. readonly, optional and what gets copied`,
  level: `intermediate`,
  paragraphs: [
    `Two modifiers can be written in a mapped type: readonly in front of the bracket and a question mark behind it. They apply to every property the loop creates. That is how a locked or a fully optional version of a type is made in one line.`,
    `Less obvious is what happens when you write no modifier. If the keys come from keyof T, the compiler sees the mapped type as a transformation of T and copies the modifiers of each original property. The technical name is homomorphic: same structure in, same structure out.`,
    `So a type like { [K in keyof T]: string } keeps an optional property optional and a readonly one readonly. You did not ask for it, and most of the time you will be glad.`
  ],
  analogy: `Photocopying a form keeps the "optional" remark beside the fields. Retyping the field names from memory loses it.`,
  wrongCode: `interface AnswerSheet {
  candidate: string;
  score: number;
}

type Locked<T> = { readonly [K in keyof T]: T[K] };

const handedIn: Locked<AnswerSheet> = { candidate: "C-17", score: 41 };
handedIn.score = 58;`,
  compilerError: `index.ts(9,10): error TS2540: Cannot assign to 'score' because it is a read-only property.`,
  code: `interface AnswerSheet {
  candidate: string;
  score: number;
}

type Locked<T> = { readonly [K in keyof T]: T[K] };

function handIn(sheet: AnswerSheet): Locked<AnswerSheet> {
  return Object.freeze({ ...sheet });
}

const draft: AnswerSheet = { candidate: "C-17", score: 0 };
draft.score = 41;
const handedIn = handIn(draft);
console.log(handedIn.score, Object.isFrozen(handedIn));`,
  compilerResult: `No errors.`,
  output: `41 true`,
  note: `readonly disappears at compile time. Object.freeze is what protects the value while the program runs, so use both if code outside your control touches it.`,
  mistakes: [
    `Believing the locked version protects nested objects. Only the first level is readonly.`,
    `Adding a question mark and forgetting that readers of the type now have to deal with undefined.`
  ],
  edgeCases: [
    `A locked object can be assigned to a variable of the unlocked type. TypeScript does not check readonly for assignability, so it is a guard against accidents and not a security feature.`
  ],
  subsections: [
    {
      heading: `2.1 Taking a modifier away`,
      level: `intermediate`,
      paragraphs: [
        `A minus sign removes a modifier: -readonly makes properties writable, -? makes them required. There is a plus sign as well, but +readonly is the same as readonly and nobody writes it.`,
        `Removing readonly is useful inside builders and factories. The outside world sees the readonly type, and the function that assembles the object works with a writable one for a few lines.`
      ],
      analogy: `Wet concrete can be shaped. The barrier around it says so to the workers, and by the time the public walks there it has set.`,
      wrongCode: `interface Itinerary {
  readonly train: string;
  readonly platform: number;
}

const trip: Itinerary = { train: "IC 204", platform: 3 };
trip.platform = 7;`,
      compilerError: `index.ts(7,6): error TS2540: Cannot assign to 'platform' because it is a read-only property.`,
      code: `interface Itinerary {
  readonly train: string;
  readonly platform: number;
}

type Writable<T> = { -readonly [K in keyof T]: T[K] };

function plan(train: string, lastMinutePlatform?: number): Itinerary {
  const draft: Writable<Itinerary> = { train, platform: 3 };
  if (lastMinutePlatform !== undefined) {
    draft.platform = lastMinutePlatform;
  }
  return draft;
}

console.log(plan("IC 204").platform, plan("IC 204", 7).platform);`,
      compilerResult: `No errors.`,
      output: `3 7`,
      note: `Use Writable where the object is created, not to get around a readonly property somebody else gave you. That property was marked for a reason.`
    },
    {
      heading: `2.2 Homomorphic or not: spot the difference`,
      level: `advanced`,
      paragraphs: [
        `Copying of modifiers happens when the compiler can see the source object: with keyof T, and also with a key parameter constrained to keyof T, which is how Pick manages it. If you loop over a hand-written union and look each key up in the object, the result has the right property types, but the question marks are lost.`,
        `The property then becomes required while its type still includes undefined. That combination is rarely what you wanted.`
      ],
      analogy: `Copy the house rules word for word and "children under six travel free" survives. Summarise them by topic and that line is the one that goes missing.`,
      wrongCode: `interface Contact {
  email: string;
  phone?: string;
}

type Rebuilt = { [K in "email" | "phone"]: Contact[K] };

const reader: Rebuilt = { email: "ola@example.org" };`,
      compilerError: `index.ts(8,7): error TS2741: Property 'phone' is missing in type '{ email: string; }' but required in type 'Rebuilt'.`,
      code: `interface Contact {
  email: string;
  phone?: string;
}

type Copied<T> = { [K in keyof T]: T[K] };
type Chosen<T, Keys extends keyof T> = { [K in Keys]: T[K] };

const viaKeyof: Copied<Contact> = { email: "ola@example.org" };
const viaConstraint: Chosen<Contact, "email" | "phone"> = { email: "ola@example.org" };

console.log("phone" in viaKeyof, "phone" in viaConstraint);`,
      compilerResult: `No errors.`,
      output: `false false`,
      note: `If a mapped type unexpectedly demands an optional property, look at where its keys come from.`
    }
  ]
};
