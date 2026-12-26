import { TypeScriptReviewQuestion } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptReviewQuestion[] = [
  {
    question: `What is a default export technically?`,
    answer: `An entry named default in the module's export table. The form import Something from binds that entry to a local name. import { default as Something } does the same, and on the object returned by import() it is the property default. Everything else, including the free choice of name, follows from that.`
  },
  {
    question: `What does esModuleInterop change?`,
    answer: `It changes how imports from CommonJS modules are compiled and checked. With it, a default import receives module.exports unless the module carries the __esModule marker, and a namespace import becomes a separate object that cannot be called. It also enables allowSyntheticDefaultImports, which is the checker's half of the feature. With module NodeNext the option is on by default.`
  },
  {
    question: `Why do many teams prefer named exports?`,
    answer: `Because the name is fixed and checked. Rename and search work across the whole project, automatic imports suggest the right name, a typo is a compile error, and there are no interop puzzles with CommonJS. Default exports remain useful where a tool expects one thing per file in a known place.`
  },
  {
    question: `What is the difference between export default value and export { value as default }?`,
    answer: `The first evaluates the expression once and exports the result, so later assignments to a variable are not visible to importers. The second links to the variable, so importers see the current value. For constants, functions and classes that are never reassigned there is no visible difference.`
  }
];
