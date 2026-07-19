import { HttpErrorResponse } from '@angular/common/http';
import { computed, effect, inject, Injectable, signal } from '@angular/core';

import { DashboardApi } from '../api/dashboard-api';
import { ActiveSkillStatus, DashboardFilters, DashboardSummary } from '../models/dashboard-summary';
import { Skill, SkillCreateInput, SkillUpdateInput } from '../models/skill';

export type InventoryScope = 'active' | 'archived';
export type InventorySort = 'name-asc' | 'name-desc' | 'updated-desc' | 'lifecycle';

const lifecycleOrder: Record<ActiveSkillStatus | 'archived', number> = {
  wishlist: 0,
  learning: 1,
  practiced: 2,
  paused: 3,
  archived: 4,
};

@Injectable({ providedIn: 'root' })
export class DashboardFacade {
  private readonly api = inject(DashboardApi);
  private requestVersion = 0;

  readonly summary = signal<DashboardSummary | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly statusFilter = signal<ActiveSkillStatus | null>(null);
  readonly categoryFilter = signal<number | null>(null);
  readonly searchQuery = signal('');
  readonly inventoryScope = signal<InventoryScope>('active');
  readonly sortOrder = signal<InventorySort>('name-asc');
  readonly selectedSkillId = signal<number | null>(null);
  readonly editRequestedId = signal<number | null>(null);
  readonly creating = signal(false);
  readonly createError = signal<string | null>(null);
  readonly creationMessage = signal<string | null>(null);
  readonly skills = signal<Skill[]>([]);
  readonly managing = signal(false);
  readonly managementError = signal<string | null>(null);
  readonly managementMessage = signal<string | null>(null);
  readonly activeSkills = computed(() =>
    this.skills().filter((skill) => skill.status !== 'archived'),
  );
  readonly archivedSkills = computed(() =>
    this.skills().filter((skill) => skill.status === 'archived'),
  );
  readonly visibleSkills = computed(() => {
    const query = this.searchQuery().trim().toLocaleLowerCase();
    const status = this.statusFilter();
    const categoryId = this.categoryFilter();
    const candidates = this.inventoryScope() === 'archived' ? this.archivedSkills() : this.activeSkills();
    return candidates.filter(
      (skill) =>
        (this.inventoryScope() === 'archived' || status === null || skill.status === status) &&
        (categoryId === null || skill.categoryId === categoryId) &&
        (query.length === 0 || skill.name.toLocaleLowerCase().includes(query)),
    ).sort((left, right) => this.compareSkills(left, right));
  });
  readonly selectedSkill = computed(() => {
    const selectedId = this.selectedSkillId();
    return selectedId === null
      ? null
      : (this.visibleSkills().find((skill) => skill.id === selectedId) ?? null);
  });
  readonly filtersActive = computed(
    () =>
      this.statusFilter() !== null ||
      this.categoryFilter() !== null ||
      this.searchQuery().trim().length > 0,
  );
  readonly serverFiltersActive = computed(
    () => this.statusFilter() !== null || this.categoryFilter() !== null,
  );

  constructor() {
    effect(() => {
      const selectedId = this.selectedSkillId();
      if (selectedId !== null && !this.visibleSkills().some((skill) => skill.id === selectedId)) {
        this.selectedSkillId.set(null);
      }
    });
  }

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
    this.api.getSkills().subscribe({
      next: (skills) => this.skills.set(skills),
      error: () => this.managementError.set('Skill records could not be loaded.'),
    });
  }

  updateSkill(skillId: number, update: SkillUpdateInput, onSuccess: () => void): void {
    this.runManagement(
      this.api.updateSkill(skillId, update),
      (skill) => `“${skill.name}” was updated.`,
      onSuccess,
    );
  }

  archiveSkill(skill: Skill): void {
    this.runManagement(this.api.archiveSkill(skill.id), () => `“${skill.name}” was archived.`);
  }

  restoreSkill(skill: Skill): void {
    this.runManagement(this.api.restoreSkill(skill.id), () => `“${skill.name}” was restored.`);
  }

  clearManagementFeedback(): void {
    this.managementError.set(null);
    this.managementMessage.set(null);
  }

  private runManagement(
    request: import('rxjs').Observable<Skill>,
    message: (skill: Skill) => string,
    onSuccess: () => void = () => undefined,
  ): void {
    this.managing.set(true);
    this.clearManagementFeedback();
    request.subscribe({
      next: (skill) => {
        this.managing.set(false);
        this.managementMessage.set(message(skill));
        onSuccess();
        this.load();
      },
      error: (error: HttpErrorResponse) => {
        this.managing.set(false);
        this.managementError.set(managementErrorMessage(error.status));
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

  setSearchQuery(query: string): void {
    this.searchQuery.set(query);
  }

  setInventoryScope(scope: InventoryScope): void {
    this.inventoryScope.set(scope);
    if (scope === 'archived') this.statusFilter.set(null);
  }

  setSortOrder(order: InventorySort): void {
    this.sortOrder.set(order);
  }

  selectSkill(skillId: number): void {
    this.selectedSkillId.set(skillId);
  }

  requestEdit(skillId: number): void {
    this.editRequestedId.set(skillId);
  }

  clearFilters(): void {
    this.statusFilter.set(null);
    this.categoryFilter.set(null);
    this.searchQuery.set('');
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

  private compareSkills(left: Skill, right: Skill): number {
    const idTieBreak = left.id - right.id;
    switch (this.sortOrder()) {
      case 'name-desc':
        return right.name.localeCompare(left.name, undefined, { sensitivity: 'base' }) || idTieBreak;
      case 'updated-desc':
        return right.updatedAt.localeCompare(left.updatedAt) || idTieBreak;
      case 'lifecycle':
        return lifecycleOrder[left.status] - lifecycleOrder[right.status]
          || left.name.localeCompare(right.name, undefined, { sensitivity: 'base' })
          || idTieBreak;
      default:
        return left.name.localeCompare(right.name, undefined, { sensitivity: 'base' }) || idTieBreak;
    }
  }
}

function managementErrorMessage(status: number): string {
  if (status === 409)
    return 'That name belongs to another active skill. Rename it before continuing.';
  if (status === 404) return 'The skill or category no longer exists. Refresh and try again.';
  if (status === 422) return 'Check the skill details and try again.';
  if (status === 0) return 'The server could not be reached. Check the connection and try again.';
  return 'The skill change could not be saved. Try again.';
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
