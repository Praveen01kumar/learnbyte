import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Course certificates from one template`,
  description: [
    `An education centre prints certificates for different kinds of courses. The base class fixes the process: check, title, body, footer. Subclasses decide when a course counts as passed and what the text says. One subclass extends another one and adds to its text with super.`,
    `Note how issueAll works only with the base type. As an experiment, add a class for a swimming badge without touching issueAll, and leave out one of the abstract members first to see the message. The project is compiled with noImplicitOverride, so also remove the word override from heading in ExamCertificate and read what the compiler says.`
  ],
  code: `abstract class Certificate {
  constructor(protected readonly participant: string, protected readonly course: string) {}

  issue(): string {
    const problem = this.problem();
    if (problem !== undefined) {
      return \`\${this.participant}: no certificate, \${problem}\`;
    }
    return [this.heading(), ...this.body(), this.footer()].join(" / ");
  }

  protected abstract problem(): string | undefined;
  protected abstract body(): string[];

  protected heading(): string {
    return \`CERTIFICATE \${this.participant}\`;
  }
  protected footer(): string {
    return \`Course: \${this.course}\`;
  }
}

class AttendanceCertificate extends Certificate {
  constructor(participant: string, course: string, protected readonly hours: number) {
    super(participant, course);
  }

  protected override problem(): string | undefined {
    return this.hours < 10 ? \`only \${this.hours} of 10 hours attended\` : undefined;
  }
  protected override body(): string[] {
    return [\`\${this.hours} hours attended\`];
  }
}

class ExamCertificate extends AttendanceCertificate {
  constructor(participant: string, course: string, hours: number, private readonly score: number) {
    super(participant, course, hours);
  }

  protected override problem(): string | undefined {
    return super.problem() ?? (this.score < 50 ? \`exam score \${this.score}\` : undefined);
  }
  protected override body(): string[] {
    return [...super.body(), \`exam score \${this.score}\`];
  }
  protected override heading(): string {
    return this.score >= 90 ? \`\${super.heading()} WITH HONOURS\` : super.heading();
  }
}

function issueAll(certificates: Certificate[]): void {
  for (const certificate of certificates) {
    console.log(certificate.issue());
  }
}

issueAll([
  new AttendanceCertificate("Mirela", "Bookbinding", 14),
  new AttendanceCertificate("Jonas", "Bookbinding", 6),
  new ExamCertificate("Aylin", "First aid", 12, 94),
  new ExamCertificate("Colm", "First aid", 16, 41),
  new ExamCertificate("Bea", "First aid", 4, 99),
]);`,
  compilerResult: `No errors.`,
  output: `CERTIFICATE Mirela / 14 hours attended / Course: Bookbinding
Jonas: no certificate, only 6 of 10 hours attended
CERTIFICATE Aylin WITH HONOURS / 12 hours attended / exam score 94 / Course: First aid
Colm: no certificate, exam score 41
Bea: no certificate, only 4 of 10 hours attended`
};
