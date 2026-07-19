import { isPlatformBrowser } from '@angular/common';
import { afterNextRender, Component, inject, PLATFORM_ID, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DashboardFacade } from '../core/state/dashboard.facade';
import { ActiveSkillStatus } from '../core/models/dashboard-summary';
import { activeSkillStatuses } from '../core/models/dashboard-summary';
import { Skill } from '../core/models/skill';

@Component({
  selector: 'app-dashboard',
  imports: [ReactiveFormsModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private readonly platformId = inject(PLATFORM_ID);
  readonly dashboard = inject(DashboardFacade);
  readonly statusOptions = activeSkillStatuses;
  readonly editingId = signal<number | null>(null);
  readonly editForm = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(255)] }),
    categoryId: new FormControl<number | null>(null, Validators.required),
    status: new FormControl<ActiveSkillStatus>('wishlist', { nonNullable: true, validators: Validators.required }),
  });

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      afterNextRender(() => this.dashboard.load());
    }
  }

  statusLabel(status: ActiveSkillStatus | 'archived'): string {
    return status.charAt(0).toUpperCase() + status.slice(1);
  }

  categoryName(categoryId: number): string {
    return this.dashboard.summary()?.countsByCategory.find((item) => item.categoryId === categoryId)?.categoryName ?? 'Unknown';
  }

  startEdit(skill: Skill): void {
    if (skill.status === 'archived') return;
    this.dashboard.clearManagementFeedback();
    this.editingId.set(skill.id);
    this.editForm.reset({ name: skill.name, categoryId: skill.categoryId, status: skill.status });
  }

  cancelEdit(): void { this.editingId.set(null); }

  saveEdit(skillId: number): void {
    if (this.editForm.invalid) { this.editForm.markAllAsTouched(); return; }
    const value = this.editForm.getRawValue();
    this.dashboard.updateSkill(skillId, {
      name: value.name,
      categoryId: value.categoryId as number,
      status: value.status,
    }, () => this.editingId.set(null));
  }
}
