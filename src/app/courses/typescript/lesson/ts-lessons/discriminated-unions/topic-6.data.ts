import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `6. Limits and data from outside`,
  level: `advanced`,
  paragraphs: [
    `The compiler looks for the tag on the object itself. If it sits one level deeper, as in message.meta.kind, a comparison narrows message.meta and not message. The same goes for a tag that is typed string in one of the variants: this variant can never be ruled out.`,
    `Then there is the outside world. A union in your code says nothing about what a server sends. JSON.parse(text) as Shipment only silences the compiler. An unknown tag passes, falls through the switch, and your function returns undefined although its type says string.`,
    `So check the tag when the data comes in, before the value gets the union type. Newer servers send variants that older clients do not know, and this is not an exception but the normal state of affairs. Decide what should happen in that case.`
  ],
  analogy: `The mail room of a company sorts by the department on the envelope. Envelopes with a department that has not existed for years need a tray too. Without the tray they end up under the table.`,
  wrongCode: `type Shipment = { status: "packed"; box: number } | { status: "sent"; tracking: string };

function text(shipment: Shipment): string {
  switch (shipment.status) {
    case "packed":
      return \`box \${shipment.box}\`;
    case "sent":
      return \`tracking \${shipment.tracking}\`;
  }
}

const received = JSON.parse('{"status":"returned","reason":"address"}') as Shipment;
console.log(text(received).toUpperCase());`,
  compilerError: `No compiler error. At runtime:
TypeError: Cannot read properties of undefined (reading 'toUpperCase')`,
  code: `type Shipment =
  | { status: "packed"; box: number }
  | { status: "sent"; tracking: string }
  | { status: "unsupported"; original: string };

function parseShipment(json: string): Shipment {
  const data: unknown = JSON.parse(json);
  if (typeof data === "object" && data !== null && "status" in data) {
    if (data.status === "packed" && "box" in data && typeof data.box === "number") {
      return { status: "packed", box: data.box };
    }
    if (data.status === "sent" && "tracking" in data && typeof data.tracking === "string") {
      return { status: "sent", tracking: data.tracking };
    }
    return { status: "unsupported", original: String(data.status) };
  }
  return { status: "unsupported", original: "no status" };
}

for (const json of ['{"status":"sent","tracking":"Z81"}', '{"status":"returned"}', "[]"]) {
  console.log(JSON.stringify(parseShipment(json)));
}`,
  compilerResult: `No errors.`,
  output: `{"status":"sent","tracking":"Z81"}
{"status":"unsupported","original":"returned"}
{"status":"unsupported","original":"no status"}`,
  note: `The variant unsupported is part of the union, so every switch in the program has to say what it does with it.`,
  mistakes: [
    `Adding { status: string } to the union for unknown values. It takes the narrowing away from all the other variants.`,
    `Validating the tag and forgetting the properties that go with it.`
  ],
  edgeCases: [
    `Changing a tag in stored data is a migration. Keep reading the old value for a while, or convert old records when loading them.`
  ],
  subsections: [
    {
      heading: `6.1 Tags inside nested objects`,
      level: `intermediate`,
      paragraphs: [
        `If you cannot change the form of the data, there are two ways to deal with a nested tag. Use a predicate that checks the inner property and names the outer type. Or convert the value on arrival and lift the tag to the top.`,
        `Lifting is more work once and less work afterwards. All later code can use a normal switch.`
      ],
      analogy: `If the label is on the inside of the box, every person on the way has to open it. The first one who opens it could write the word on the outside for all the rest.`,
      wrongCode: `type Envelope =
  | { meta: { kind: "bill" }; amount: number }
  | { meta: { kind: "advert" }; brand: string };

function sort(envelope: Envelope): string {
  return envelope.meta.kind === "bill" ? \`pay \${envelope.amount}\` : "bin";
}`,
      compilerError: `index.ts(6,58): error TS2339: Property 'amount' does not exist on type 'Envelope'.
  Property 'amount' does not exist on type '{ meta: { kind: "advert"; }; brand: string; }'.`,
      code: `type Envelope =
  | { meta: { kind: "bill" }; amount: number }
  | { meta: { kind: "advert" }; brand: string };
type EnvelopeOf<K extends Envelope["meta"]["kind"]> = Extract<Envelope, { meta: { kind: K } }>;

function isKind<K extends Envelope["meta"]["kind"]>(envelope: Envelope, kind: K): envelope is EnvelopeOf<K> {
  return envelope.meta.kind === kind;
}

function sort(envelope: Envelope): string {
  if (isKind(envelope, "bill")) {
    return \`pay \${envelope.amount}\`;
  }
  return \`bin the \${envelope.brand} leaflet\`;
}

console.log(sort({ meta: { kind: "bill" }, amount: 64 }));
console.log(sort({ meta: { kind: "advert" }, brand: "Sofaland" }));`,
      compilerResult: `No errors.`,
      output: `pay 64
bin the Sofaland leaflet`,
      note: `The predicate is a promise that you make to the compiler. Keep it to the single comparison and there is little to get wrong.`
    },
    {
      heading: `6.2 Updating a variant safely`,
      level: `advanced`,
      paragraphs: [
        `{ ...widget, size: 5 } on a union spreads each variant and adds the property. If size does not exist in one of them, the result fits no variant exactly, and depending on the types you get an error or an object with a stray property.`,
        `Narrow first, then spread. If the change applies to a property that all the variants have, a generic function that returns T keeps the variant intact for the caller.`
      ],
      analogy: `Changing the oil works for cars with an engine. The workshop asks about the type of car before it opens the bonnet, since the electric one in the queue has nothing to drain.`,
      wrongCode: `type Widget = { kind: "gauge"; max: number } | { kind: "label"; text: string };

function resize(widget: Widget, max: number): Widget {
  widget.max = max;
  return widget;
}`,
      compilerError: `index.ts(4,10): error TS2339: Property 'max' does not exist on type 'Widget'.
  Property 'max' does not exist on type '{ kind: "label"; text: string; }'.`,
      code: `type Widget = { id: number; hidden: boolean } & (
  | { kind: "gauge"; max: number }
  | { kind: "label"; text: string }
);

function setMax(widget: Widget, max: number): Widget {
  return widget.kind === "gauge" ? { ...widget, max } : widget;
}

function hide<T extends Widget>(widget: T): T {
  return { ...widget, hidden: true };
}

const gauge = { id: 1, hidden: false, kind: "gauge", max: 10 } satisfies Widget;
const hiddenGauge = hide(gauge);
console.log(setMax(gauge, 50));
console.log(hiddenGauge.hidden, hiddenGauge.max);`,
      compilerResult: `No errors.`,
      output: `{ id: 1, hidden: false, kind: 'gauge', max: 50 }
true 10`,
      note: `hide returns T, so max can be read on the result without another check. A return type of Widget would have forgotten which variant went in.`
    }
  ]
};
