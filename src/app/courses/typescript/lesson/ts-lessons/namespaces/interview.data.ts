import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What JavaScript does a namespace compile to?`,
    answer: `A var with the name of the namespace, followed by an immediately invoked function that gets the object and assigns the exported members to it. The argument Name || (Name = {}) reuses an existing object, so several blocks can contribute. Non-exported members become local variables of the function. A namespace that holds only types compiles to nothing.`
  },
  {
    question: `Why are ES modules preferred over namespaces in new code?`,
    answer: `They are part of JavaScript, so runtimes and bundlers understand them. Dependencies are explicit, each file has its own scope, loading is automatic, and unused exports can be dropped from a bundle. A namespace spread over files depends on correct file order, ships as one object, and needs a compile step that per-file tools can only partly provide.`
  },
  {
    question: `What does import Order = Shop.Order do, and how does it differ from const Order = Shop.Order?`,
    answer: `It creates an alias for a member of a namespace. The alias carries all meanings of the name, so a class can be constructed and used as a type, and a pure type can be aliased as well. A const copies only the value and fails for an interface. The alias is read-only, and it disappears from the output when it is used only as a type.`
  },
  {
    question: `Is a non-exported namespace member truly private at runtime?`,
    answer: `Yes. It is a local variable in the wrapper function, and only the functions inside the same block close over it. That differs from the private keyword on class members, which the compiler checks and then erases.`,
    code: `namespace Vault {
  const pin = "4711";
  export const matches = (attempt: string): boolean => attempt === pin;
}

console.log(Object.keys(Vault), Vault.matches("0000"));`
  }
];
