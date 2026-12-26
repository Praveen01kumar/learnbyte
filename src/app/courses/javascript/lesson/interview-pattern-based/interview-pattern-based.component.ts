import { Component, OnDestroy, OnInit } from '@angular/core';
import { RsideBar } from 'src/app/shared/interfaces/interfaces';
import { SharedService } from 'src/app/shared/service/shared-service';
import { interviewPatternBasedData } from './interview-pattern-based.data';

@Component({
  selector: 'app-interview-pattern-based',
  templateUrl: './interview-pattern-based.component.html',
  styleUrls: ['./interview-pattern-based.component.scss']
})
export class InterviewPatternBasedComponent implements OnInit, OnDestroy {
  readonly questions = interviewPatternBasedData;

  constructor(private readonly sharedService: SharedService) { }

  ngOnInit(): void {
    const sidebarItems: RsideBar[] = this.questions.map((question, index) => ({
      name: question.title,
      id: this.getQuestionId(index)
    }));
    this.sharedService.rSidebar_Id_Data$.next(sidebarItems);
  }

  ngOnDestroy(): void {
    this.sharedService.rSidebar_Id_Data$.next([]);
  }

  getQuestionId(index: number): string {
    return `pattern-question-${index + 1}`;
  }
}
