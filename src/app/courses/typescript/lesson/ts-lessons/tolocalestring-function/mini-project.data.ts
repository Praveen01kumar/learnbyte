import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Conference badge desk in three languages`,
  description: [
    `The desk prints a confirmation for each guest: ticket price, share of seats taken and session start, in the guest's own format and in the time zone of the venue. Profiles come from a typed record, so a new locale cannot be added halfway. Leave out one of its fields and the file does not compile.`,
    `Every formatter is created once per profile. The confirm function only formats and joins. Special spaces are normalised in one helper, since the output goes to a label printer that knows nothing about them.`
  ],
  code: `type DeskLocale = "en-US" | "de-DE" | "es-ES";

interface DeskProfile {
  readonly greeting: string;
  readonly seats: string;
}

interface Booking {
  readonly guest: string;
  readonly locale: DeskLocale;
  readonly price: number;
  readonly startsAt: Date;
}

const venueTimeZone = "Europe/Madrid";

const profiles: Record<DeskLocale, DeskProfile> = {
  "en-US": { greeting: "Welcome", seats: "seats taken" },
  "de-DE": { greeting: "Willkommen", seats: "belegt" },
  "es-ES": { greeting: "Bienvenido", seats: "ocupado" },
};

class DeskFormatter {
  private readonly price: Intl.NumberFormat;
  private readonly share: Intl.NumberFormat;
  private readonly start: Intl.DateTimeFormat;

  constructor(private readonly locale: DeskLocale) {
    this.price = new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" });
    this.share = new Intl.NumberFormat(locale, { style: "percent" });
    this.start = new Intl.DateTimeFormat(locale, {
      timeZone: venueTimeZone,
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  confirm(booking: Booking, taken: number): string {
    const { greeting, seats } = profiles[this.locale];
    const parts = [
      \`\${greeting} \${booking.guest}\`,
      this.price.format(booking.price),
      this.start.format(booking.startsAt),
      \`\${this.share.format(taken)} \${seats}\`,
    ];
    return parts.join(" | ").replace(/\\s/g, " ");
  }
}

const desks = new Map<DeskLocale, DeskFormatter>();

function deskFor(locale: DeskLocale): DeskFormatter {
  const known = desks.get(locale);
  if (known) {
    return known;
  }
  const created = new DeskFormatter(locale);
  desks.set(locale, created);
  return created;
}

const startsAt = new Date(Date.UTC(2024, 9, 3, 7, 0));
const bookings: Booking[] = [
  { guest: "Dana", locale: "en-US", price: 1149, startsAt },
  { guest: "Jonas", locale: "de-DE", price: 1149, startsAt },
  { guest: "Lucia", locale: "es-ES", price: 899.5, startsAt },
];

bookings.forEach((booking, index) => {
  console.log(deskFor(booking.locale).confirm(booking, (index + 1) / 8));
});`,
  compilerResult: `No errors.`,
  output: `Welcome Dana | €1,149.00 | Oct 3, 2024, 9:00 AM | 13% seats taken
Willkommen Jonas | 1.149,00 € | 03.10.2024, 09:00 | 25 % belegt
Bienvenido Lucia | 899,50 € | 3 oct 2024, 9:00 | 38 % ocupado`
};
