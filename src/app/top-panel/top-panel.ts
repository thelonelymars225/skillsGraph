import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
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
  private readonly createDialog = viewChild<ElementRef<HTMLElement>>('createDialog');
  private readonly skillNameInput = viewChild<ElementRef<HTMLInputElement>>('skillNameInput');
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

  searchChanged(event: Event): void {
    this.dashboard.setSearchQuery((event.target as HTMLInputElement).value);
  }

  statusLabel(status: ActiveSkillStatus): string {
    return status.charAt(0).toUpperCase() + status.slice(1);
  }

  openCreateForm(): void {
    this.dashboard.clearCreateFeedback();
    this.createForm.reset({ name: '', categoryId: null, status: 'wishlist' });
    this.createOpen.set(true);
    setTimeout(() => this.skillNameInput()?.nativeElement.focus());
  }

  closeCreateForm(): void {
    if (this.dashboard.creating()) return;
    this.dashboard.dismissCreateError();
    this.createOpen.set(false);
    this.restoreAddSkillFocus();
  }

  trapDialogFocus(event: Event): void {
    const keyboardEvent = event as KeyboardEvent;
    if (keyboardEvent.key !== 'Tab') return;
    const dialog = this.createDialog()?.nativeElement;
    if (!dialog) return;

    const focusable = Array.from(
      dialog.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    );
    if (focusable.length === 0) {
      keyboardEvent.preventDefault();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const activeElement = document.activeElement;
    if (keyboardEvent.shiftKey && (activeElement === first || !dialog.contains(activeElement))) {
      keyboardEvent.preventDefault();
      last.focus();
    } else if (
      !keyboardEvent.shiftKey &&
      (activeElement === last || !dialog.contains(activeElement))
    ) {
      keyboardEvent.preventDefault();
      first.focus();
    }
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
        this.restoreAddSkillFocus();
      },
    );
  }

  private restoreAddSkillFocus(): void {
    setTimeout(() => document.getElementById('add-skill-button')?.focus());
  }
}
