import { HttpClient } from '@angular/common/http';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { RsideBar } from 'src/app/shared/interfaces/interfaces';
import { SharedService } from 'src/app/shared/service/shared-service';

interface InterviewQuestion {
  id: string;
  question: string;
  answer: string;
  code?: string;
  language?: string;
}

@Component({
  selector: 'app-interview',
  templateUrl: './interview.component.html',
  styleUrls: ['./interview.component.scss']
})
export class TsInterviewComponent implements OnInit, OnDestroy {
  questions: InterviewQuestion[] = [];
  constructor(private http: HttpClient, public sharedService: SharedService) { }
  ngOnInit(): void { this.callOninIt(); }
  contentList: RsideBar[] = [];
  showAnswers: { [key: string]: boolean } = {};

  callOninIt() {
    this.http.get<InterviewQuestion[]>('assets/json/typescript/tsinterview.json').subscribe({
      next: (data) => {
        this.questions = data;
        const sidebarData = data.map(q => ({
          name: q.question,
          id: q.id
        }));
        this.sharedService.rSidebar_Id_Data$.next(sidebarData);
        this.contentList = sidebarData;
      },
      error: (err) => {
        console.error('Failed to load TypeScript questions:', err);
      }
    });
  }

  toggleAnswer(id: string) {
    this.showAnswers[id] = !this.showAnswers[id];
  }

  ngOnDestroy(): void { this.sharedService.rSidebar_Id_Data$.next([]); }
  scroll(id: string, duration: number = 200) {
    const element = document.querySelector(id);
    if (element) {
      const startTime = performance.now();
      const startPosition = window.pageYOffset || document.documentElement.scrollTop;
      const targetPosition = element.getBoundingClientRect().top + startPosition - 50;
      const scrollStep = (timestamp: number) => {
        const elapsed = timestamp - startTime;
        const progress = Math.min(elapsed / duration, 1);
        window.scrollTo(0, startPosition + (targetPosition - startPosition) * progress);
        if (progress < 1) { window.requestAnimationFrame(scrollStep); }
      };
      window.requestAnimationFrame(scrollStep);
    }
  }


}
