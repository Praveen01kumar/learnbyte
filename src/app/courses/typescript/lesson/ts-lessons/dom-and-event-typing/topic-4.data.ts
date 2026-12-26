import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Forms and FormData`,
  level: `intermediate`,
  paragraphs: [
    `FormData collects everything a form would send, in one call and without touching each field. In exchange you lose the types. The method get returns FormDataEntryValue | null, and FormDataEntryValue is File | string. Even a number input delivers a string.`,
    `You might be tempted to write Object.fromEntries(new FormData(form)) as Booking. It reads well and checks nothing. A renamed field, an unticked checkbox or an empty box all pass, and the wrong value turns up three screens later.`,
    `Handle a form like a network response: one function takes the FormData, looks at every field and returns either a proper typed object or a list of problems. After that function the rest of the program never sees a FormData again.`
  ],
  analogy: `A customs officer opens the crate once at the border. Inside the country nobody unpacks it again, they read the stamped form.`,
  wrongCode: `interface PlotRequest {
  gardener: string;
  squareMetres: number;
}

const data = new FormData();
const request: PlotRequest = {
  gardener: data.get("gardener"),
  squareMetres: data.get("squareMetres"),
};`,
  compilerError: `index.ts(8,3): error TS2322: Type 'FormDataEntryValue | null' is not assignable to type 'string'.
  Type 'null' is not assignable to type 'string'.
index.ts(9,3): error TS2322: Type 'FormDataEntryValue | null' is not assignable to type 'number'.
  Type 'null' is not assignable to type 'number'.`,
  code: `// file: index.html
<!doctype html>
<body><form>
  <input name="gardener" value=" Renske ">
  <input name="squareMetres" type="number" value="40">
  <button>Apply</button>
</form></body>
// file: index.ts
interface PlotRequest {
  gardener: string;
  squareMetres: number;
}

function readPlot(data: FormData): PlotRequest | string[] {
  const problems: string[] = [];
  const text = (name: keyof PlotRequest): string => {
    const value = data.get(name);
    return typeof value === "string" ? value.trim() : "";
  };
  const gardener = text("gardener");
  const squareMetres = Number(text("squareMetres"));
  if (gardener === "") problems.push("gardener is empty");
  if (!(squareMetres >= 10)) problems.push("a plot has at least 10 square metres");
  return problems.length > 0 ? problems : { gardener, squareMetres };
}

const form = document.querySelector("form");
form?.addEventListener("submit", (event) => {
  event.preventDefault();
  console.log(readPlot(new FormData(form)));
});
form?.querySelector("button")?.click();
console.log(readPlot(new FormData()));`,
  compilerResult: `No errors.`,
  output: `{ gardener: 'Renske', squareMetres: 40 }
[ 'gardener is empty', 'a plot has at least 10 square metres' ]`,
  note: `The helper takes keyof PlotRequest, so a field name and a property name cannot drift apart in the script. Whether the HTML uses the same name is still your responsibility.`,
  mistakes: [
    `Listening for a click on the submit button. Pressing Enter in a field submits as well; listen for submit on the form.`,
    `Forgetting the name attribute. An input with only an id never appears in FormData, and get returns null.`
  ],
  edgeCases: [
    `A disabled field is left out of FormData too. Use readonly when the value should be visible, fixed and still sent.`
  ],
  subsections: [
    {
      heading: `4.1 Checkboxes, repeated names and files`,
      level: `intermediate`,
      paragraphs: [
        `A ticked checkbox without a value attribute sends "on". An unticked one sends nothing at all, so the honest test is has. Several boxes with the same name need getAll, which returns an array of File | string; get would show you only the first.`,
        `For files, the entry is a File. If the user picked none, you do not get null: you get a File with an empty name and size 0. Narrow with instanceof File, then look at the size.`
      ],
      analogy: `A paper order form with three boxes ticked tells you about three things. The boxes nobody ticked do not write "no" next to themselves.`,
      wrongCode: `const data = new FormData();
