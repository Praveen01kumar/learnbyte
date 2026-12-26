import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';

interface Question {
  id: number;
  title: string;
  code: string;
  options: string[];
  answer: number;
  explanation?: string;
}

@Component({
  selector: 'app-interview-outout-based',
  templateUrl: './interview-outout-based.component.html',
  styleUrls: ['./interview-outout-based.component.scss']
})
export class TsInterviewOutoutBasedComponent implements OnInit {
  questions: Question[] = [];
  showAnswers: { [key: number]: boolean } = {};
  constructor(private http: HttpClient) { }
  ngOnInit(): void { this.callOninIt(); }
  callOninIt() {
    this.http.get<Question[]>('assets/json/typescript/tsoutputbasedqs.json').subscribe({
      next: (data) => {
        this.questions = data;
      },
      error: (err) => {
        console.error('Error loading questions:', err);
      }
    });
  }

  toggleAnswer(id: number) {
    this.showAnswers[id] = !this.showAnswers[id];
  }

  trackById(index: number, q: Question): number {
    return q.id;
  }

}
