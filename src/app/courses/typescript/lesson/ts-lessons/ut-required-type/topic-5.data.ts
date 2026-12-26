import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. Requiring only certain keys`,
  level: `advanced`,
  paragraphs: [
    `Often a value is complete enough for one purpose. To ship an order you need the address, while the gift message can stay empty. Turning everything into required properties would shut out good data.`,
    `The recipe is an intersection: T & Required<Pick<T, K>>. Pick selects the keys you care about, Required strips their question marks, and combining the result with the original T brings back the other properties. For a key that is optional in one half and required in the other, required wins.`,
    `Constrain K with extends keyof T. A misspelled key is then reported on the spot instead of producing a type that demands nothing new.`
  ],
  analogy: `The post office wants a street and a town. It does not care that you skipped the line for the building's name. A courier with a van might, and then he asks for that line too.`,
  wrongCode: `type RequireKeys<T, K extends keyof T> = T & Required<Pick<T, K>>;

interface WebOrder {
  id: string;
  address?: string;
  giftNote?: string;
}

const order: RequireKeys<WebOrder, "address"> = { id: "W-1", giftNote: "Enjoy" };
type Typo = RequireKeys<WebOrder, "adress">;`,
  compilerError: `index.ts(9,7): error TS2322: Type '{ id: string; giftNote: string; }' is not assignable to type 'RequireKeys<WebOrder, "address">'.
  Property 'address' is missing in type '{ id: string; giftNote: string; }' but required in type 'Required<Pick<WebOrder, "address">>'.
index.ts(10,35): error TS2344: Type '"adress"' does not satisfy the constraint 'keyof WebOrder'.`,
  code: `type RequireKeys<T, K extends keyof T> = T & Required<Pick<T, K>>;

interface WebOrder {
  id: string;
  address?: string;
  giftNote?: string;
}

type Shippable = RequireKeys<WebOrder, "address">;

function isShippable(order: WebOrder): order is Shippable {
  return order.address !== undefined;
}

function shippingLabel(order: Shippable): string {
  const note = order.giftNote === undefined ? "" : " (gift)";
  return \`\${order.id} -> \${order.address.toUpperCase()}\${note}\`;
}

const orders: WebOrder[] = [{ id: "W-1" }, { id: "W-2", address: "Quay 9", giftNote: "Enjoy" }];
console.log(orders.filter(isShippable).map(shippingLabel));`,
  compilerResult: `No errors.`,
  output: `[ 'W-2 -> QUAY 9 (gift)' ]`,
  note: `Name the result after what it allows. Shippable tells a reader more than OrderWithAddress, and it survives the day shipping needs a phone number as well.`,
  mistakes: [
    `Creating a second interface with the property repeated as required. It drifts away from the first one.`,
    `Using Omit<T, K> & Required<Pick<T, K>> on a union of object types. Omit collapses the union to its common properties.`
  ],
  edgeCases: [
    `The intersection displays as a formula in tooltips. A mapped type that copies it, { [K in keyof X]: X[K] }, gives a flat listing if the messages bother you.`
  ],
  subsections: [
    {
      heading: `5.1 Form steps with growing guarantees`,
      level: `intermediate`,
      paragraphs: [
        `A wizard with three steps can be typed as a chain. Each step demands the fields that the step before has collected. The function for the last page cannot be called with a value that skipped page one.`,
        `The state object at runtime is one plain object that grows. The types describe how far along it is.`
      ],
      analogy: `At an airport you get a boarding pass at the first desk, a stamp at the second and a seat at the third. The person at the gate does not repeat the first two checks, because you could not have got there without them.`,
      wrongCode: `interface Signup {
  email?: string;
  city?: string;
  plan?: "free" | "pro";
}

type AfterContact = Signup & Required<Pick<Signup, "email">>;
type AfterAddress = AfterContact & Required<Pick<Signup, "city">>;

function choosePlan(state: AfterAddress): string {
  return \`\${state.email} in \${state.city}\`;
}

const contact: AfterContact = { email: "kai@example.com" };
choosePlan(contact);`,
      compilerError: `index.ts(15,12): error TS2345: Argument of type 'AfterContact' is not assignable to parameter of type 'AfterAddress'.
  Type 'AfterContact' is not assignable to type 'Required<Pick<Signup, "city">>'.
    Types of property 'city' are incompatible.
      Type 'string | undefined' is not assignable to type 'string'.
        Type 'undefined' is not assignable to type 'string'.`,
      code: `interface Signup {
  email?: string;
  city?: string;
  plan?: "free" | "pro";
}

type AfterContact = Signup & Required<Pick<Signup, "email">>;
type AfterAddress = AfterContact & Required<Pick<Signup, "city">>;

const addContact = (state: Signup, email: string): AfterContact => ({ ...state, email });
const addAddress = (state: AfterContact, city: string): AfterAddress => ({ ...state, city });

function choosePlan(state: AfterAddress, plan: "free" | "pro"): Required<Signup> {
  return { ...state, plan };
}

const contact = addContact({}, "kai@example.com");
const address = addAddress(contact, "Bergen");
console.log(choosePlan(address, "pro"));`,
      compilerResult: `No errors.`,
      output: `{ email: 'kai@example.com', city: 'Bergen', plan: 'pro' }`,
      note: `choosePlan returns Required<Signup>, the finished form. If somebody adds a fourth field, this function is the one that complains.`
    },
    {
      heading: `5.2 At least one of several keys`,
      level: `advanced`,
      paragraphs: [
        `A contact entry needs a phone number or an email address, and either will do. Neither the optional type nor Required says that. A union of "this one required, the others as they were" does.`,
        `The mapped type below builds one variant for each key and then reads all of them out as a union with [K]. The -? is necessary: without it the lookup would also return undefined, because the mapping would inherit the optional markers.`
      ],
      analogy: `A locksmith asks for an identity card or a passport. Bringing both is fine. Bringing a library card and a smile is not.`,
      wrongCode: `type AtLeastOne<T, K extends keyof T = keyof T> = {
  [P in K]-?: T & Required<Pick<T, P>>;
}[K];

interface Reachable {
  phone?: string;
  email?: string;
}

const nobody: AtLeastOne<Reachable> = {};`,
      compilerError: `index.ts(10,7): error TS2322: Type '{}' is not assignable to type 'AtLeastOne<Reachable, keyof Reachable>'.`,
      code: `type AtLeastOne<T, K extends keyof T = keyof T> = {
  [P in K]-?: T & Required<Pick<T, P>>;
}[K];

interface Reachable {
  phone?: string;
  email?: string;
}

function contactLine(person: AtLeastOne<Reachable>): string {
  return [person.phone, person.email].filter((entry) => entry !== undefined).join(" or ");
}

console.log(contactLine({ phone: "555-0134" }));
console.log(contactLine({ phone: "555-0134", email: "desk@example.com" }));`,
      compilerResult: `No errors.`,
      output: `555-0134
555-0134 or desk@example.com`,
      note: `With a dozen keys the union has a dozen members and the error messages grow with it. Pass the two or three relevant keys as the second argument.`
    }
  ]
};
