import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Newsletter campaign pipeline`,
  description: [
    `A campaign starts as a rough draft, becomes sendable once subject and audience are known, and is resolved with defaults just before it goes out. Each stage has its own type and all of them are derived from one interface.`,
    `The predicate is driven by a table of the keys that matter for sending, so the error text and the type agree on what is missing. After resolve there is not a single ?? or optional chain left. Add an optional replyTo to the interface and look at which function stops compiling. Then add "preview" to SendKeys and watch the table complain.`
  ],
  code: `type RequireKeys<T, K extends keyof T> = T & Required<Pick<T, K>>;

interface Campaign {
  id: string;
  subject?: string;
  audience?: "all" | "trial" | "paying";
  preview?: string;
  batchSize?: number;
}

type SendKeys = "subject" | "audience";
type Sendable = RequireKeys<Campaign, SendKeys>;
type Resolved = Required<Campaign>;

const sendChecks: Record<SendKeys, string> = {
  subject: "write a subject line",
  audience: "pick an audience",
};

function openTasks(campaign: Campaign): string[] {
  const keys = Object.keys(sendChecks) as SendKeys[];
  return keys.filter((key) => campaign[key] === undefined).map((key) => sendChecks[key]);
}

function isSendable(campaign: Campaign): campaign is Sendable {
  return openTasks(campaign).length === 0;
}

function resolve(campaign: Sendable): Resolved {
  return {
    id: campaign.id,
    subject: campaign.subject,
    audience: campaign.audience,
    preview: campaign.preview ?? campaign.subject.slice(0, 20),
    batchSize: campaign.batchSize ?? 500,
  };
}

function schedule(campaign: Resolved, recipients: number): string {
  const batches = Math.ceil(recipients / campaign.batchSize);
  return \`\${campaign.id}: "\${campaign.preview}" to \${campaign.audience} in \${batches} batches\`;
}

const drafts: Campaign[] = [
  { id: "spring", subject: "New routes along the coast", audience: "all" },
  { id: "trial-tips", audience: "trial" },
  { id: "invoice-info", subject: "Changes to invoices", audience: "paying", batchSize: 200 },
  { id: "empty" },
];

for (const draft of drafts) {
  if (isSendable(draft)) {
    console.log(schedule(resolve(draft), 1200));
  } else {
    console.log(\`\${draft.id}: \${openTasks(draft).join(", ")}\`);
  }
}`,
  compilerResult: `No errors.`,
  output: `spring: "New routes along the" to all in 3 batches
trial-tips: write a subject line
invoice-info: "Changes to invoices" to paying in 6 batches
empty: write a subject line, pick an audience`
};
