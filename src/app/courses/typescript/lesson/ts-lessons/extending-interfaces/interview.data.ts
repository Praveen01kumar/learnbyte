import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `Can a derived interface change the type of an inherited property?`,
    answer: `Yes, if the new type is assignable to the inherited one. You can turn string into a union of literals or make an optional property required. Incompatible types give TS2430. To replace a property with an unrelated type, extend Omit of the base and declare the property again, knowing that the result is no longer a subtype of the base.`
  },
  {
    question: `What happens when an interface extends two interfaces that share a member name?`,
    answer: `If both declare it with identical types, the child gets one member. If the types differ, the compiler reports TS2320. Declaring the member in the child with a type compatible with both parents resolves it.`
  },
  {
    question: `How does extends differ from an intersection?`,
    answer: `Both combine members. With extends, conflicts are detected at the declaration and reported. An intersection combines conflicting members into an intersection of their types, which may silently become never. Interfaces can extend only types with statically known members, whereas intersections also work with unions and type parameters.`
  },
  {
    question: `Can an interface extend a class, and why would you be careful with that?`,
    answer: `It can, and it inherits the members without implementations. If the class has private or protected members, only that class and its subclasses can satisfy the interface, so object literals and unrelated classes are ruled out. Extending Pick of the class avoids this.`
  }
];
