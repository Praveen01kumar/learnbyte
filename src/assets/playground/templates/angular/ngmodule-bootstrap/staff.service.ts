import { Injectable } from '@angular/core';

export interface Employee {
  name: string;
  team: string;
}

@Injectable()
export class StaffService {
  private readonly people: Employee[] = [
    { name: 'Ada Okonkwo', team: 'Platform' },
    { name: 'Tomas Berg', team: 'Design' },
    { name: 'Priya Nair', team: 'Platform' },
    { name: 'Lucia Moretti', team: 'Support' }
  ];

  find(query: string): Employee[] {
    const q = query.trim().toLowerCase();
    return this.people.filter((p) => p.name.toLowerCase().includes(q) || p.team.toLowerCase().includes(q));
  }
}
