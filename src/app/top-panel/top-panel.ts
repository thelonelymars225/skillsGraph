import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { ActiveSkillStatus, activeSkillStatuses } from '../core/models/dashboard-summary';
import { DashboardFacade } from '../core/state/dashboard.facade';

@Component({
  selector: 'app-top-panel',
  imports: [ReactiveFormsModule],
  templateUrl: './top-panel.html',
  styleUrl: './top-panel.css',
})
export class TopPanel {
  readonly dashboard = inject(DashboardFacade);
  readonly statusOptions = activeSkillStatuses;
  readonly createOpen = signal(false);
  readonly createForm = new FormGroup({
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

  openCreateForm(): void {
    this.dashboard.clearCreateFeedback();
    this.createForm.reset({ name: '', categoryId: null, status: 'wishlist' });
    this.createOpen.set(true);
  }

  closeCreateForm(): void {
    if (this.dashboard.creating()) return;
    this.dashboard.dismissCreateError();
    this.createOpen.set(false);
  }

  submitCreateForm(): void {
    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }

    const value = this.createForm.getRawValue();
    this.dashboard.createSkill(
      {
        name: value.name,
        categoryId: value.categoryId as number,
        status: value.status,
      },
      () => {
        this.createForm.reset({ name: '', categoryId: null, status: 'wishlist' });
        this.createOpen.set(false);
      },
    );
  }
}
