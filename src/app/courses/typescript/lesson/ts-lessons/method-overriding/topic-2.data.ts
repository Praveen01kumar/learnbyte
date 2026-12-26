import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `2. The override keyword`,
  level: `beginner`,
  paragraphs: [
    `Since TypeScript 4.3 you can write override in front of a method. It states that the base class has a member of this name. If it does not, because of a typing error or a later rename, the compiler reports TS4113, or TS4117 with a suggestion if a similar name exists.`,
    `The keyword is erased and has no effect at runtime. It is a claim that the compiler checks on every build.`,
    `On its own it is voluntary. The option noImplicitOverride makes it mandatory: overriding without the keyword becomes TS4114. This closes the second gap, in which a new method in the base class is accidentally replaced by one that already existed in a subclass. The option is not part of strict, so you have to set it.`
  ],
  analogy: `On a construction site, whoever covers an old pipe puts up a sign. If there is no pipe under the sign, someone has read the plan wrongly, and it is good to know that before the concrete comes.`,
  wrongCode: `class InvoiceMail {
  buildFooter(): string {
    return "Payment within 30 days";
  }
}

class DiscountMail extends InvoiceMail {
  override buildFoter(): string {
    return "2% off within 10 days";
  }
}`,
  compilerError: `index.ts(8,12): error TS4117: This member cannot have an 'override' modifier because it is not declared in the base class 'InvoiceMail'. Did you mean 'buildFooter'?`,
  code: `class InvoiceMail {
  buildFooter(): string {
    return "Payment within 30 days";
  }
  render(): string {
    return \`Dear customer ... \${this.buildFooter()}\`;
  }
}

class DiscountMail extends InvoiceMail {
  override buildFooter(): string {
    return \`\${super.buildFooter()}, 2% off within 10 days\`;
  }
}

console.log(new DiscountMail().render());`,
  compilerResult: `No errors.`,
  emittedJs: `class InvoiceMail {
    buildFooter() {
        return "Payment within 30 days";
    }
    render() {
        return \`Dear customer ... \${this.buildFooter()}\`;
    }
}
class DiscountMail extends InvoiceMail {
    buildFooter() {
        return \`\${super.buildFooter()}, 2% off within 10 days\`;
    }
}
console.log(new DiscountMail().render());`,
  output: `Dear customer ... Payment within 30 days, 2% off within 10 days`,
  note: `Without the keyword the misspelled version compiles, and customers silently lose their discount.`,
  mistakes: [
    `Assuming that strict includes noImplicitOverride. It does not.`,
    `Writing override in a class without extends. That is TS4112, even for toString, which every object inherits.`
  ],
  edgeCases: [
    `The order of modifiers is fixed: accessibility first, then override. The compiler rejects override public.`
  ],
  subsections: [
    {
      heading: `2.1 Making it mandatory with noImplicitOverride`,
      level: `intermediate`,
      paragraphs: [
        `Switching on the option in an existing project produces a list of all overrides. Going through it is worth the hour, since some entries turn out to be accidents. The fix is mechanical, and editors offer it as a quick fix.`,
        `From then on the base class can grow safely. A new method that collides with one in a subclass is an error on the next build.`
      ],
      analogy: `A parking garage introduces permits. On the first day, everybody without one is noticed, including the two cars that nobody knows.`,
      tsconfig: `{
  "compilerOptions": {
    "strict": true,
    "noImplicitOverride": true
  }
}`,
      wrongCode: `class PlantSensor {
  reset(): string {
    return "sensor recalibrated";
  }
}

class BalconySensor extends PlantSensor {
  reset(): string {
    return "statistics cleared";
  }
}`,
      compilerError: `index.ts(8,3): error TS4114: This member must have an 'override' modifier because it overrides a member in the base class 'PlantSensor'.`,
      code: `class PlantSensor {
  reset(): string {
    return "sensor recalibrated";
  }
}

class BalconySensor extends PlantSensor {
  clearStatistics(): string {
    return "statistics cleared";
  }
  override reset(): string {
    return \`\${super.reset()}, \${this.clearStatistics()}\`;
  }
}

console.log(new BalconySensor().reset());`,
      compilerResult: `No errors.`,
      output: `sensor recalibrated, statistics cleared`,
      note: `Here the error exposed two meanings of the word reset. Renaming one of them was better than adding the keyword.`
    },
    {
      heading: `2.2 Implementing abstract methods`,
      level: `intermediate`,
      paragraphs: [
        `An abstract method has no body, so there is nothing to replace. A concrete subclass must supply it, otherwise you get TS2515. The keyword override is allowed there and not required, even with noImplicitOverride.`,
        `Many teams write it anyway. It shows at a glance that the signature comes from above and must not be changed at will.`
      ],
      analogy: `A recipe card with the line "filling: your choice" cannot be cooked as it is. You must decide, but you replace nothing.`,
      wrongCode: `abstract class Alarm {
  abstract sound(): string;
  ring(): string {
    return this.sound().repeat(2);
  }
}

class KitchenAlarm extends Alarm {}`,
      compilerError: `index.ts(8,7): error TS2515: Non-abstract class 'KitchenAlarm' does not implement inherited abstract member 'sound' from class 'Alarm'.`,
      code: `abstract class Alarm {
  abstract sound(): string;
  ring(): string {
    return this.sound().repeat(2);
  }
}

class KitchenAlarm extends Alarm {
  sound(): string {
    return "ding ";
  }
}

class NightAlarm extends KitchenAlarm {
  override sound(): string {
    return "bzz ";
  }
}

console.log(new KitchenAlarm().ring() + new NightAlarm().ring());`,
      compilerResult: `No errors.`,
      output: `ding ding bzz bzz`,
      note: `NightAlarm needs the keyword because KitchenAlarm has a finished version. For the abstract one it stays optional.`
    }
  ]
};
