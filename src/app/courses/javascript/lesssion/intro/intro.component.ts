import { Component, OnDestroy, OnInit } from '@angular/core';
import { RsideBar } from 'src/app/shared/interfaces/interfaces';
import { SharedService } from 'src/app/shared/service/shared-service';

@Component({
  selector: 'app-intro',
  templateUrl: './intro.component.html',
  styleUrls: ['./intro.component.scss']
})
export class JavascriptIntroComponent implements OnInit, OnDestroy {

  symbal: string = '${}';

  constructor(public sharedService: SharedService) { }

  ngOnInit(): void { this.callOninIt(); }

  callOninIt() {
    const data: RsideBar[] = [
      { name: "Understanding JavaScript", id: "understanding_javaScript" },
      { name: "Key Features of JavaScript", id: "key_features_of_javaScript" },
      { name: "Advanced Techniques", id: "advanced_techniques" },
      { name: "JavaScript Ecosystem", id: "javaScript_ecosystem" },
      { name: "Getting Started with JavaScript", id: "getting_started_with_javaScript" },
      { name: "Conclusion", id: "js_intro_conclusion" },

    ];
    this.sharedService.rSidebar_Id_Data$.next(data);
  }

  ngOnDestroy(): void { this.sharedService.rSidebar_Id_Data$.next([]); }

}
