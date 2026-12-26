import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Clinic appointment board`,
  description: [
    `A veterinary clinic keeps owners, pets and appointments in three collections, linked by ids. Any link may be missing: a pet without an owner on file, an appointment without a time, an owner without a phone number. The board has to print one line for each appointment, and it must never crash.`,
    `Watch where the questions are asked. The raw appointments are resolved in one function, which returns either a complete row or a reason. The printing code works only with complete rows. Missing phone numbers are normal and get a fallback, while an unknown pet is a data problem and is reported.`,
    `As a follow-up, make the list sort by time, and notice that the function you write needs no check at all.`
  ],
  code: `interface Owner {
  name: string;
  phone?: string;
}

interface Pet {
  name: string;
  ownerId: string | null;
}

interface RawAppointment {
  petId: string;
  time?: string | null;
}

interface BoardRow {
  time: string;
  pet: string;
  contact: string;
}

type Resolved = { ok: true; row: BoardRow } | { ok: false; reason: string };

const owners = new Map<string, Owner>([
  ["o1", { name: "Farida", phone: "555-0101" }],
  ["o2", { name: "Leo" }],
]);

const pets = new Map<string, Pet>([
  ["p1", { name: "Biscuit", ownerId: "o1" }],
  ["p2", { name: "Shadow", ownerId: "o2" }],
  ["p3", { name: "Stray cat", ownerId: null }],
]);

function contactFor(pet: Pet): string {
  if (pet.ownerId === null) {
    return "no owner on file";
  }
  const owner = owners.get(pet.ownerId);
  if (owner === undefined) {
    return \`owner \${pet.ownerId} not found\`;
  }
  return \`\${owner.name} (\${owner.phone ?? "no phone"})\`;
}

function resolve(raw: RawAppointment): Resolved {
  const pet = pets.get(raw.petId);
  if (pet === undefined) {
    return { ok: false, reason: \`unknown pet \${raw.petId}\` };
  }
  if (raw.time == null) {
    return { ok: false, reason: \`\${pet.name} has no time yet\` };
  }
  return { ok: true, row: { time: raw.time, pet: pet.name, contact: contactFor(pet) } };
}

const appointments: RawAppointment[] = [
  { petId: "p1", time: "09:00" },
  { petId: "p2", time: "09:30" },
  { petId: "p3", time: "10:15" },
  { petId: "p1", time: null },
  { petId: "p9", time: "11:00" },
];

const problems: string[] = [];
for (const raw of appointments) {
  const result = resolve(raw);
  if (result.ok) {
    console.log(\`\${result.row.time}  \${result.row.pet.padEnd(10)} \${result.row.contact}\`);
  } else {
    problems.push(result.reason);
  }
}
console.log(\`problems: \${problems.join("; ")}\`);`,
  compilerResult: `No errors.`,
  output: `09:00  Biscuit    Farida (555-0101)
09:30  Shadow     Leo (no phone)
10:15  Stray cat  no owner on file
problems: Biscuit has no time yet; unknown pet p9`
};
