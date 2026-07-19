import { isPlatformBrowser } from '@angular/common';
import { afterNextRender, Component, inject, PLATFORM_ID } from '@angular/core';
import { DashboardFacade } from '../core/state/dashboard.facade';
import { ActiveSkillStatus } from '../core/models/dashboard-summary';
import { activeSkillStatuses } from '../core/models/dashboard-summary';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private readonly platformId = inject(PLATFORM_ID);
  readonly dashboard = inject(DashboardFacade);
  readonly statusOptions = activeSkillStatuses;

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      afterNextRender(() => this.dashboard.load());
    }
  }

  statusLabel(status: ActiveSkillStatus): string {
    return status.charAt(0).toUpperCase() + status.slice(1);
  }
}
