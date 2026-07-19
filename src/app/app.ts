import { Component } from '@angular/core';
import { TopPanel } from './top-panel/top-panel';
import { Dashboard } from './dashboard/dashboard';
import { DetailPanel } from './detail-panel/detail-panel';
@Component({
  selector: 'app-root',
  imports: [TopPanel, Dashboard, DetailPanel],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
