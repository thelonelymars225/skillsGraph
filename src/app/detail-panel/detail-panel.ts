import { Component, inject } from '@angular/core';

import { DashboardFacade } from '../core/state/dashboard.facade';

@Component({
  selector: 'app-detail-panel',
  imports: [],
  templateUrl: './detail-panel.html',
  styleUrl: './detail-panel.css',
})
export class DetailPanel {
  readonly dashboard = inject(DashboardFacade);

  categoryName(categoryId: number): string {
    return (
      this.dashboard.summary()?.countsByCategory.find((item) => item.categoryId === categoryId)
        ?.categoryName ?? 'Unknown category'
    );
  }

  statusLabel(status: string): string {
    return status.charAt(0).toUpperCase() + status.slice(1);
  }

  formatDate(value: string): string {
    const date = new Date(value);
    return Number.isNaN(date.valueOf())
      ? value
      : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(
          date,
        );
  }
}
