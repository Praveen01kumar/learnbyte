import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Form validator with typed rules`,
  description: [
    `A garden centre wants a small validator for its order form. Each field has a list of rules, and a rule receives the value of its field and the complete form. The aim is that somebody can write the rules without a single annotation, although each field has a different type.`,
    `The heart is the type Rules, a mapped type that gives each property its own callback type. Everything that is written in the call then has a context. Change quantity to a string in the interface, and watch the rules complain.`
  ],
  code: `interface Order {
  plant: string;
  quantity: number;
  delivery: "pickup" | "van";
  postcode?: string;
}

type Rule<Form, Value> = (value: Value, form: Form) => string | undefined;
type Rules<Form> = { [Field in keyof Form]?: Rule<Form, Form[Field]>[] };

function createValidator<Form extends object>(rules: Rules<Form>) {
  return (form: Form): string[] => {
    const problems: string[] = [];
    for (const field of Object.keys(rules) as (keyof Form)[]) {
      for (const rule of rules[field] ?? []) {
        const problem = rule(form[field], form);
        if (problem !== undefined) problems.push(\`\${String(field)}: \${problem}\`);
      }
    }
    return problems;
  };
}

const validateOrder = createValidator<Order>({
  plant: [(name) => (name.trim() === "" ? "please choose a plant" : undefined)],
  quantity: [
    (count) => (Number.isInteger(count) ? undefined : "whole plants only"),
    (count) => (count > 0 && count <= 50 ? undefined : "between 1 and 50"),
  ],
  postcode: [
    (code, form) =>
      form.delivery === "van" && code === undefined ? "needed for delivery" : undefined,
    (code) => (code !== undefined && !/^\\d{4}$/.test(code) ? "four digits" : undefined),
  ],
});

const orders: Order[] = [
  { plant: "Lavender", quantity: 12, delivery: "pickup" },
  { plant: " ", quantity: 2.5, delivery: "van" },
  { plant: "Ivy", quantity: 80, delivery: "van", postcode: "12a" },
];

for (const order of orders) {
  const problems = validateOrder(order);
  console.log(order.plant.trim() || "(no plant)", "->", problems.length === 0 ? "ok" : problems.join("; "));
}`,
  compilerResult: `No errors.`,
  output: `Lavender -> ok
(no plant) -> plant: please choose a plant; quantity: whole plants only; postcode: needed for delivery
Ivy -> quantity: between 1 and 50; postcode: four digits`
};
