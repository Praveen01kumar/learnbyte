import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Unions of object types`,
  level: `intermediate`,
  paragraphs: [
    `Alternatives often differ in structure. A delivery goes to an address or to a pick-up point, and the two need different data. Give each its own object type and join them.`,
    `As before, only the shared properties can be read directly. To get at the rest you have to find out which one you have. in works, a literal property works better, and the lesson on discriminated unions is devoted to the latter.`,
    `When you create a value, the compiler tries to match your object literal against the members. If none fits, the message usually speaks about the member that came closest, or about one of the members. Read it with that in mind, because it may complain about a variant you were not thinking of.`
  ],
  analogy: `The post office has one form for letters and one for parcels. Both ask for the recipient. Only the parcel form asks for the contents, and there is no field for the contents on the other.`,
  wrongCode: `interface HomeDelivery {
  customer: string;
  street: string;
}
interface PickUp {
  customer: string;
  shopId: number;
}

const order: HomeDelivery | PickUp = { customer: "Ida" };`,
  compilerError: `index.ts(10,7): error TS2322: Type '{ customer: string; }' is not assignable to type 'HomeDelivery | PickUp'.
  Property 'shopId' is missing in type '{ customer: string; }' but required in type 'PickUp'.`,
  code: `interface HomeDelivery {
  customer: string;
  street: string;
}
interface PickUp {
  customer: string;
  shopId: number;
}

function destination(order: HomeDelivery | PickUp): string {
  const target = "street" in order ? order.street : \`shop \${order.shopId}\`;
  return \`\${order.customer} -> \${target}\`;
}

console.log(destination({ customer: "Ida", street: "Elm Row 8" }));
console.log(destination({ customer: "Omar", shopId: 31 }));`,
  compilerResult: `No errors.`,
  output: `Ida -> Elm Row 8
Omar -> shop 31`,
  note: `If the shared part is large, move it into a base interface. The shorter the variants, the clearer the difference between them.`,
  mistakes: [
    `One interface with street? and shopId? instead of two. Orders with both or with neither are then valid.`,
    `Destructuring a property that only one member has directly in the parameter list. It is the same error as reading it with a dot.`
  ],
  edgeCases: [
    `Two members that are structurally identical cannot be told apart by any check on their properties, whatever their names are.`
  ],
  subsections: [
    {
      heading: `4.1 The loophole for extra properties`,
      level: `intermediate`,
      paragraphs: [
        `Object literals are checked for unknown properties. With a union the check is more relaxed than people expect: a property is acceptable if it is known in any of the members. An object with all the properties of one member and a few from another therefore passes.`,
        `For a union without a literal tag that means "both at once" is allowed. If this would be a mistake in your model, you need one of the tools in the next section or a tag.`
      ],
      analogy: `The rule says "bring a passport or a driving licence". A visitor who puts both on the desk breaks no rule, although the clerk had been expecting one document.`,
      wrongCode: `interface ByCard {
  cardNumber: string;
}
interface ByInvoice {
  company: string;
}

const payment: ByCard | ByInvoice = { cardNumber: "ends 1881", company: "Nordic Oats" };
console.log(Object.keys(payment).join(" and "));`,
      compilerError: `No compiler error. At runtime:
cardNumber and company`,
      code: `interface ByCard {
  method: "card";
  cardNumber: string;
}
interface ByInvoice {
  method: "invoice";
  company: string;
}

function settle(payment: ByCard | ByInvoice): string {
  return payment.method === "card" ? \`card \${payment.cardNumber}\` : \`invoice to \${payment.company}\`;
}

console.log(settle({ method: "card", cardNumber: "ends 1881" }));
console.log(settle({ method: "invoice", company: "Nordic Oats" }));`,
      compilerResult: `No errors.`,
      output: `card ends 1881
invoice to Nordic Oats`,
      note: `With the method property in place, the mixed object from the wrong version becomes an error, because the tag selects a single member to compare with.`
    },
    {
      heading: `4.2 Either this property or that one`,
      level: `advanced`,
      paragraphs: [
        `Sometimes a tag feels heavy. Think of options for a function where you may pass either an id or a name. The type never on an optional property forbids it: nothing can be assigned to never, so the only permitted state is absent.`,
        `Write one member per alternative and mark the other property as ?: never in each. A useful side effect is that both properties are now known in every member, so you can read them without in.`
      ],
      analogy: `A double door with an airlock: opening the left one locks the right one. There is no sign telling you what to do. The mechanism does not let you do anything else.`,
      wrongCode: `type Lookup =
  | { id: number; name?: never }
  | { name: string; id?: never };

const query: Lookup = { id: 5, name: "drill" };`,
      compilerError: `index.ts(5,7): error TS2322: Type '{ id: number; name: string; }' is not assignable to type 'Lookup'.
  Type '{ id: number; name: string; }' is not assignable to type '{ name: string; id?: undefined; }'.
    Types of property 'id' are incompatible.
      Type 'number' is not assignable to type 'undefined'.`,
      code: `type Lookup =
  | { id: number; name?: never }
  | { name: string; id?: never };

const tools = [{ id: 5, name: "drill" }, { id: 6, name: "plane" }];

function findTool(query: Lookup): string {
  const tool = query.id !== undefined
    ? tools.find((entry) => entry.id === query.id)
    : tools.find((entry) => entry.name === query.name);
  return tool ? \`\${tool.id}:\${tool.name}\` : "not in the shed";
}

console.log(findTool({ id: 6 }));
console.log(findTool({ name: "drill" }));
console.log(findTool({ name: "saw" }));`,
      compilerResult: `No errors.`,
      output: `6:plane
5:drill
not in the shed`,
      note: `It works well for two or three alternatives. Beyond that the never lines multiply, and a tag is the cleaner choice.`
    }
  ]
};
