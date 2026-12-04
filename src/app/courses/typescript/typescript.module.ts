import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TypescriptRoutingModule } from './typescript-routing.module';
import { ContentboxComponent } from 'src/app/shared/components/contentbox/contentbox.component';
import { typescriptComponents } from 'src/app/shared/const/declarations';
import { PrismcodeComponent } from 'src/app/shared/components/prismcode/prismcode.component';


@NgModule({
  declarations: [...typescriptComponents ],
  imports: [
    CommonModule,
    TypescriptRoutingModule,
    ContentboxComponent,
    PrismcodeComponent
  ]
})
export class TypescriptModule { }