const puppets: string[] = data.getAll("puppet");
const sketchName = data.get("sketch").name;`,
      compilerError: `index.ts(2,7): error TS2322: Type 'FormDataEntryValue[]' is not assignable to type 'string[]'.
  Type 'FormDataEntryValue' is not assignable to type 'string'.
    Type 'File' is not assignable to type 'string'.
index.ts(3,20): error TS2531: Object is possibly 'null'.
index.ts(3,39): error TS2339: Property 'name' does not exist on type 'FormDataEntryValue'.
  Property 'name' does not exist on type 'string'.`,
      code: `// file: index.html
<!doctype html>
<body><form>
  <input type="checkbox" name="puppet" value="fox" checked>
  <input type="checkbox" name="puppet" value="miller">
  <input type="checkbox" name="puppet" value="crow" checked>
  <input type="checkbox" name="newsletter">
  <input type="file" name="sketch">
</form></body>
// file: index.ts
const form = document.querySelector("form");
if (form) {
  const data = new FormData(form);
  const puppets = data.getAll("puppet").filter((entry): entry is string => typeof entry === "string");
  const sketch = data.get("sketch");

  console.log(puppets);
  console.log("newsletter:", data.has("newsletter"), data.get("newsletter"));
  if (sketch instanceof File) {
    console.log("file chosen:", sketch.size > 0, JSON.stringify(sketch.name));
  }
}`,
      compilerResult: `No errors.`,
      output: `[ 'fox', 'crow' ]
newsletter: false null
file chosen: false ""`,
      note: `filter needs the predicate entry is string. In TypeScript 5.0 a plain boolean callback leaves the element type as it was.`
    },
    {
      heading: `4.2 Reading a control directly`,
      level: `intermediate`,
      paragraphs: [
        `Sometimes you want one value while the user is typing, not a whole form. HTMLInputElement has valueAsNumber and valueAsDate beside value. valueAsNumber gives NaN for an empty box, which is more useful than Number(""), because that is 0 and looks like an answer.`,
        `Through form.elements you reach controls by name, but the result of namedItem is Element | RadioNodeList | null. The odd one in the middle appears when several controls share a name, as radio buttons do. Its value property is the value of the selected button, or an empty string. If you would rather not deal with a three-way union, look for the checked input yourself, as the example does.`
      ],
      analogy: `An empty measuring jug is not the same as a jug that measured zero. One tells you that nobody has poured yet.`,
      wrongCode: `const form = document.createElement("form");
const fare = form.elements.namedItem("fare");
console.log(fare.value);`,
      compilerError: `index.ts(3,13): error TS18047: 'fare' is possibly 'null'.
index.ts(3,18): error TS2339: Property 'value' does not exist on type 'Element | RadioNodeList'.
  Property 'value' does not exist on type 'Element'.`,
      code: `// file: index.html
<!doctype html>
<body><form>
  <input type="number" name="kilometres" value="">
  <label><input type="radio" name="fare" value="split" checked> Split</label>
  <label><input type="radio" name="fare" value="driver"> Driver pays</label>
</form></body>
// file: index.ts
const form = document.querySelector("form");
const kilometres = form?.elements.namedItem("kilometres");

if (kilometres instanceof HTMLInputElement) {
  console.log(Number(kilometres.value), kilometres.valueAsNumber);
  kilometres.value = "18.5";
  console.log(kilometres.valueAsNumber * 2);
}

const options = Array.from(form?.querySelectorAll("input") ?? []);
const fare = options.find((option) => option.name === "fare" && option.checked);
console.log("fare:", fare?.value);`,
      compilerResult: `No errors.`,
      output: `0 NaN
37
fare: split`,
      note: `Avoid form.kilometres, the old shortcut. HTMLFormElement has an index signature that makes every unknown name any, so nothing is checked, and a field called submit or action shadows the form's own member of that name.`
    }
  ]
};
