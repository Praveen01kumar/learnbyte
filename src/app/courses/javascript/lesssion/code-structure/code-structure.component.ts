import { Component, OnDestroy, OnInit } from '@angular/core';
import { RsideBar } from 'src/app/shared/interfaces/interfaces';
import { SharedService } from 'src/app/shared/service/shared-service';
import { CodeSection } from './code-section.interface';
import { codeStructureContent } from './code-structure.data';

@Component({
  selector: 'app-code-structure',
  templateUrl: './code-structure.component.html',
  styleUrls: ['./code-structure.component.scss']
})
export class CodeStructureComponent implements OnInit, OnDestroy {
  sections: CodeSection[] = codeStructureContent;
  constructor(public sharedService: SharedService) { }
  ngOnInit(): void {
    this.callOninIt();
  }

  callOninIt(): void {
    const data: RsideBar[] = [
      { name: 'Structure of code in JavaScript', id: 'structure_of_code_in_JavaScript' },
      ...this.sections.map(section => ({
        name: section.title,
        id: section.id
      }))
    ];
    this.sharedService.rSidebar_Id_Data$.next(data);
  }

  ngOnDestroy(): void {
    this.sharedService.rSidebar_Id_Data$.next([]);
  }
}