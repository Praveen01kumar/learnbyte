import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `Equipment rental with stackable abilities`,
  description: [
    `A rental shop lends drills, kayaks and projectors. Some items can be reserved, some need maintenance after a number of rentals, and all share a basic rent method. The abilities are mixins, and each product line picks the ones it needs.`,
    `Look at how the pieces depend on each other. Maintained overrides rent and calls super, so it needs a constraint with rent. Reservable also refines rent, by turning away anyone but the person holding the reservation. The order on the Kayak line decides which refusal the customer hears first. Hash fields keep the counters apart.`,
    `For practice, add a Deposit mixin configured with an amount, or swap the two calls in Kayak and predict the fifth line of output before you run it.`
  ],
  code: `type Constructor<T = object> = new (...args: any[]) => T;

interface Rentable {
  readonly title: string;
  rent(customer: string): string;
}

class Equipment implements Rentable {
  constructor(readonly title: string, readonly centsPerDay: number) {}
  rent(customer: string): string {
    return \`\${customer} takes the \${this.title}\`;
  }
}

function Reservable<Base extends Constructor<Rentable>>(BaseClass: Base) {
  return class Reservable extends BaseClass {
    #holder: string | undefined;
    reserve(customer: string): string {
      if (this.#holder !== undefined) return \`already held for \${this.#holder}\`;
      this.#holder = customer;
      return \`\${this.title} held for \${customer}\`;
    }
    rent(customer: string): string {
      if (this.#holder !== undefined && this.#holder !== customer) {
        return \`\${customer} must wait, \${this.title} is reserved\`;
      }
      this.#holder = undefined;
      return super.rent(customer);
    }
  };
}

const Maintained = (everyRentals: number) =>
  <Base extends Constructor<Rentable>>(BaseClass: Base) =>
    class Maintained extends BaseClass {
      #sinceService = 0;
      rent(customer: string): string {
        if (this.#sinceService >= everyRentals) return \`\${this.title} is due for service\`;
        this.#sinceService += 1;
        return super.rent(customer);
      }
      service(): string {
        this.#sinceService = 0;
        return \`\${this.title} serviced\`;
      }
    };

class Projector extends Reservable(Equipment) {}
class Drill extends Maintained(1)(Equipment) {}
class Kayak extends Reservable(Maintained(2)(Equipment)) {
  describe(): string {
    return \`\${this.title}, \${(this.centsPerDay / 100).toFixed(2)} a day\`;
  }
}

const kayak = new Kayak("river kayak", 3500);
console.log(kayak.describe());
console.log(kayak.reserve("Petra"));
console.log(kayak.rent("Omar"));
console.log(kayak.rent("Petra"));
console.log(kayak.rent("Omar"));
console.log(kayak.rent("Omar"));
console.log(kayak.service());

const drill = new Drill("hammer drill", 1200);
console.log(drill.rent("Lars"));
console.log(drill.rent("Lars"));

const projector = new Projector("projector", 2500);
console.log(projector.rent("School 14"));`,
  compilerResult: `No errors.`,
  output: `river kayak, 35.00 a day
river kayak held for Petra
Omar must wait, river kayak is reserved
Petra takes the river kayak
Omar takes the river kayak
river kayak is due for service
river kayak serviced
Lars takes the hammer drill
hammer drill is due for service
School 14 takes the projector`
};
