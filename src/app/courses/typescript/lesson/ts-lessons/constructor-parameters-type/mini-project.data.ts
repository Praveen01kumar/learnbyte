import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `An object pool for a paintball arena`,
  description: [
    `A paintball arena hands out gear and takes it back. Creating gear is slow, so returned pieces are reused. The Pool class works for any class: it remembers how to build an item, creates one when the shelf is empty, and lends out returned ones otherwise.`,
    `The type parameter is the class. From it the pool derives the argument tuple for its default configuration and the instance type for what it lends out. Because the arguments are a tuple, you can see in one line what a pool will build.`,
    `Swap the two arguments of the marker pool after running it, or add a required parameter to Marker. The compiler takes you to the pool configuration, not to the place where the first game crashes.`
  ],
  code: `type AnyClass = new (...args: any[]) => { reset(): void };

class Marker {
  private balls: number;

  constructor(readonly model: string, private readonly capacity: number) {
    this.balls = capacity;
  }

  shoot(times: number): number {
    const fired = Math.min(times, this.balls);
    this.balls -= fired;
    return fired;
  }

  reset(): void {
    this.balls = this.capacity;
  }
}

class Mask {
  clean = true;

  constructor(readonly size: "S" | "M" | "L") {}

  reset(): void {
    this.clean = true;
  }
}

class Pool<C extends AnyClass> {
  private readonly free: InstanceType<C>[] = [];
  private readonly args: ConstructorParameters<C>;
  created = 0;

  constructor(private readonly Item: C, ...args: ConstructorParameters<C>) {
    this.args = args;
  }

  borrow(): InstanceType<C> {
    const returned = this.free.pop();
    if (returned !== undefined) {
      return returned;
    }
    this.created += 1;
    return new this.Item(...this.args) as InstanceType<C>;
  }

  giveBack(item: InstanceType<C>): void {
    item.reset();
    this.free.push(item);
  }
}

const markers = new Pool(Marker, "Spitfire", 50);
const masks = new Pool(Mask, "M");

for (const [player, shots] of [["Lotte", 35], ["Jonas", 70], ["Amara", 10]] as const) {
  const marker = markers.borrow();
  const mask = masks.borrow();
  mask.clean = false;
  console.log(\`\${player} fired \${marker.shoot(shots)} with a \${marker.model}, mask \${mask.size}\`);
  markers.giveBack(marker);
  masks.giveBack(mask);
}

console.log("markers built:", markers.created);
console.log("mask is clean:", masks.borrow().clean);`,
  compilerResult: `No errors.`,
  output: `Lotte fired 35 with a Spitfire, mask M
Jonas fired 50 with a Spitfire, mask M
Amara fired 10 with a Spitfire, mask M
markers built: 1
mask is clean: true`
};
