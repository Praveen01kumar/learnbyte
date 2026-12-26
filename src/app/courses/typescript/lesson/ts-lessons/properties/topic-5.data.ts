import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `5. How fields are emitted and useDefineForClassFields`,
  level: `advanced`,
  paragraphs: [
    `TypeScript had class fields long before JavaScript did, and back then it turned them into assignments in the constructor. The later standard chose a different meaning: a field is defined on the new object, even without a value. The option useDefineForClassFields picks between the two. It defaults to true when the target is ES2022 or newer, and to false below that.`,
    `For most classes both variants give the same result. Differences appear in three situations: a field without an initial value, a field that a subclass declares again, and a field with the same name as an accessor in the base class.`,
    `Angular 16 projects are a place where you meet this in practice. The CLI sets the target to ES2022 and useDefineForClassFields to false, to keep the older behaviour that existing code relies on. In the snippets below, the first is checked with the plain ES2022 defaults and the second with the tsconfig shown.`
  ],
  analogy: `Two movers unpack a labelled but empty box. One puts it on the shelf anyway, since it has a label. The other throws it out because nothing is in it. Later somebody looks for the box.`,
  tsconfig: `{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": false
  }
}`,
  wrongCode: `class BaseWidget {
  colour = "grey";
}

class AlertWidget extends BaseWidget {
  colour: string;
}`,
  compilerError: `index.ts(6,3): error TS2564: Property 'colour' has no initializer and is not definitely assigned in the constructor.
index.ts(6,3): error TS2612: Property 'colour' will overwrite the base property in 'BaseWidget'. If this is intentional, add an initializer. Otherwise, add a 'declare' modifier or remove the redundant declaration.`,
  code: `class Tent {
  persons = 2;
  repairedOn?: string;
}

const tent = new Tent();
console.log("repairedOn" in tent);
console.log(Object.keys(tent));`,
  compilerResult: `No errors.`,
  emittedJs: `class Tent {
    constructor() {
        this.persons = 2;
    }
}
const tent = new Tent();
console.log("repairedOn" in tent);
console.log(Object.keys(tent));`,
  output: `false
[ 'persons' ]`,
  note: `With the setting shown here the field without a value leaves no trace. Under the ES2022 default the first line would print true. Never build logic on which keys exist.`,
  mistakes: [
    `Raising the target without running the tests. The compiler accepts the project, but fields may be initialised in a different way.`,
    `Copying a tsconfig from another project and losing useDefineForClassFields: false in an Angular 16 application.`
  ],
  edgeCases: [
    `Decorated fields in the experimentalDecorators style expect the older assignment behaviour. Property decorators that install an accessor on the prototype are hidden by a defined field.`
  ],
  subsections: [
    {
      heading: `5.1 Redeclaring a field in a subclass with declare`,
      level: `advanced`,
      paragraphs: [
        `Sometimes a subclass knows more about a field than its parent. The parent says event: BaseEvent, the child knows it is a click. Writing the field again with the narrower type would, with standard semantics, create it a second time and overwrite the value with undefined. The compiler catches that as TS2612.`,
        `The modifier declare solves it. A declared field changes the type only and is not emitted at all.`
      ],
      analogy: `Adding "the blue one" on an existing parcel label does not send a second, empty parcel. A second label with a new number would.`,
      wrongCode: `interface Cargo {
  kg: number;
}
interface FrozenCargo extends Cargo {
  celsius: number;
}

class Truck {
  constructor(readonly cargo: Cargo) {}
}

class FreezerTruck extends Truck {
  readonly cargo: FrozenCargo;
  constructor(cargo: FrozenCargo) {
    super(cargo);
  }
}`,
      compilerError: `index.ts(13,12): error TS2564: Property 'cargo' has no initializer and is not definitely assigned in the constructor.
index.ts(13,12): error TS2612: Property 'cargo' will overwrite the base property in 'Truck'. If this is intentional, add an initializer. Otherwise, add a 'declare' modifier or remove the redundant declaration.`,
      code: `interface Cargo {
  kg: number;
}
interface FrozenCargo extends Cargo {
  celsius: number;
}

class Truck {
  constructor(readonly cargo: Cargo) {}
}

class FreezerTruck extends Truck {
  declare readonly cargo: FrozenCargo;

  constructor(cargo: FrozenCargo) {
    super(cargo);
  }
}

const truck = new FreezerTruck({ kg: 900, celsius: -18 });
console.log(truck.cargo.kg, truck.cargo.celsius);`,
      compilerResult: `No errors.`,
      emittedJs: `class Truck {
    cargo;
    constructor(cargo) {
        this.cargo = cargo;
    }
}
class FreezerTruck extends Truck {
    constructor(cargo) {
        super(cargo);
    }
}
const truck = new FreezerTruck({ kg: 900, celsius: -18 });
console.log(truck.cargo.kg, truck.cargo.celsius);`,
      output: `900 -18`,
      note: `declare is a promise you make. The compiler does not check that the parent really stores the narrower type, so keep the constructor parameter equally narrow.`
    },
    {
      heading: `5.2 Fields and accessors with the same name`,
      level: `advanced`,
      paragraphs: [
        `A parent class may offer a property as a getter and setter pair. If a subclass declares a plain field with that name, assignment semantics would call the setter while define semantics creates a new property that hides it. Same source, opposite behaviour.`,
        `To avoid that, TypeScript refuses the mix with TS2610. Assign in the constructor if you want the setter to run, or override the accessor itself.`
      ],
      analogy: `Your front door has a bell that rings in the kitchen. Painting a picture of a button over it gives visitors something to press, and the kitchen stays silent.`,
      wrongCode: `class VolumeControl {
  #level = 5;
  get level(): number {
    return this.#level;
  }
  set level(value: number) {
    this.#level = Math.min(Math.max(value, 0), 10);
  }
}

class LoudControl extends VolumeControl {
  level = 99;
}`,
      compilerError: `index.ts(12,3): error TS2610: 'level' is defined as an accessor in class 'VolumeControl', but is overridden here in 'LoudControl' as an instance property.`,
      code: `class VolumeControl {
  #level = 5;
  get level(): number {
    return this.#level;
  }
  set level(value: number) {
    this.#level = Math.min(Math.max(value, 0), 10);
  }
}

class LoudControl extends VolumeControl {
  constructor() {
    super();
    this.level = 99;
  }
}

console.log(new VolumeControl().level);
console.log(new LoudControl().level);`,
      compilerResult: `No errors.`,
      output: `5
10`,
      note: `Because the assignment goes through the setter, 99 is limited to 10. The rule of the parent stays in force.`
    }
  ]
};
