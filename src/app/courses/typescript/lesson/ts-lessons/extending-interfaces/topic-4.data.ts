import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `4. Bases that are not interfaces`,
  level: `intermediate`,
  paragraphs: [
    `The name after extends does not have to be an interface. It can be a type alias, an instantiated utility type such as Omit<Order, "total">, or a class. The condition is that the compiler knows the full list of members at that point.`,
    `Object type aliases and intersections of them qualify. A union does not, because its members depend on which alternative you have. Neither does a bare type parameter. In both cases the message is TS2312: an interface can only extend an object type or an intersection of object types with statically known members.`,
    `Syntax matters as well. After extends you must write a name, optionally with type arguments. An inline { ... } literal or an expression with & is not accepted there, so give it an alias first.`
  ],
  analogy: `You can build an extension onto a house with known walls. Nobody can draw the plan for an extension to "either the cottage or the tower, we will see".`,
  wrongCode: `type Payment = { cardNo: string } | { iban: string };

interface PaidOrder extends Payment {
  orderNo: number;
}`,
  compilerError: `index.ts(3,29): error TS2312: An interface can only extend an object type or intersection of object types with statically known members.`,
  code: `type Dimensions = { widthCm: number; heightCm: number };
type Framed = Dimensions & { frame: "oak" | "steel" };

interface Print extends Framed {
  motif: string;
}

const poster: Print = { motif: "Lighthouse", widthCm: 50, heightCm: 70, frame: "oak" };
const borderCm = 2 * (poster.widthCm + poster.heightCm);
console.log(\`\${poster.motif}: \${borderCm} cm of \${poster.frame}\`);`,
  compilerResult: `No errors.`,
  output: `Lighthouse: 240 cm of oak`,
  note: `To add a member to every alternative of a union, use an alias with an intersection: Payment & { orderNo: number }. That distributes over the union and works.`,
  mistakes: [
    `Writing interface A extends B & C. The parser rejects the ampersand; list both with a comma instead.`,
    `Turning every alias into an interface just so it can be extended. An alias for an object type can be extended as it is.`
  ],
  edgeCases: [
    `Built-in types can be bases too. An interface extending Error with a numeric code is a common way to describe the errors thrown by a library.`
  ],
  subsections: [
    {
      heading: `4.1 Swapping a member with Omit`,
      level: `intermediate`,
      paragraphs: [
        `Sometimes a type fits except for one member that has the wrong type for you, and a direct override is refused with TS2430. Remove the member from the base first, then declare your own version. Omit does the removing.`,
        `The new interface is no longer a subtype of the original, and that is honest, because it does not keep the original promise. You cannot pass it to functions that expect the original.`
      ],
      analogy: `A tailor who has to replace a zip takes the old one out before sewing the new one in. Sewing the second over the first gives you a pair of trousers nobody can close.`,
      wrongCode: `interface ApiBooking {
  room: string;
  arrival: string;
}
interface Booking extends ApiBooking {
  arrival: Date;
}`,
      compilerError: `index.ts(5,11): error TS2430: Interface 'Booking' incorrectly extends interface 'ApiBooking'.
  Types of property 'arrival' are incompatible.
    Type 'Date' is not assignable to type 'string'.`,
      code: `interface ApiBooking {
  room: string;
  arrival: string;
}
interface Booking extends Omit<ApiBooking, "arrival"> {
  arrival: Date;
}

function toBooking(raw: ApiBooking): Booking {
  return { ...raw, arrival: new Date(raw.arrival) };
}

const stay = toBooking({ room: "Attic", arrival: "2027-06-18T00:00:00Z" });
console.log(stay.room, stay.arrival.getUTCDate(), stay.arrival.getUTCMonth() + 1);`,
      compilerResult: `No errors.`,
      output: `Attic 18 6`,
      note: `Omit does not complain about a misspelled key. Omit<ApiBooking, "arival"> removes nothing, and you are back at TS2430, which at least tells you something is off.`
    },
    {
      heading: `4.2 An interface that extends a class`,
      level: `advanced`,
      paragraphs: [
        `A class name used as a type stands for its instances, so an interface can extend it. It takes the members over without their implementations. With public members only, the result is an ordinary interface that any object can satisfy.`,
        `Private and protected members come along as well, and they change everything. A type with a private member is compatible only with objects that got that member from the same class declaration. Such an interface can be implemented by subclasses of that class and by nobody else.`
      ],
      analogy: `A club rule says "members have the founder's signature in their passport". You may copy the text of the rule, but the only way to comply is to have been signed in by the founder.`,
      wrongCode: `class Sensor {
  private raw = 0;
  read(): number { return this.raw; }
}
interface NamedSensor extends Sensor {
  label: string;
}

class FakeSensor implements NamedSensor {
  label = "fake";
  private raw = 1;
  read(): number { return 1; }
}`,
      compilerError: `index.ts(9,7): error TS2420: Class 'FakeSensor' incorrectly implements interface 'NamedSensor'.
  Types have separate declarations of a private property 'raw'.`,
      code: `class Sensor {
  private raw = 18;
  read(): number {
    return this.raw;
  }
}
interface NamedSensor extends Sensor {
  label: string;
}

class CellarSensor extends Sensor implements NamedSensor {
  label = "cellar";
}

function display(sensor: NamedSensor): string {
  return \`\${sensor.label}: \${sensor.read()} degrees\`;
}

console.log(display(new CellarSensor()));`,
      compilerResult: `No errors.`,
      output: `cellar: 18 degrees`,
      note: `If you wanted only the public surface of a class, extend Pick<Sensor, "read"> instead. Mapped types drop private members, so any object can implement the result.`
    }
  ]
};
