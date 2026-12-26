import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What are the main differences between an interface and a type alias?`,
    answer: `An interface describes object types only, can be reopened through declaration merging, supports extends with a compatibility check, and allows the this type in its members. An alias can name any type, including unions, tuples, primitives, mapped and conditional types, and it cannot be redeclared. Aliases for object types also get an implicit index signature, which interfaces do not.`
  },
  {
    question: `Why does passing an interface to Record<string, string> fail when an identical type alias works?`,
    answer: `Because an interface can gain members through merging, the compiler does not assume that all of its properties are strings, even if the visible ones are. An alias is closed, so the assumption is safe. Spreading the object, using an alias, or giving the function a generic constraint over keyof T solves it.`
  },
  {
    question: `How do extends and & handle a property with conflicting types?`,
    answer: `An interface that extends another reports TS2430 at the declaration if the override is not assignable to the inherited type. An intersection accepts the declaration and intersects the property types, which often gives never. The error then appears later, when a value is created.`
  },
  {
    question: `Can a class implement a type alias?`,
    answer: `Yes, when the alias resolves to an object type or an intersection of object types with statically known members. It cannot implement a union, because a class has one fixed shape.`
  }
];
