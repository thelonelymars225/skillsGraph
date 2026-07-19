import { Component, inject } from '@angular/core';

import { ActiveSkillStatus, activeSkillStatuses } from '../core/models/dashboard-summary';
import { DashboardFacade } from '../core/state/dashboard.facade';

@Component({
  selector: 'app-top-panel',
  templateUrl: './top-panel.html',
  styleUrl: './top-panel.css',
})
export class TopPanel {
  readonly dashboard = inject(DashboardFacade);
  readonly statusOptions = activeSkillStatuses;

  statusChanged(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.dashboard.setStatusFilter((value || null) as ActiveSkillStatus | null);
  }

  categoryChanged(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.dashboard.setCategoryFilter(value ? Number(value) : null);
  }

  statusLabel(status: ActiveSkillStatus): string {
    return status.charAt(0).toUpperCase() + status.slice(1);
  }
}
