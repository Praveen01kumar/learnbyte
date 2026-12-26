import { TypeScriptExercise } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptExercise[] = [
  {
    title: `A thermostat with limits`,
    task: `Write a class RoomThermostat that stores a target temperature privately. The methods warmer and cooler change it by half a degree, but never below 5 or above 30. A getter shows the value. Print it after an attempt to exceed the upper limit.`,
    hint: `A private method set(value) that limits the value saves you from writing the check twice.`,
    solution: `class RoomThermostat {
  private degrees = 29.5;

  get target(): number {
    return this.degrees;
  }
  warmer(): void {
    this.set(this.degrees + 0.5);
  }
  cooler(): void {
    this.set(this.degrees - 0.5);
  }
  private set(value: number): void {
    this.degrees = Math.min(Math.max(value, 5), 30);
  }
}

const bathroom = new RoomThermostat();
bathroom.warmer();
bathroom.warmer();
console.log(bathroom.target);
bathroom.cooler();
console.log(bathroom.target);`,
    expectedOutput: `30
29.5`
  },
  {
    title: `Close the leaks`,
    task: `The class Itinerary receives a list of places and returns it with places(). Write it so that neither later changes to the passed array nor changes to the returned one have any influence on the object. Prove both.`,
    hint: `Copy at the entrance and at the exit.`,
    solution: `class Itinerary {
  readonly #places: string[];

  constructor(places: readonly string[]) {
    this.#places = [...places];
  }
  places(): string[] {
    return [...this.#places];
  }
}

const draft = ["Bergen", "Voss"];
const trip = new Itinerary(draft);
draft.push("Mars");
trip.places().pop();
console.log(trip.places());`,
    expectedOutput: `[ 'Bergen', 'Voss' ]`
  },
  {
    title: `Keep two ids apart`,
    task: `Create two classes, OrderId and CustomerId, that both contain a text and cannot be confused by the compiler. A function cancel accepts only an OrderId. Give both a toString method and print a cancelled order.`,
    hint: `A private field is enough to make a class nominal. Use it in toString so that it is not idle.`,
    solution: `class OrderId {
  constructor(private readonly text: string) {}
  toString(): string {
    return \`order \${this.text}\`;
  }
}

class CustomerId {
  constructor(private readonly text: string) {}
  toString(): string {
    return \`customer \${this.text}\`;
  }
}

function cancel(id: OrderId, by: CustomerId): string {
  return \`\${id} cancelled by \${by}\`;
}

console.log(cancel(new OrderId("7781"), new CustomerId("C-12")));`,
    expectedOutput: `order 7781 cancelled by customer C-12`
  }
];
