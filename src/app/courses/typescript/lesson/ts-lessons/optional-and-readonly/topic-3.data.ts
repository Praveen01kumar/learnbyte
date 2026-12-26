import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. readonly properties`,
  level: `intermediate`,
  paragraphs: [
    `Putting readonly in front of a property name tells the compiler that nobody may assign to it after the object has been built. The syntax is as small as it gets: readonly slotId: string. You can use it in interfaces, type aliases, classes and object types, and you can combine it with the optional marker (readonly phone?: string) when you need both.`,
    `The check is done on assignments. Every time the compiler sees obj.prop = value, obj.prop += 1 or obj.prop++, it asks whether prop is readonly on the type of obj and reports TS2540, "Cannot assign to 'slotId' because it is a read-only property", if it is. Object literals are exempt at creation time, which is how you can give the property a value in the first place. Calling a method on the value, like array.push, is not an assignment, and that is the first gap to be aware of: readonly protects the property slot, not the thing stored in it.`,
    `The most important fact about readonly is that it exists only in the type system. The emitted JavaScript has no trace of it, nothing is frozen, and the property is as writable at runtime as any other. Think of it as a promise your code makes to itself, checked by the compiler, and not as a lock.`
  ],
  analogy: `The serial number printed on a laptop is part of the laptop, and the shop's rules say nobody changes it. Nothing physically stops a determined person from scratching it off. The rule is there so that honest staff do not do it by accident.`,
  wrongCode: `interface SaveSlot {
  readonly slotId: string;
  playerName: string;
  level: number;
}

const slot: SaveSlot = { slotId: "slot-01", playerName: "Ravi", level: 4 };
slot.slotId = "slot-02";`,
  code: `interface SaveSlot {
  readonly slotId: string;
  playerName: string;
  level: number;
}

const slot: SaveSlot = { slotId: "slot-01", playerName: "Ravi", level: 4 };
slot.level = 5;
slot.playerName = "Ravi K";
console.log(slot);`,
  note: `readonly applies to the property, so slot.level++ is fine and slot.slotId++ is TS2540. Compound assignments count as assignments.`,
  mistakes: [
    `Believing readonly makes the value immutable at runtime. It does not, and neither does it stop code that is not type-checked, such as a JavaScript caller or an any-typed value.`,
    `Expecting readonly on an array-typed property to stop push. The property cannot be reassigned, but the array it points to is still mutable unless its own type is readonly string[].`,
    `Marking a property readonly and then trying to set it later from a method, an init function or a "load" step. If it needs to be set after construction, it is not readonly. Build the whole object first, then hand it out.`
  ],
  edgeCases: [
    `A readonly property can be assigned inside the constructor of the class that declares it, but not in a method and not in a subclass constructor, even when the subclass calls super first.`,
    `Mapped types and readonly interact. Readonly<T> adds the modifier to every property, and -readonly inside a mapped type removes it. Both are covered in 3.4, and the modifier-preserving behaviour of Pick and Omit is in topic 6.`
  ],
  subsections: [
    {
      heading: `3.1 readonly versus const`,
      level: `beginner`,
      paragraphs: [
        `People mix these two up because both say "do not change this". const protects a variable: the name cannot be pointed at a different value, and reassigning it is TS2588, "Cannot assign to 'maxLevel' because it is a constant". readonly protects a property: the slot on an object cannot receive a new value. They guard different things, and neither one cares about the other.`,
        `The consequence is that a const object is still full of writable properties. const profile = { level: 4 } lets you write profile.level = 5 all day. In the opposite direction, a let variable whose type has readonly properties can be reassigned to a whole new object, while each individual property stays locked. You often want both: const for the binding, readonly for the fields.`
      ],
      analogy: `A hotel key card (the variable) always opens room 12. That is const. The furniture inside the room (the properties) may be bolted down or movable. Bolted-down furniture is readonly. A fixed room number does not bolt anything down, and bolted furniture does not stop the hotel from moving you to a different room.`,
      wrongCode: `const maxLevel = 50;
maxLevel = 60;`,
      code: `const profile = { name: "Ravi", level: 4 };
profile.level = 5;

interface Checkpoint {
  readonly area: string;
  readonly score: number;
}

let checkpoint: Checkpoint = { area: "Cave", score: 120 };
checkpoint = { area: "Tower", score: 300 };

console.log(profile);
console.log(checkpoint);`,
      note: `A quick way to remember it: const is about the name on the left of the equals sign, readonly is about the dot after an object name.`,
      compilerError: `index.ts(2,1): error TS2588: Cannot assign to 'maxLevel' because it is a constant.`,
      compilerResult: `No errors.`,
      output: `{ name: 'Ravi', level: 5 }
{ area: 'Tower', score: 300 }`
    },
    {
      heading: `3.2 readonly in classes and parameter properties`,
      level: `intermediate`,
      paragraphs: [
        `In a class, a readonly field may be given its value either where it is declared or inside the constructor, and nowhere else. A method that tries to assign it gets TS2540 again. This is the idiom for identifiers, creation timestamps and other values that must be decided once when the object is made.`,
        `Parameter properties shorten the common case. Writing constructor(readonly id: string, public playerName: string) declares the two fields and assigns them from the arguments in one go, with id locked and playerName writable. The emitted JavaScript shows exactly what that shorthand stands for: field declarations followed by this.id = id and this.playerName = playerName inside the constructor. Nothing in the output mentions readonly.`,
        `Subclasses are a stricter audience than you might expect. A derived class cannot assign a readonly field of its base class either, even in its own constructor, because the field belongs to the base class declaration. If you need a different starting value, take it as a constructor argument and pass it up with super(...).`
      ],
      analogy: `The number on a passport is written when the passport is issued. The passport office is the only place that can write it, once. After that, the holder can change their address in the booklet (a writable field) but not the number.`,
      wrongCode: `class SaveFile {
  readonly version = 1;

  upgrade(): void {
    this.version = 2;
  }
}`,
      code: `class SaveFile {
  readonly version = 1;
  readonly createdAt: number;

  constructor(readonly id: string, public playerName: string) {
    this.createdAt = 1700000000000;
  }

  rename(next: string): void {
    this.playerName = next;
  }
}

const file = new SaveFile("slot-02", "Ravi");
file.rename("Ravi K");
console.log(file);`,
      note: `With target ES2022 the class fields stay as real fields (useDefineForClassFields is on by default for that target). With older targets the compiler moves the initializers into the constructor.`,
      compilerError: `index.ts(5,10): error TS2540: Cannot assign to 'version' because it is a read-only property.`,
      compilerResult: `No errors.`,
      output: `SaveFile {
  id: 'slot-02',
  playerName: 'Ravi K',
  version: 1,
  createdAt: 1700000000000
}`,
      emittedJs: `class SaveFile {
    id;
    playerName;
    version = 1;
    createdAt;
    constructor(id, playerName) {
        this.id = id;
        this.playerName = playerName;
        this.createdAt = 1700000000000;
    }
    rename(next) {
        this.playerName = next;
    }
}
const file = new SaveFile("slot-02", "Ravi");
file.rename("Ravi K");
console.log(file);`
    },
    {
      heading: `3.3 readonly is a compile-time promise`,
      level: `intermediate`,
      paragraphs: [
        `Because the emitted JavaScript is identical with or without readonly, anything that reaches around the type checker can write to the property. A type assertion is the easiest way: (sealed as { gold: number }).gold = 0 compiles, since the assertion simply tells the compiler to treat the value as a type that has no readonly marker.`,
        `There is a second, quieter hole. Assigning a type with readonly properties to a type with the same properties but without the modifier is allowed. The compiler treats readonly as irrelevant when comparing for assignability, which means a mutable alias can modify an object that others believe is read-only. The TypeScript team has kept it this way because making it strict would break a huge amount of existing code.`,
        `If you need enforcement at runtime, ask the JavaScript engine for it with Object.freeze. In strict mode (which every emitted CommonJS file from a strict project is, thanks to alwaysStrict) writing to a frozen object throws a TypeError, with a message that names the property. In sloppy mode the same write is silently ignored, which is worse. Freezing costs a little time and does not go deep, a point we return to in topic 4.`
      ],
      analogy: `A "do not touch" sign on a museum display is the type annotation. A glass case with a lock is Object.freeze. The sign works on visitors who read it. Only the glass case stops the visitor who is already holding a screwdriver.`,
      wrongCode: `const sealed = Object.freeze({ gold: 40 });
sealed.gold = 0;`,
      code: `interface Wallet {
  readonly gold: number;
}

interface WalletEditable {
  gold: number;
}

const view: Wallet = { gold: 40 };
const editable: WalletEditable = view;
editable.gold = 0;
console.log(view.gold);

const sealed = Object.freeze({ gold: 40 });
try {
  (sealed as { gold: number }).gold = 0;
} catch (error) {
  console.log((error as Error).message);
}
console.log(sealed.gold);`,
      note: `The assignment from Wallet to WalletEditable has no error and no warning. If your team relies on readonly for safety, review aliases and parameter types as well, not only the declarations.`,
      compilerError: `index.ts(2,8): error TS2540: Cannot assign to 'gold' because it is a read-only property.`,
      compilerResult: `No errors.`,
      output: `0
Cannot assign to read only property 'gold' of object '#<Object>'
40`,
      emittedJs: `const view = { gold: 40 };
const editable = view;
editable.gold = 0;
console.log(view.gold);
const sealed = Object.freeze({ gold: 40 });
try {
    sealed.gold = 0;
}
catch (error) {
    console.log(error.message);
}
console.log(sealed.gold);`
    },
    {
      heading: `3.4 Readonly<T>, shallow readonly and -readonly`,
      level: `advanced`,
      paragraphs: [
        `Marking twenty properties readonly one by one is tedious, so the standard library ships Readonly<T>, a mapped type that adds the modifier to every top-level property of T. It is how you derive a locked view of a type you already have. Its opposite is not a built-in, but a mapped type with -readonly in front of the key removes the modifier, and people usually name it Mutable<T> or Writable<T>.`,
        `Readonly<T> is shallow, in the same way that the keyword is. It makes the properties of save read-only, but if one of them holds an object or an array, that inner value is still the plain mutable type. save.stats.hp = 99 compiles and runs. This is the single most common surprise with the utility, and topic 5 builds a DeepReadonly<T> type to deal with it.`
      ],
      analogy: `Putting a sticker "do not remove" on every drawer of a filing cabinet locks nothing inside the drawers. The folders are still loose and anybody who opens a drawer can rearrange them.`,
      wrongCode: `interface SaveData {
  slotId: string;
  stats: { hp: number; mana: number };
  tags: string[];
}

const save: Readonly<SaveData> = { slotId: "s1", stats: { hp: 10, mana: 5 }, tags: ["boss"] };
save.slotId = "s2";`,
      code: `interface SaveData {
  slotId: string;
  stats: { hp: number; mana: number };
  tags: string[];
}

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

const save: Readonly<SaveData> = { slotId: "s1", stats: { hp: 10, mana: 5 }, tags: ["boss"] };
save.stats.hp = 99;
save.tags.push("secret");

const draft: Mutable<Readonly<SaveData>> = { ...save };
draft.slotId = "s2";

console.log(save);
console.log(draft.slotId);`,
      note: `If a nested object must be locked as well, you have to say so on the nested type: stats: Readonly<{ hp: number }>, or use a deep version of the utility.`,
      compilerError: `index.ts(8,6): error TS2540: Cannot assign to 'slotId' because it is a read-only property.`,
      compilerResult: `No errors.`,
      output: `{
  slotId: 's1',
  stats: { hp: 99, mana: 5 },
  tags: [ 'boss', 'secret' ]
}
s2`
    }
  ],
  compilerError: `index.ts(8,6): error TS2540: Cannot assign to 'slotId' because it is a read-only property.`,
  compilerResult: `No errors.`,
  output: `{ slotId: 'slot-01', playerName: 'Ravi K', level: 5 }`
};
