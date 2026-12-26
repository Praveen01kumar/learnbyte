import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Sharing with subclasses through protected`,
  level: `intermediate`,
  paragraphs: [
    `Between public and private lies protected. A protected member can be used in the class itself and in classes that extend it, but not from outside. It is the channel through which a base class offers its subclasses tools that are nobody else's business.`,
    `Be sparing with it. Every protected member is a promise to people who write subclasses, and those may sit in another team. A protected method is easier to keep stable than a protected field, because you can change what lies behind it.`,
    `Like private, the modifier is checked at compile time and erased afterwards.`
  ],
  analogy: `The family recipe is known to the children and not to the guests. Once the children have started cooking with it, though, you cannot change it without telling them.`,
  wrongCode: `class TrainingPlan {
  protected minutes = 30;
}

class SprintPlan extends TrainingPlan {}

const plan = new SprintPlan();
plan.minutes = 5;`,
  compilerError: `index.ts(8,6): error TS2445: Property 'minutes' is protected and only accessible within class 'TrainingPlan' and its subclasses.`,
  code: `class TrainingPlan {
  private minutes = 30;

  protected extend(by: number): void {
    this.minutes = Math.min(this.minutes + by, 90);
  }

  summary(): string {
    return \`\${this.minutes} minutes\`;
  }
}

class MarathonPlan extends TrainingPlan {
  addWeek(week: number): this {
    this.extend(week * 10);
    return this;
  }
}

console.log(new MarathonPlan().addWeek(1).summary());
console.log(new MarathonPlan().addWeek(4).addWeek(5).summary());`,
  compilerResult: `No errors.`,
  output: `40 minutes
90 minutes`,
  note: `The subclass can lengthen the training, but it cannot get past the limit of 90 minutes, because the field itself is private.`,
  mistakes: [
    `Making everything protected "in case someone wants to extend it". Those members can then hardly be changed any more.`,
    `Expecting a test to reach protected members. Only a subclass can, and testing the public behaviour is better anyway.`
  ],
  edgeCases: [
    `A protected constructor allows subclasses to call super while preventing direct use of new from outside.`
  ],
  subsections: [
    {
      heading: `3.1 Protected access through another object`,
      level: `advanced`,
      paragraphs: [
        `There is a rule that surprises many: inside a subclass you may use a protected member only through objects of this subclass, not through any object of the base class. Otherwise one branch of the family could reach into the internals of another.`,
        `TypeScript reports this as TS2446. If you do need the access, move the method into the base class, where all instances are equal.`
      ],
      analogy: `You may open the drawer in your own flat and in flats you look after. Being related to the landlord does not entitle you to every drawer in the building.`,
      wrongCode: `class Fighter {
  protected energy = 10;
}

class Healer extends Fighter {
  heal(other: Fighter): void {
    other.energy += 3;
  }
}`,
      compilerError: `index.ts(7,11): error TS2446: Property 'energy' is protected and only accessible through an instance of class 'Healer'. This is an instance of class 'Fighter'.`,
      code: `class Fighter {
  protected energy = 10;

  hit(points: number): void {
    this.energy -= points;
  }
  protected restore(other: Fighter, points: number): void {
    other.energy = Math.min(other.energy + points, 10);
  }
  status(): number {
    return this.energy;
  }
}

class Healer extends Fighter {
  heal(other: Fighter): void {
    this.restore(other, 3);
  }
}

const knight = new Fighter();
knight.hit(8);
new Healer().heal(knight);
console.log(knight.status());`,
      compilerResult: `No errors.`,
      output: `5`,
      note: `restore is called through this, so it is permitted, and its body lives in Fighter, which may touch the energy of any fighter.`
    },
    {
      heading: `3.2 Opening up or closing off in the subclass`,
      level: `intermediate`,
      paragraphs: [
        `A subclass may turn a protected member into a public one by declaring it again without the modifier. The opposite is forbidden: something that is public in the parent has to remain public, as otherwise the child could no longer replace the parent.`,
        `Note that opening up can happen by accident. If you override a protected method and forget the modifier, it is public from then on.`
      ],
      analogy: `A son may publish the family's garden plan if he likes. He may not declare the public footpath across it closed.`,
      wrongCode: `class Playlist {
  shuffle(): string {
    return "shuffled";
  }
}

class RadioPlaylist extends Playlist {
  private override shuffle(): string {
    return "not here";
  }
}`,
      compilerError: `index.ts(7,7): error TS2415: Class 'RadioPlaylist' incorrectly extends base class 'Playlist'.
  Property 'shuffle' is private in type 'RadioPlaylist' but not in type 'Playlist'.`,
      code: `class DataSource {
  protected refresh(): string {
    return "refreshed";
  }
  load(): string {
    return "loaded, " + this.refresh();
  }
}

class ManualSource extends DataSource {
  public override refresh(): string {
    return "refreshed by hand";
  }
}

const source = new ManualSource();
console.log(source.load());
console.log(source.refresh());`,
      compilerResult: `No errors.`,
      output: `loaded, refreshed by hand
refreshed by hand`,
      note: `Write public explicitly when you open a member on purpose. The next reader then knows it was a decision.`
    }
  ]
};
