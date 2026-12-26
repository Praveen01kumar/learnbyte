import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `A typed repository for a makerspace`,
  description: [
    `A makerspace books machines and workshops. Both are stored the same way, so one repository class should serve both, and each entity should bring its own derived types. The helpers from this lesson are collected at the top, as they would be in a types file.`,
    `Follow a machine through the program. It is created without generated fields and with an optional status, stored complete, patched without its id, and returned deeply readonly, so nobody can change the stored data through the back door. A good extension is a workshop field that is required only for published workshops.`
  ],
  code: `type Prettify<T> = { [K in keyof T]: T[K] } & {};
type PartialBy<T, K extends keyof T> = Prettify<Omit<T, K> & Partial<Pick<T, K>>>;
type DeepReadonly<T> = T extends (...args: never[]) => unknown ? T
  : T extends object ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
  : T;

interface Entity {
  id: number;
  version: number;
}

type CreateInput<T extends Entity> = Prettify<Omit<T, keyof Entity>>;
type Patch<T extends Entity> = Partial<CreateInput<T>>;

interface Machine extends Entity {
  name: string;
  status: "ready" | "service";
  safety: { goggles: boolean; courses: string[] };
}

interface Workshop extends Entity {
  title: string;
  seats: number;
}

type MachineInput = PartialBy<CreateInput<Machine>, "status">;

class Repository<T extends Entity> {
  private rows = new Map<number, T>();

  constructor(private readonly build: (input: CreateInput<T>, meta: Entity) => T) {}

  create(input: CreateInput<T>): DeepReadonly<T> {
    return this.store(this.build(input, { id: this.rows.size + 1, version: 1 }));
  }

  update(id: number, patch: Patch<T>): DeepReadonly<T> | undefined {
    const current = this.rows.get(id);
    if (current === undefined) return undefined;
    return this.store({ ...current, ...patch, version: current.version + 1 });
  }

  private store(row: T): DeepReadonly<T> {
    this.rows.set(row.id, row);
    return row as DeepReadonly<T>;
  }
}

const machines = new Repository<Machine>((input, meta) => ({ ...input, ...meta }));
const workshops = new Repository<Workshop>((input, meta) => ({ ...input, ...meta }));

const addMachine = (input: MachineInput) => machines.create({ status: "ready", ...input });

const laser = addMachine({ name: "Laser cutter", safety: { goggles: true, courses: ["laser-1"] } });
console.log(laser.id, laser.name, laser.status);

const inService = machines.update(laser.id, { status: "service" });
console.log(inService?.status, "version", inService?.version);
console.log(machines.update(42, { name: "Ghost" }));

const welding = workshops.create({ title: "Welding basics", seats: 6 });
console.log(workshops.update(welding.id, { seats: 8 }));

// @ts-expect-error the stored data is readonly at every level
const attempt = () => laser.safety.courses.push("none");
console.log(typeof attempt);`,
  compilerResult: `No errors.`,
  output: `1 Laser cutter ready
service version 2
undefined
{ title: 'Welding basics', seats: 8, id: 1, version: 2 }
function`
};
