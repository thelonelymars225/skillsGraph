import { Component } from '@angular/core';
import { TopPanel } from './top-panel/top-panel';
import { Dashboard } from './dashboard/dashboard';
@Component({
  selector: 'app-root',
  imports: [TopPanel, Dashboard],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
