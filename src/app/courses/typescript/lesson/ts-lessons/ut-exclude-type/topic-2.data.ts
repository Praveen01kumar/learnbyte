import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. How Exclude works: never and distribution`,
  level: `intermediate`,
  paragraphs: [
    `Inside the library you find a single line: type Exclude<T, U> = T extends U ? never : T. It reads like the conditional operator. If T can be assigned to U the answer is never, otherwise the answer is T.`,
    `Two rules turn this yes-or-no question into a filter. The first is distribution. When a bare type parameter stands before extends and you pass a union for it, TypeScript asks the question for each member separately and collects the answers in a new union.`,
    `The second rule concerns never. It is the type without values, and a union with an empty type is just the union without it. So "never" | "north" would be two strings, while never | "north" is simply "north". Members that fail are replaced by nothing and the rest closes up.`
  ],
  analogy: `At a school gate, a teacher checks each child for a permission slip. Those without one stay behind. The bus list is written from the children who board, and there are no empty lines on it for the others.`,
  diagram: `Exclude<"ace" | "king" | 7, string>

"ace"  extends string ? never : "ace"   -->  never
"king" extends string ? never : "king"  -->  never
7      extends string ? never : 7       -->  7
                                   union:    7`,
  wrongCode: `type MyExclude<T, U> = T extends U ? never : T;

type Card = "ace" | "king" | "queen" | "joker";
type RankedCard = MyExclude<Card, "joker">;

const trump: RankedCard = "joker";`,
  compilerError: `index.ts(6,7): error TS2322: Type '"joker"' is not assignable to type 'RankedCard'.`,
  code: `type MyExclude<T, U> = T extends U ? never : T;

type Card = "ace" | "king" | "queen" | "joker";
type RankedCard = MyExclude<Card, "joker">;
type SameThing = Exclude<Card, "joker">;

const points: Record<RankedCard, number> = { ace: 11, king: 4, queen: 3 };
const hand: SameThing[] = ["ace", "queen", "queen"];

console.log(hand.reduce((sum, card) => sum + points[card], 0));`,
  compilerResult: `No errors.`,
  output: `17`,
  note: `Extract is the same line with the two branches swapped. Learn one and you know both.`,
  mistakes: [
    `Writing the condition for a concrete union outside a generic alias. Without a type parameter there is no distribution, and the union is tested as one piece.`,
    `Reading extends as "is a subclass of". It asks whether one type can be assigned to another.`
  ],
  edgeCases: [
    `boolean is treated as the union true | false, so Exclude<boolean, true> is false. That looks odd the first time and follows from the same rule.`
  ],
  subsections: [
    {
      heading: `2.1 What never does in other places`,
      level: `intermediate`,
      paragraphs: [
        `In a union never disappears. Elsewhere it does not. An object with a property of type never still has that property, and you will not be able to supply a value for it. A function whose parameter became never cannot be called in any useful way.`,
        `This matters when you mix Exclude with mapped types. Setting a value type to never does not delete the property. To delete one, remove its name: since 4.1 a mapped type can rename its keys with as, and a key renamed to never is left out.`
      ],
      analogy: `Leaving a chair empty is not the same as taking it out of the room. Guests will still wonder who it is for.`,
      wrongCode: `interface Tank {
  litres: number;
  species: string;
  internalCode: string;
}

type Blanked = { [K in keyof Tank]: K extends "internalCode" ? never : Tank[K] };

const tank: Blanked = { litres: 200, species: "clownfish" };`,
      compilerError: `index.ts(9,7): error TS2741: Property 'internalCode' is missing in type '{ litres: number; species: string; }' but required in type 'Blanked'.`,
      code: `interface Tank {
  litres: number;
  species: string;
  internalCode: string;
}

type PublicTank = { [K in keyof Tank as Exclude<K, "internalCode">]: Tank[K] };

const tank: PublicTank = { litres: 200, species: "clownfish" };
console.log(tank);
console.log("internalCode" in tank);`,
      compilerResult: `No errors.`,
      output: `{ litres: 200, species: 'clownfish' }
false`,
      note: `The as clause runs Exclude on one key at a time. For "internalCode" the result is never, and the mapped type skips that key.`
    },
    {
      heading: `2.2 Switching distribution off`,
      level: `advanced`,
      paragraphs: [
        `Sometimes you want a verdict on the whole union rather than a filter. Wrap both sides in square brackets: [T] extends [string]. T is then no longer bare, the condition runs once, and all members have to pass together.`,
        `The same trick is needed to detect never. A distributive condition that receives never has no members to visit and answers never. In brackets, the question is asked and gets a proper answer.`
      ],
      analogy: `"Does everybody have a ticket?" and "those with a ticket, come in" are different announcements. The first gets one answer for the group and keeps the door closed if a single ticket is missing.`,
      wrongCode: `type PerMember<T> = T extends string ? "text" : "other";
type AsWhole<T> = [T] extends [string] ? "text" : "other";

type Topping = "olives" | "basil" | 3;

const mixed: PerMember<Topping> = "text";
const verdict: AsWhole<Topping> = "text";`,
      compilerError: `index.ts(7,7): error TS2322: Type '"text"' is not assignable to type '"other"'.`,
      code: `type AsWhole<T> = [T] extends [string] ? "text" : "other";
type IsEmpty<T> = [T] extends [never] ? "nothing left" : "something left";

type Topping = "olives" | "basil";

const allText: AsWhole<Topping> = "text";
const afterOne: IsEmpty<Exclude<Topping, "olives">> = "something left";
const afterBoth: IsEmpty<Exclude<Topping, "olives" | "basil">> = "nothing left";

console.log(allText, "|", afterOne, "|", afterBoth);`,
      compilerResult: `No errors.`,
      output: `text | something left | nothing left`,
      note: `PerMember accepts both words for the mixed union, because the answers "text" and "other" were joined. AsWhole gave a single answer, and it was "other".`
    }
  ]
};
