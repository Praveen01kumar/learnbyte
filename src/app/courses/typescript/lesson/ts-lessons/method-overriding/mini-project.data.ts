import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Notification pipeline with safe hooks`,
  description: [
    `A shop sends notifications by mail, by text message and in a quiet variant for the night. The base class owns the sequence: check, format, deliver, record. Subclasses adapt only the hooks. Every override carries the keyword, and the example is compiled with noImplicitOverride.`,
    `Note three decisions. The channel name goes up through super() and is not fetched by a method call in the constructor. The history is #private, so no subclass can lose it. NightMailNotifier refines the inherited check with a super call and does not repeat its rules.`
  ],
  code: `interface Recipient {
  readonly name: string;
  readonly mail?: string;
  readonly phone?: string;
}

interface Outcome {
  readonly sent: boolean;
  readonly detail: string;
}

abstract class Notifier {
  readonly #history: string[] = [];

  constructor(private readonly channel: string) {}

  notify(recipient: Recipient, text: string, hour: number): Outcome {
    const problem = this.findProblem(recipient, hour);
    const outcome: Outcome = problem === undefined
      ? { sent: true, detail: this.deliver(recipient, this.format(recipient, text)) }
      : { sent: false, detail: problem };
    this.#history.push(\`\${this.channel}: \${outcome.sent ? "ok" : "no"} \${outcome.detail}\`);
    return outcome;
  }

  history(): readonly string[] {
    return [...this.#history];
  }

  protected findProblem(recipient: Recipient, hour: number): string | undefined {
    return recipient.name === "" ? "recipient without a name" : undefined;
  }

  protected format(recipient: Recipient, text: string): string {
    return \`Hello \${recipient.name}, \${text}\`;
  }

  protected abstract deliver(recipient: Recipient, message: string): string;
}

class MailNotifier extends Notifier {
  constructor(channel = "mail") {
    super(channel);
  }
  protected override findProblem(recipient: Recipient, hour: number): string | undefined {
    return super.findProblem(recipient, hour) ?? (recipient.mail ? undefined : "no mail address");
  }
  protected override deliver(recipient: Recipient, message: string): string {
    return \`to \${recipient.mail}: \${message}\`;
  }
}

class NightMailNotifier extends MailNotifier {
  constructor(private readonly quietUntil: number) {
    super("night mail");
  }
  protected override findProblem(recipient: Recipient, hour: number): string | undefined {
    return hour < this.quietUntil ? \`quiet until \${this.quietUntil}:00\` : super.findProblem(recipient, hour);
  }
}

class TextNotifier extends Notifier {
  constructor() {
    super("text");
  }
  protected override format(recipient: Recipient, text: string): string {
    return super.format(recipient, text).slice(0, 24);
  }
  protected override deliver(recipient: Recipient, message: string): string {
    return \`\${recipient.phone ?? "unknown number"} <- \${message}\`;
  }
}

const zoe: Recipient = { name: "Zoe", mail: "zoe@example.org", phone: "555-0142" };
const nameless: Recipient = { name: "", mail: "x@example.org" };
const notifiers: Notifier[] = [new MailNotifier(), new NightMailNotifier(8), new TextNotifier()];

for (const notifier of notifiers) {
  notifier.notify(zoe, "your bicycle is repaired", 6);
  notifier.notify(nameless, "your bicycle is repaired", 10);
  console.log(notifier.history().join("\\n"));
}`,
  compilerResult: `No errors.`,
  output: `mail: ok to zoe@example.org: Hello Zoe, your bicycle is repaired
mail: no recipient without a name
night mail: no quiet until 8:00
night mail: no recipient without a name
text: ok 555-0142 <- Hello Zoe, your bicycle 
text: no recipient without a name`
};
