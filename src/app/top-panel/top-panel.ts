import { Component, output, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { SelectButtonModule } from 'primeng/selectbutton';
import { AddSkillDialog } from '../add-skill-dialog/add-skill-dialog';

export type SkillFilter = 'wishlist' | 'practiced' | 'all';
export type TopPanelCategory = 'Frontend' | 'Backend' | 'DevOps' | 'Tools' | 'Data' | 'all';

@Component({
  selector: 'app-top-panel',
  imports: [FormsModule, SelectButtonModule, ButtonModule, AddSkillDialog],
  templateUrl: './top-panel.html',
  styleUrl: './top-panel.css',
})
export class TopPanel {
  private readonly addSkillDialog = viewChild.required(AddSkillDialog);

  /** Emitted when the status filter changes */
  readonly filterChange = output<SkillFilter>();
  /** Emitted when the category filter changes */
  readonly categoryChange = output<TopPanelCategory>();

  options = [
    { label: 'Wishlist', value: 'wishlist' as const },
    { label: 'Practiced', value: 'practiced' as const },
    { label: 'All', value: 'all' as const },
  ];
  skilloptions = [
    { label: 'Frontend', value: 'Frontend' as const },
    { label: 'Backend', value: 'Backend' as const },
    { label: 'DevOps', value: 'DevOps' as const },
    { label: 'Tools', value: 'Tools' as const },
    { label: 'Data', value: 'Data' as const },
    { label: 'All', value: 'all' as const },
  ];

  selectedFilter = signal<SkillFilter>('all');
  selectedSkillCategory = signal<TopPanelCategory>('all');

  onFilterChange(value: SkillFilter): void {
    this.selectedFilter.set(value);
    this.filterChange.emit(value);
  }

  onCategoryChange(value: TopPanelCategory): void {
    this.selectedSkillCategory.set(value);
    this.categoryChange.emit(value);
  }

  openAddSkillDialog(): void {
    this.addSkillDialog().open();
  }
}
