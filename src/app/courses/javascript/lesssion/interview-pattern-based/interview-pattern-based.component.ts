import { HttpClient } from '@angular/common/http';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { RsideBar } from 'src/app/shared/interfaces/interfaces';
import { SharedService } from 'src/app/shared/service/shared-service';

interface QuestionsItem {
  title?: string;
  code: string;
  output?: string;
  id?: string;
}

@Component({
  selector: 'app-interview-pattern-based',
  templateUrl: './interview-pattern-based.component.html',
  styleUrls: ['./interview-pattern-based.component.scss']
})
export class InterviewPatternBasedComponent implements OnInit, OnDestroy {
  contentList: RsideBar[] = [];
  items: QuestionsItem[] = [];
  constructor(private http: HttpClient, public sharedService: SharedService) { }

  ngOnInit(): void { this.callOninIt(); }

  callOninIt() {
    this.http.get<QuestionsItem[]>('assets/json/javascript/patternqs.json').subscribe(data => {
      this.items = data.map(item => ({
        ...item,
        id: item.title ? this.generateId(item.title) : undefined
      }));
      this.contentList = this.items.filter(item => item.title && item.id).map(item => ({
        name: item.title!,
        id: item.id!
      }));
      this.sharedService.rSidebar_Id_Data$.next(this.contentList);
    });
  }

  trackByFn(index: number, item: QuestionsItem): string {
    return item.id || index.toString();
  }

  private generateId(title: string): string {
    return title.toLowerCase().replace(/[^a-z0-9]/g, '_');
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