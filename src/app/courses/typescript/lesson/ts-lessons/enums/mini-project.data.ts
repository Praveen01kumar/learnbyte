import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Kennel booking desk`,
  description: [
    `A small dog kennel takes bookings as lines of text. Sizes, stages and add-ons are fixed sets, so each becomes an enum or a union, and every line passes through a parser before the rest of the program sees it.`,
    `Look for the pieces from the lesson: a string enum for the size with a price table over it, a numeric enum for the stage because the stages have an order, guards at the edge, and an exhaustive switch for the message. Add a Giant size afterwards and let the compiler tell you what is left to do.`
  ],
  code: `enum DogSize {
  Small = "small",
  Large = "large",
}

enum Stage {
  Requested = 1,
  Confirmed,
  CheckedIn,
}

interface Booking {
  dog: string;
  size: DogSize;
  nights: number;
  stage: Stage;
}

const nightlyRate: Record<DogSize, number> = {
  [DogSize.Small]: 18,
  [DogSize.Large]: 26,
};

function isDogSize(text: string): text is DogSize {
  return Object.values<string>(DogSize).includes(text);
}

function parseBooking(line: string): Booking | string {
  const [dog = "", size = "", nightsText = ""] = line.split(";");
  const nights = Number(nightsText);
  if (!isDogSize(size)) return \`\${dog}: unknown size "\${size}"\`;
  if (!Number.isInteger(nights) || nights < 1) return \`\${dog}: bad number of nights\`;
  return { dog, size, nights, stage: Stage.Requested };
}

function advance(booking: Booking): void {
  if (booking.stage === Stage.Requested) booking.stage = Stage.Confirmed;
  else if (booking.stage === Stage.Confirmed) booking.stage = Stage.CheckedIn;
}

function statusLine(booking: Booking): string {
  const total = nightlyRate[booking.size] * booking.nights;
  switch (booking.stage) {
    case Stage.Requested:
      return \`\${booking.dog} asked for \${booking.nights} nights (\${total})\`;
    case Stage.Confirmed:
      return \`\${booking.dog} is confirmed, \${total} due\`;
    case Stage.CheckedIn:
      return \`\${booking.dog} has moved in\`;
  }
}

for (const line of ["Biscuit;small;3", "Moose;large;2", "Tank;giant;1", "Pip;small;zero"]) {
  const booking = parseBooking(line);
  if (typeof booking === "string") {
    console.log("rejected", booking);
    continue;
  }
  console.log(statusLine(booking));
  advance(booking);
  console.log(statusLine(booking));
}`,
  compilerResult: `No errors.`,
  output: `Biscuit asked for 3 nights (54)
Biscuit is confirmed, 54 due
Moose asked for 2 nights (52)
Moose is confirmed, 52 due
rejected Tank: unknown size "giant"
rejected Pip: bad number of nights`
};
