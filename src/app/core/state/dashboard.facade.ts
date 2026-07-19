import { HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';

import { DashboardApi } from '../api/dashboard-api';
import { ActiveSkillStatus, DashboardFilters, DashboardSummary } from '../models/dashboard-summary';
import { Skill, SkillCreateInput } from '../models/skill';

@Injectable({ providedIn: 'root' })
export class DashboardFacade {
  private readonly api = inject(DashboardApi);
  private requestVersion = 0;

  readonly summary = signal<DashboardSummary | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly statusFilter = signal<ActiveSkillStatus | null>(null);
  readonly categoryFilter = signal<number | null>(null);
  readonly creating = signal(false);
  readonly createError = signal<string | null>(null);
  readonly creationMessage = signal<string | null>(null);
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

  clearCreateFeedback(): void {
    this.createError.set(null);
    this.creationMessage.set(null);
  }

  dismissCreateError(): void {
    this.createError.set(null);
  }

  createSkill(skill: SkillCreateInput, onSuccess: (created: Skill) => void): void {
    this.creating.set(true);
    this.createError.set(null);
    this.creationMessage.set(null);

    this.api.createSkill(skill).subscribe({
      next: (created) => {
        this.creating.set(false);
        this.creationMessage.set(`“${created.name}” was added successfully.`);
        onSuccess(created);
        this.load();
      },
      error: (error: HttpErrorResponse) => {
        this.creating.set(false);
        this.createError.set(createSkillErrorMessage(error.status));
      },
    });
  }

  private currentFilters(): DashboardFilters {
    return {
      status: this.statusFilter(),
      categoryId: this.categoryFilter(),
    };
  }
}

function createSkillErrorMessage(status: number): string {
  if (status === 409) {
    return 'An active skill with this name already exists. Choose a different name.';
  }
  if (status === 404) {
    return 'The selected category no longer exists. Refresh and choose another category.';
  }
  if (status === 422) {
    return 'Check the skill name, category, and lifecycle status, then try again.';
  }
  if (status === 0) {
    return 'The server could not be reached. Check the connection and try again.';
  }
  return 'The skill could not be created. Try again.';
}
