import { TypeScriptLessonSection } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptLessonSection = {
  heading: `3. Compatible parameters and return types`,
  level: `intermediate`,
  paragraphs: [
    `An override must be usable wherever the base method is used. The compiler checks that by comparing the two function types, and reports TS2416 if they do not fit. You may accept more than the base class and promise more precisely what you return. You may not demand more or deliver less.`,
    `For parameters this means: fewer are fine, additional ones must be optional, and types may be wider. For the return type it means: the same or a narrower type.`,
    `One exception exists, and it is worth remembering. Method parameters are compared bivariantly, so a narrower parameter type is accepted as well, although it is unsafe. The compiler tolerates it because much existing code depends on it.`
  ],
  analogy: `A substitute teacher may teach more than planned. She may not say that she takes only pupils above 1.50 metres, when the school has sent the whole class.`,
  diagram: `change in the override            allowed?
drop a parameter                  yes
add an optional parameter         yes
add a required parameter          no   (TS2416)
accept a wider parameter type     yes
accept a narrower parameter type  yes, but unsafe (bivariance)
return a narrower type            yes
return a wider or other type      no   (TS2416)`,
  wrongCode: `class Courier {
  deliver(parcelId: string): string {
    return \`\${parcelId} delivered\`;
  }
}

class ExpressCourier extends Courier {
  override deliver(parcelId: string, hour: number): string {
    return \`\${parcelId} delivered by \${hour}:00\`;
  }
}`,
  compilerError: `index.ts(8,12): error TS2416: Property 'deliver' in type 'ExpressCourier' is not assignable to the same property in base type 'Courier'.
  Type '(parcelId: string, hour: number) => string' is not assignable to type '(parcelId: string) => string'.`,
  code: `class Courier {
  deliver(parcelId: string): string {
    return \`\${parcelId} delivered\`;
  }
}

class ExpressCourier extends Courier {
  override deliver(parcelId: string | number, hour = 12): string {
    return \`\${super.deliver(String(parcelId))} by \${hour}:00\`;
  }
}

const anyCourier: Courier = new ExpressCourier();
console.log(anyCourier.deliver("P-7"));
console.log(new ExpressCourier().deliver(88, 9));`,
  compilerResult: `No errors.`,
  output: `P-7 delivered by 12:00
88 delivered by 9:00`,
  note: `A default value makes a parameter optional. It is the quickest way to add something without breaking the callers of the base class.`,
  mistakes: [
    `Casting to silence TS2416. The error describes a call that will fail, and the cast does not repair it.`,
    `Changing the base signature to fit one subclass. If the subclass needs different data, a constructor parameter is often the right place.`
  ],
  edgeCases: [
    `Parameter names are irrelevant. Only position and type count, but keep the names the same for the sake of the readers.`
  ],
  subsections: [
    {
      heading: `3.1 The gap with narrower parameters`,
      level: `advanced`,
      paragraphs: [
        `Suppose the base method accepts string or number and the override only string. That compiles, even with strict. A caller who knows only the base class passes a number, and the override fails.`,
        `strictFunctionTypes does not help, because it leaves methods out on purpose. Keep the parameter types the same or wider, and test for the special case inside the method.`
      ],
      analogy: `The sign at the counter says "we accept cash and cards". The new clerk only takes cash. The sign is still up, and the queue finds out one by one.`,
      wrongCode: `class LabelPrinter {
  print(code: string | number): string {
    return \`#\${code}\`;
  }
}

class CapsPrinter extends LabelPrinter {
  override print(code: string): string {
    return \`#\${code.toUpperCase()}\`;
  }
}

const printer: LabelPrinter = new CapsPrinter();
console.log(printer.print("ab1"));
console.log(printer.print(17));`,
      compilerError: `No compiler error. At runtime:
#AB1
TypeError: code.toUpperCase is not a function`,
      code: `class LabelPrinter {
  print(code: string | number): string {
    return \`#\${code}\`;
  }
}

class CapsPrinter extends LabelPrinter {
  override print(code: string | number): string {
    return typeof code === "string" ? \`#\${code.toUpperCase()}\` : super.print(code);
  }
}

const printer: LabelPrinter = new CapsPrinter();
console.log(printer.print("ab1"), printer.print(17));`,
      compilerResult: `No errors.`,
      output: `#AB1 #17`,
      note: `The super call handles whatever the subclass has no opinion about. This pattern keeps the override honest and short.`
    },
    {
      heading: `3.2 Narrower returns, void and async`,
      level: `intermediate`,
      paragraphs: [
        `Returning something more specific is useful. A copy method declared to return the base type may return the subclass, and callers who hold the subclass keep its members. If the base method returns string | undefined, an override that always finds something may return string.`,
        `A base method with return type void accepts any return type in the override, since callers ignore the result. A change from synchronous to asynchronous is not compatible. A Promise is not a string, and TS2416 says so.`
      ],
      analogy: `You order "a drink" and get a freshly pressed apple juice. Nobody complains. You order an apple juice and get "a drink", and questions follow.`,
      wrongCode: `class SettingsStore {
  read(key: string): string {
    return \`value of \${key}\`;
  }
}

class RemoteSettingsStore extends SettingsStore {
  override async read(key: string): Promise<string> {
    return \`remote value of \${key}\`;
  }
}`,
      compilerError: `index.ts(8,18): error TS2416: Property 'read' in type 'RemoteSettingsStore' is not assignable to the same property in base type 'SettingsStore'.
  Type '(key: string) => Promise<string>' is not assignable to type '(key: string) => string'.
    Type 'Promise<string>' is not assignable to type 'string'.`,
      code: `class Document {
  constructor(readonly name: string) {}
  copy(): Document {
    return new Document(\`\${this.name} (copy)\`);
  }
  close(): void {}
}

class SignedDocument extends Document {
  constructor(name: string, readonly signer: string) {
    super(name);
  }
  override copy(): SignedDocument {
    return new SignedDocument(\`\${this.name} (copy)\`, this.signer);
  }
  override close(): boolean {
    return true;
  }
}

const contract = new SignedDocument("lease", "R. Okafor");
console.log(contract.copy().signer, contract.copy().name, contract.close());`,
      compilerResult: `No errors.`,
      output: `R. Okafor lease (copy) true`,
      note: `If some subclasses will need to be asynchronous, declare the base method as returning a Promise from the start. Changing it later touches every caller.`
    }
  ]
};
