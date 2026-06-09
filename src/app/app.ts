import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TopPanel } from './top-panel/top-panel';
import { Dashboard } from './dashboard/dashboard';
import { DetailPanel } from './detail-panel/detail-panel';
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, TopPanel, Dashboard, DetailPanel],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('skillsGraph');
}
