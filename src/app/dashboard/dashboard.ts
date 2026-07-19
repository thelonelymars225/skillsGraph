import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  effect,
  inject,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DashboardFacade } from '../core/state/dashboard.facade';
import { ActiveSkillStatus } from '../core/models/dashboard-summary';
import { activeSkillStatuses } from '../core/models/dashboard-summary';
import { Skill } from '../core/models/skill';
import { NgxEchartsDirective } from 'ngx-echarts';
import { buildSkillGraphOption } from './skill-graph';
import { ECElementEvent } from 'echarts';

@Component({
  selector: 'app-dashboard',
  imports: [ReactiveFormsModule, NgxEchartsDirective],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private readonly platformId = inject(PLATFORM_ID);
  readonly dashboard = inject(DashboardFacade);
  readonly statusOptions = activeSkillStatuses;
  readonly editingId = signal<number | null>(null);
  readonly browser = isPlatformBrowser(this.platformId);
  readonly graphOption = computed(() =>
    buildSkillGraphOption(this.dashboard.visibleSkills(), this.dashboard.selectedSkillId()),
  );
  readonly editForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(255)],
    }),
    categoryId: new FormControl<number | null>(null, Validators.required),
    status: new FormControl<ActiveSkillStatus>('wishlist', {
      nonNullable: true,
      validators: Validators.required,
    }),
  });

  constructor() {
    effect(() => {
      const requestedId = this.dashboard.editRequestedId();
      const skill = this.dashboard.visibleSkills().find((item) => item.id === requestedId);
      if (skill) {
        this.startEdit(skill);
        this.dashboard.editRequestedId.set(null);
        if (this.browser)
          setTimeout(() => document.getElementById(`edit-name-${skill.id}`)?.focus());
      }
    });
    if (isPlatformBrowser(this.platformId)) {
      afterNextRender(() => this.dashboard.load());
    }
  }

  statusLabel(status: ActiveSkillStatus | 'archived'): string {
    return status.charAt(0).toUpperCase() + status.slice(1);
  }

  categoryName(categoryId: number): string {
    return (
      this.dashboard.summary()?.countsByCategory.find((item) => item.categoryId === categoryId)
        ?.categoryName ?? 'Unknown'
    );
  }

  selectGraphNode(event: ECElementEvent): void {
    const id = Number((event.data as { id?: string } | null)?.id);
    if (Number.isInteger(id)) this.dashboard.selectSkill(id);
  }

  startEdit(skill: Skill): void {
    if (skill.status === 'archived') return;
    this.dashboard.clearManagementFeedback();
    this.editingId.set(skill.id);
    this.editForm.reset({ name: skill.name, categoryId: skill.categoryId, status: skill.status });
  }

  cancelEdit(): void {
    this.editingId.set(null);
  }

  saveEdit(skillId: number): void {
    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }
    const value = this.editForm.getRawValue();
    this.dashboard.updateSkill(
      skillId,
      {
        name: value.name,
        categoryId: value.categoryId as number,
        status: value.status,
      },
      () => this.editingId.set(null),
    );
  }
}
