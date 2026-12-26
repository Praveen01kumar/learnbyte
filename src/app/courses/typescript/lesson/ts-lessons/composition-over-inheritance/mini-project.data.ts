import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Festival payroll without the family tree`,
  description: [
    `The old payroll had HourlyWorker, SalariedWorker, HourlyWorkerWithNightBonus and a few more. This project shows the version after the refactoring. How somebody is paid is a strategy with one method. Supplements are wrappers around such a strategy. A worker is a name and a pay plan.`,
    `The last block compares the new code with recorded results from the old one. Such a list of expected values is what lets you delete the old classes with a calm mind. A single wrong amount would be printed with both numbers.`,
    `Extend it with a cap that limits any plan to a maximum. Decide where in the chain it belongs for Bea: before or after the night bonus? The code makes you say so explicitly.`
  ],
  code: `interface Shift {
  hours: number;
  night: boolean;
}
interface PayPlan {
  cents(shifts: readonly Shift[]): number;
  describe(): string;
}

const hourly = (rate: number): PayPlan => ({
  cents: (shifts) => shifts.reduce((sum, shift) => sum + shift.hours * rate, 0),
  describe: () => \`\${rate / 100}/h\`,
});

const flatFee = (fee: number): PayPlan => ({
  cents: () => fee,
  describe: () => \`flat \${fee / 100}\`,
});

const withNightBonus = (inner: PayPlan, perNight: number): PayPlan => ({
  cents: (shifts) => inner.cents(shifts) + shifts.filter((shift) => shift.night).length * perNight,
  describe: () => \`\${inner.describe()} + \${perNight / 100} per night\`,
});

const withOvertime = (inner: PayPlan, after: number, extraPerHour: number): PayPlan => ({
  cents: (shifts) => {
    const hours = shifts.reduce((sum, shift) => sum + shift.hours, 0);
    return inner.cents(shifts) + Math.max(hours - after, 0) * extraPerHour;
  },
  describe: () => \`\${inner.describe()} + overtime after \${after}h\`,
});

class CrewMember {
  constructor(readonly name: string, private readonly plan: PayPlan) {}
  payslip(shifts: readonly Shift[]): { cents: number; line: string } {
    const cents = this.plan.cents(shifts);
    return { cents, line: \`\${this.name}: \${(cents / 100).toFixed(2)} (\${this.plan.describe()})\` };
  }
}

const weekend: Shift[] = [
  { hours: 8, night: false },
  { hours: 10, night: true },
  { hours: 6, night: true },
];

const crew = [
  new CrewMember("Ana", hourly(1500)),
  new CrewMember("Bea", withOvertime(withNightBonus(hourly(1500), 2000), 20, 750)),
  new CrewMember("Cem", withNightBonus(flatFee(30000), 2000)),
];

const recorded = new Map([["Ana", 36000], ["Bea", 43000], ["Cem", 34000]]);

for (const member of crew) {
  const slip = member.payslip(weekend);
  const before = recorded.get(member.name);
  console.log(slip.line, before === slip.cents ? "same as before" : \`was \${before}\`);
}`,
  compilerResult: `No errors.`,
  output: `Ana: 360.00 (15/h) same as before
Bea: 430.00 (15/h + 20 per night + overtime after 20h) same as before
Cem: 340.00 (flat 300 + 20 per night) same as before`
};
