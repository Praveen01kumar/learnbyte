import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Readonly fields`,
  level: `intermediate`,
  paragraphs: [
    `A readonly field can be set in its declaration and in the constructor of its own class, and nowhere else. Methods of the same class are refused too. It is the right default for everything an object is born with: ids, creation dates, configuration.`,
    `The benefit is less about preventing malice than about reading. If orderId is readonly you never have to search for the place where it changes. In a class with eight fields of which six are readonly, the two that move get your full attention.`,
    `readonly is purely a compile-time rule. The keyword disappears from the output, and JavaScript code that ignores your types can still assign.`
  ],
  analogy: `The serial number on a guitar is stamped in at the factory. Strings and tuning change every week, and nobody keeps an eye on the number because it stays put.`,
  wrongCode: `class Guitar {
  readonly serial: string;
  tuning = "EADGBE";

  constructor(serial: string) {
    this.serial = serial;
  }

  replaceNeck(newSerial: string): void {
    this.serial = newSerial;
  }
}`,
  compilerError: `index.ts(10,10): error TS2540: Cannot assign to 'serial' because it is a read-only property.`,
  code: `class Guitar {
  readonly serial: string;
  tuning = "EADGBE";

  constructor(serial: string) {
    this.serial = serial.toUpperCase();
  }

  dropD(): void {
    this.tuning = "DADGBE";
  }
}

const acoustic = new Guitar("ac-1967-03");
acoustic.dropD();
console.log(acoustic.serial, acoustic.tuning);`,
  compilerResult: `No errors.`,
  output: `AC-1967-03 DADGBE`,
  note: `Start with readonly on every field and remove it when a method needs to assign. The remaining modifiers then carry information.`,
  mistakes: [
    `Believing readonly makes the object behind the field immutable. It fixes the reference, not the contents.`,
    `Using readonly as protection against outside input or plain JavaScript callers. Use a #private field with a getter if it must hold at runtime.`
  ],
  edgeCases: [
    `readonly does not affect assignability. An object with a readonly field can be passed where a mutable one is expected, and changed there.`
  ],
  subsections: [
    {
      heading: `3.1 Readonly arrays and objects inside a field`,
      level: `intermediate`,
      paragraphs: [
        `With readonly items: string[] nobody can replace the array, yet push still works, since the array itself is mutable. To protect the contents as well, make the element type readonly: readonly items: readonly string[]. Both words have a job, one for the field and one for the array.`,
        `Inside the class you may still want to add things. Keep a private mutable array and expose a readonly view of it.`
      ],
      analogy: `The noticeboard is bolted to the wall, so nobody carries it off. Whether people may pin things on it is a separate rule.`,
      wrongCode: `class Exhibition {
  readonly title = "Glass and Light";
  readonly rooms: readonly string[] = ["Foyer", "East wing"];
}

const show = new Exhibition();
show.rooms.push("Cellar");`,
      compilerError: `index.ts(7,12): error TS2339: Property 'push' does not exist on type 'readonly string[]'.`,
      code: `class Exhibition {
  readonly title = "Glass and Light";
  private readonly openRooms: string[] = ["Foyer"];

  get rooms(): readonly string[] {
    return this.openRooms;
  }

  open(room: string): void {
    if (!this.openRooms.includes(room)) {
      this.openRooms.push(room);
    }
  }
}

const show = new Exhibition();
show.open("East wing");
show.open("East wing");
console.log(show.rooms.join(" + "));`,
      compilerResult: `No errors.`,
      output: `Foyer + East wing`,
      note: `The getter returns the same array, not a copy. That costs nothing, and callers see later additions. Return [...this.openRooms] if they need a snapshot.`
    },
    {
      heading: `3.2 The assignability hole in readonly`,
      level: `advanced`,
      paragraphs: [
        `TypeScript does not compare readonly modifiers on properties when it checks assignments. Your carefully frozen object can be handed to a function that expects the mutable shape, and that function may write to it. There is no error and no warning.`,
        `readonly arrays are an exception, since they are a different type without the changing methods. For single properties, runtime protection comes from Object.freeze or from a getter without a setter.`
      ],
      analogy: `A "do not repaint" sticker on a rented van is binding for the person who sees it. The cousin who borrows the van never got to read it.`,
      wrongCode: `class WeighingScale {
  constructor(readonly maxKg: number) {}
}

function recalibrate(device: { maxKg: number }): void {
  device.maxKg = device.maxKg * 2;
}

const kitchenScale = new WeighingScale(5);
recalibrate(kitchenScale);
console.log(kitchenScale.maxKg);`,
      compilerError: `No compiler error. At runtime:
10`,
      code: `class WeighingScale {
  constructor(readonly maxKg: number) {
    Object.freeze(this);
  }
}

function recalibrate(device: { maxKg: number }): void {
  device.maxKg = device.maxKg * 2;
}

const kitchenScale = new WeighingScale(5);
try {
  recalibrate(kitchenScale);
} catch (error) {
  console.log(error instanceof TypeError ? "refused" : "other error");
}
console.log(kitchenScale.maxKg);`,
      compilerResult: `No errors.`,
      output: `refused
5`,
      note: `Freezing in a constructor breaks subclasses that add fields of their own, because the object is already closed when they start. Do it only in classes nobody extends.`
    }
  ]
};
