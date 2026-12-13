import { bootstrapApplication } from '@angular/platform-browser';
import { TodoComponent } from './todo.component';

bootstrapApplication(TodoComponent).catch((err) => console.error(err));
