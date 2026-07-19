import { computed, inject, Injectable, signal } from '@angular/core';

import { DashboardApi } from '../api/dashboard-api';
import { ActiveSkillStatus, DashboardFilters, DashboardSummary } from '../models/dashboard-summary';

@Injectable({ providedIn: 'root' })
export class DashboardFacade {
  private readonly api = inject(DashboardApi);
  private requestVersion = 0;

  readonly summary = signal<DashboardSummary | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly statusFilter = signal<ActiveSkillStatus | null>(null);
  readonly categoryFilter = signal<number | null>(null);
  readonly filtersActive = computed(
    () => this.statusFilter() !== null || this.categoryFilter() !== null,
  );

  load(): void {
    const requestVersion = ++this.requestVersion;
    this.loading.set(true);
    this.error.set(null);

    this.api.getSummary(this.currentFilters()).subscribe({
      next: (summary) => {
        if (requestVersion !== this.requestVersion) return;
        this.summary.set(summary);
        this.loading.set(false);
      },
      error: () => {
        if (requestVersion !== this.requestVersion) return;
        this.error.set('The skill inventory could not be loaded.');
        this.loading.set(false);
      },
    });
  }

  setStatusFilter(status: ActiveSkillStatus | null): void {
    this.statusFilter.set(status);
    this.load();
  }

  setCategoryFilter(categoryId: number | null): void {
    this.categoryFilter.set(categoryId);
    this.load();
  }

  clearFilters(): void {
    this.statusFilter.set(null);
    this.categoryFilter.set(null);
    this.load();
  }

  private currentFilters(): DashboardFilters {
    return {
      status: this.statusFilter(),
      categoryId: this.categoryFilter(),
    };
  }
}
