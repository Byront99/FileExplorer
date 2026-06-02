import { Component } from '@angular/core';
import { FileExplorerComponent } from './components/file-explorer/file-explorer.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FileExplorerComponent],
  template: `<app-file-explorer />`,
})
export class AppComponent {}
