import { TypeScriptMiniProject } from '../../ts-lesson/ts-lesson.interface';

export const lessonPart: TypeScriptMiniProject = {
  title: `An address book with safe exports`,
  description: [
    `A club keeps its members in memory and offers three operations: add, edit and export. Adding must not accept generated fields. Editing must not change the id. The export goes to a printing company and must contain neither the internal notes nor the phone numbers of members who did not agree.`,
    `Contact is a union of people and companies, so plain Omit would destroy it, and the distributive version carries the project. Try replacing it with Omit and watch which lines turn red.`
  ],
  code: `interface ContactBase {
  readonly id: number;
  phone: string;
  notes?: string;
}

interface PersonContact extends ContactBase {
  type: "person";
  fullName: string;
  sharePhone: boolean;
}

interface CompanyContact extends ContactBase {
  type: "company";
  company: string;
}

type Contact = PersonContact | CompanyContact;

type OmitEach<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

type NewContact = OmitEach<Contact, "id">;
type ContactEdit = Partial<Omit<ContactBase, "id">>;
type PrintedContact = Omit<ContactBase, "notes" | "phone"> & { line: string };

class AddressBook {
  private contacts: Contact[] = [];
  private nextId = 1;

  add(input: NewContact): number {
    const contact: Contact = { ...input, id: this.nextId++ };
    this.contacts.push(contact);
    return contact.id;
  }

  edit(id: number, changes: ContactEdit): boolean {
    const index = this.contacts.findIndex((contact) => contact.id === id);
    if (index === -1) return false;
    this.contacts[index] = { ...this.contacts[index], ...changes };
    return true;
  }

  export(): PrintedContact[] {
    return this.contacts.map((contact) => ({ id: contact.id, line: this.toLine(contact) }));
  }

  private toLine(contact: Contact): string {
    if (contact.type === "company") return \`\${contact.company}, \${contact.phone}\`;
    return contact.sharePhone ? \`\${contact.fullName}, \${contact.phone}\` : contact.fullName;
  }
}

const addressBook = new AddressBook();
const elif = addressBook.add({ type: "person", fullName: "Elif Aydin", phone: "555-0110", sharePhone: false });
addressBook.add({ type: "company", company: "Kite & Co", phone: "555-0170", notes: "pays late" });

console.log(addressBook.edit(elif, { notes: "treasurer", phone: "555-0111" }));
console.log(addressBook.edit(99, { phone: "555-0000" }));
console.log(JSON.stringify(addressBook.export()));`,
  compilerResult: `No errors.`,
  output: `true
false
[{"id":1,"line":"Elif Aydin"},{"id":2,"line":"Kite & Co, 555-0170"}]`
};
