import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Order form described by aliases`,
  description: [
    `An order desk accepts forms whose fields are described by data. From this description you derive the type of the finished order, so that field names and value types are written down once. The aliases do the thinking, the functions stay short.`,
    `Follow the chain from top to bottom. FieldSpec is a union alias. ValueOf turns one specification into a value type. OrderOf applies it to all fields. ParseResult is a generic union for success and failure, and Section is recursive, so that a printed summary may contain nested parts.`,
    `When it runs, add a field of kind "yesno" to the union. The compiler stops at the switch in readField, because one kind now returns nothing. ValueOf gives no such warning: its last branch quietly yields never for the new kind until you add a line there. A type that computes needs the same care as a function that does.`
  ],
  code: `type FieldSpec =
  | { kind: "text"; label: string }
  | { kind: "number"; label: string; max: number }
  | { kind: "choice"; label: string; options: readonly string[] };

type FormSpec = Record<string, FieldSpec>;

type ValueOf<Spec extends FieldSpec> = Spec extends { kind: "text" }
  ? string
  : Spec extends { kind: "number" }
    ? number
    : Spec extends { kind: "choice"; options: readonly (infer Option)[] }
      ? Option
      : never;

type OrderOf<Form extends FormSpec> = { [Name in keyof Form]: ValueOf<Form[Name]> };

type ParseResult<Value> = { ok: true; value: Value } | { ok: false; problems: string[] };

type Section = { heading: string; lines: (string | Section)[] };

const cakeForm = {
  name: { kind: "text", label: "Name" },
  guests: { kind: "number", label: "Guests", max: 60 },
  icing: { kind: "choice", label: "Icing", options: ["lemon", "cocoa"] },
} as const satisfies FormSpec;

type CakeOrder = OrderOf<typeof cakeForm>;

function readField(spec: FieldSpec, raw: string): ParseResult<string | number> {
  switch (spec.kind) {
    case "text":
      return raw === "" ? { ok: false, problems: [\`\${spec.label} is empty\`] } : { ok: true, value: raw };
    case "number": {
      const value = Number(raw);
      return value > 0 && value <= spec.max
        ? { ok: true, value }
        : { ok: false, problems: [\`\${spec.label} must be 1 to \${spec.max}\`] };
    }
    case "choice":
      return spec.options.includes(raw)
        ? { ok: true, value: raw }
        : { ok: false, problems: [\`\${spec.label} must be \${spec.options.join(" or ")}\`] };
  }
}

function parseForm<Form extends FormSpec>(form: Form, raw: Record<string, string>): ParseResult<OrderOf<Form>> {
  const values: Record<string, string | number> = {};
  const problems: string[] = [];
  for (const [name, spec] of Object.entries(form)) {
    const result = readField(spec, raw[name] ?? "");
    if (result.ok) values[name] = result.value;
    else problems.push(...result.problems);
  }
  return problems.length > 0 ? { ok: false, problems } : { ok: true, value: values as OrderOf<Form> };
}

function print(section: Section, indent = ""): string {
  const lines = section.lines.map((line) => (typeof line === "string" ? \`\${indent}  \${line}\` : print(line, \`\${indent}  \`)));
  return [\`\${indent}\${section.heading}\`, ...lines].join("\\n");
}

function summary(order: CakeOrder): Section {
  const slices = order.guests * 2;
  const icing: "lemon" | "cocoa" = order.icing;
  return { heading: \`Cake for \${order.name}\`, lines: [\`\${slices} slices\`, { heading: "Extras", lines: [\`\${icing} icing\`] }] };
}

for (const raw of [{ name: "Rosa", guests: "14", icing: "lemon" }, { name: "", guests: "90", icing: "mint" }]) {
  const result = parseForm(cakeForm, raw);
  console.log(result.ok ? print(summary(result.value)) : result.problems.join("; "));
}`,
  compilerResult: `No errors. order.guests is known as a number and order.icing as "lemon" | "cocoa", both computed from cakeForm.`,
  output: `Cake for Rosa
  28 slices
  Extras
    lemon icing
Name is empty; Guests must be 1 to 60; Icing must be lemon or cocoa`
};
