import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. A runtime function to match the type`,
  level: `beginner`,
  paragraphs: [
    `Sooner or later the program needs the capitalised string itself, to look up a method or print a heading. JavaScript has no built-in capitalize function, so you write one: upper-case the character at index zero, append the rest.`,
    `Typing it is where people stumble. The straightforward version returns string, and a string is too vague to index an object that has exactly three known keys. You know the result is Capitalize of whatever came in. The compiler cannot work that out from charAt and slice, because both are declared to return plain string. So you say it yourself, once, inside the helper.`,
    `Making the function generic is what carries the information across. The parameter T captures the literal the caller passed, and the return type Capitalize<T> is computed from that literal at each call.`
  ],
  analogy: `An interpreter repeats what you said in another language. You need one who mentions precisely the sentence you spoke, not one who reports that "some words were said".`,
  wrongCode: `function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const roomLabels = { Kitchen: "ground floor", Attic: "third floor" };
console.log(roomLabels[capitalize("attic")]);`,
  compilerError: `index.ts(6,13): error TS7053: Element implicitly has an 'any' type because expression of type 'string' can't be used to index type '{ Kitchen: string; Attic: string; }'.
  No index signature with a parameter of type 'string' was found on type '{ Kitchen: string; Attic: string; }'.`,
  code: `function capitalize<T extends string>(text: T): Capitalize<T> {
  return (text.charAt(0).toUpperCase() + text.slice(1)) as Capitalize<T>;
}

const roomLabels = { Kitchen: "ground floor", Attic: "third floor" };

const key = capitalize("attic");
console.log(key, "is on the", roomLabels[key]);
console.log(roomLabels[capitalize("kitchen")]);`,
  compilerResult: `No errors. The type of key is "Attic", computed from the literal argument.`,
  output: `Attic is on the third floor
ground floor`,
  note: `This is one of the few places where as is the honest tool. The type and the code do the same thing, but only you can see that, so keep the assertion inside one small tested helper.`,
  mistakes: [
    `Repeating the assertion at every call site. One wrong copy and the type no longer describes the value.`,
    `Upper-casing the whole string, or lower-casing the rest "to be tidy". Capitalize leaves the tail alone, so capitalize("eMail") must give "EMail".`
  ],
  edgeCases: [
    `The helper costs two short string operations per call. If you call it in a hot loop over a fixed set of names, compute the names once and store them.`
  ],
  subsections: [
    {
      heading: `2.1 Literals must survive until the call`,
      level: `intermediate`,
      paragraphs: [
        `The generic version only helps when the compiler still knows the literal. A const keeps it. A let widens it to string, and so does a property of an ordinary object, because either could change later. Pass a widened string and you get Capitalize<string>, which is a type of its own: any string that is already in capitalised form.`,
        `You fix this at the source. Declare the variable with const, add as const to the object, or annotate the value with the union you mean.`
      ],
      analogy: `Tell the kitchen "one soup of the day" and they know what to cook. Tell them "whatever I might fancy later" and they can prepare nothing in particular.`,
      wrongCode: `function capitalize<T extends string>(text: T): Capitalize<T> {
  return (text.charAt(0).toUpperCase() + text.slice(1)) as Capitalize<T>;
}

const gauges = { Pressure: 4.1, Humidity: 0.62 };

let selected = "pressure";
console.log(gauges[capitalize(selected)]);`,
      compilerError: `index.ts(8,13): error TS7053: Element implicitly has an 'any' type because expression of type 'Capitalize<string>' can't be used to index type '{ Pressure: number; Humidity: number; }'.`,
      code: `function capitalize<T extends string>(text: T): Capitalize<T> {
  return (text.charAt(0).toUpperCase() + text.slice(1)) as Capitalize<T>;
}

const gauges = { Pressure: 4.1, Humidity: 0.62 };
type GaugeName = Uncapitalize<keyof typeof gauges>;

let selected: GaugeName = "pressure";
console.log(gauges[capitalize(selected)]);
selected = "humidity";
console.log(gauges[capitalize(selected)]);`,
      compilerResult: `No errors.`,
      output: `4.1
0.62`,
      note: `The union annotation lets selected change and still stay inside the known names. as const would freeze it to a single one.`
    },
    {
      heading: `2.2 Capitalize<string> as a pattern`,
      level: `intermediate`,
      paragraphs: [
        `Since TypeScript 4.8, Capitalize<string> is not simplified to string. It stands for every string that would come out of Capitalize unchanged. Assign it a literal and the compiler checks the first character. Assign it an ordinary string variable and you get an error, since nobody has verified the text.`,
        `Use it when you do not know the names in advance but have a rule about how they start, for example component names in a registry. For values that arrive at runtime, pair it with a type predicate that performs the same test in JavaScript.`
      ],
      analogy: `A dress code checks how you look at the door. It does not need a list of the guests, and it cannot approve somebody who has not turned up yet.`,
      wrongCode: `const components = new Map<Capitalize<string>, string>();

components.set("Sidebar", "sidebar.html");
components.set("toolbar", "toolbar.html");`,
      compilerError: `index.ts(4,16): error TS2345: Argument of type 'string' is not assignable to parameter of type 'Capitalize<string>'.`,
      code: `type ComponentName = Capitalize<string>;

const components = new Map<ComponentName, string>();
components.set("Sidebar", "sidebar.html");

function isComponentName(text: string): text is ComponentName {
  return text.charAt(0) === text.charAt(0).toUpperCase();
}

for (const entry of ["Toolbar", "footer"]) {
  if (isComponentName(entry)) {
    components.set(entry, entry.toLowerCase() + ".html");
  } else {
    console.log("rejected:", entry);
  }
}
console.log([...components.keys()].join(", "));`,
      compilerResult: `No errors.`,
      output: `rejected: footer
Sidebar, Toolbar`,
      note: `"42nd" passes this pattern, because a digit has no upper case form and counts as unchanged. If the first character must be a letter, test for that in the predicate as well.`
    }
  ]
};
