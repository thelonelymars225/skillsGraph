import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SelectButtonModule } from 'primeng/selectbutton';
import { ButtonModule } from 'primeng/button';

export type SkillFilter = 'wishlist' | 'practiced' | 'all';
export type SkillCategory = 'frontend' | 'backend' | 'devops' | 'tools' | 'data' | 'all';

@Component({
  selector: 'app-top-panel',
  imports: [FormsModule, SelectButtonModule, ButtonModule],
  templateUrl: './top-panel.html',
  styleUrl: './top-panel.css',
})
export class TopPanel {
  options = [
    { label: 'Wishlist', value: 'wishlist' as const },
    { label: 'Practiced', value: 'practiced' as const },
    { label: 'All', value: 'all' as const },
  ];
  skilloptions= [
    {label: 'Frontend', value: 'frontend' as const},
    {label: 'Backend', value: 'backend' as const},
    {label: 'DevOps', value: 'devops' as const},
    {label: 'Tools', value: 'tools' as const},
    {label: 'Data', value: 'data' as const},
    {label: 'All', value: 'all' as const},
  ]

  // Store the selected value (string), not the whole option object
  selectedFilter = signal<SkillFilter>('all');
  selectedSkillCategory = signal<SkillCategory>('frontend');
}