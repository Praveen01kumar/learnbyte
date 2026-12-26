import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Reminder templates for a dental practice`,
  description: [
    `A practice sends short messages: appointment reminders, invoices, a birthday greeting. Each template is a function with its own data. This mini-project declares the templates once and derives the names, the data each one needs and the log entries from that constant.`,
    `Three uses of typeof matter here. typeof templates provides the table, Parameters with an index provides the data for one template, and ReturnType of the factory provides the type of the outbox. The runtime operator appears where the preview decides how to print a value.`,
    `As a test, call send("invoice", ...) with an amount as text. Then add a template "recall" and count how many other lines have to change: only the one that uses it.`
  ],
  code: `const templates = {
  appointment: (data: { patient: string; at: string }) => \`\${data.patient}, we expect you at \${data.at}.\`,
  invoice: (data: { patient: string; cents: number }) =>
    \`\${data.patient}, your invoice comes to EUR \${(data.cents / 100).toFixed(2)}.\`,
  birthday: (data: { patient: string }) => \`Happy birthday, \${data.patient}!\`,
} as const;

type Templates = typeof templates;
type TemplateName = keyof Templates;
type TemplateData<Name extends TemplateName> = Parameters<Templates[Name]>[0];

function createOutbox(limit: number) {
  const sent: { template: TemplateName; body: string }[] = [];

  function send<Name extends TemplateName>(template: Name, data: TemplateData<Name>): boolean {
    if (sent.length >= limit) {
      return false;
    }
    const render = templates[template] as (data: TemplateData<Name>) => string;
    sent.push({ template, body: render(data) });
    return true;
  }

  return { send, sent: sent as readonly (typeof sent)[number][], limit };
}

type Outbox = ReturnType<typeof createOutbox>;
type Message = Outbox["sent"][number];

function countByTemplate(outbox: Outbox): Record<TemplateName, number> {
  const counts: Record<TemplateName, number> = { appointment: 0, invoice: 0, birthday: 0 };
  for (const message of outbox.sent) {
    counts[message.template] += 1;
  }
  return counts;
}

function preview(data: Record<string, string | number>): string {
  return Object.entries(data)
    .map(([key, value]) => \`\${key}=\${typeof value === "number" ? value.toLocaleString("en-US") : value}\`)
    .join(", ");
}

const outbox = createOutbox(3);
outbox.send("appointment", { patient: "Mr Lund", at: "09:40" });
outbox.send("invoice", { patient: "Ms Adeyemi", cents: 12850 });
outbox.send("birthday", { patient: "Kai" });
console.log("fourth accepted:", outbox.send("birthday", { patient: "Lou" }));

const longest = outbox.sent.reduce((a: Message, b: Message) => (a.body.length >= b.body.length ? a : b));
outbox.sent.forEach((message) => console.log(message.body));
console.log(longest.template, countByTemplate(outbox));
console.log(preview({ patient: "Ms Adeyemi", cents: 12850 }));`,
  compilerResult: `No errors.`,
  output: `fourth accepted: false
Mr Lund, we expect you at 09:40.
Ms Adeyemi, your invoice comes to EUR 128.50.
Happy birthday, Kai!
invoice { appointment: 1, invoice: 1, birthday: 1 }
patient=Ms Adeyemi, cents=12,850`
};
