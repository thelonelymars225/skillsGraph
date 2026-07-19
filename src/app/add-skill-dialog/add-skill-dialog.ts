import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { SelectButtonModule } from 'primeng/selectbutton';
import { SkillCategory, SkillStatus } from '../models/skill.model';
import { SkillsService } from '../services/skills.service';

@Component({
  selector: 'app-add-skill-dialog',
  imports: [
    FormsModule,
    DialogModule,
    ButtonModule,
    InputTextModule,
    InputNumberModule,
    SelectButtonModule,
  ],
  templateUrl: './add-skill-dialog.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddSkillDialog {
  private readonly skillsService = inject(SkillsService);

  protected readonly visible = signal(false);

  protected newName = '';
  protected newCategory: SkillCategory = 'Frontend';
  protected newStatus: SkillStatus = 'practiced';
  protected newHours = 0;

  protected readonly statusOptions = [
    { label: 'Practiced', value: 'practiced' as const },
    { label: 'Wishlist', value: 'wishlist' as const },
  ];

  protected readonly categoryOptions: { label: string; value: SkillCategory }[] = [
    { label: 'Frontend', value: 'Frontend' },
    { label: 'Backend', value: 'Backend' },
    { label: 'DevOps', value: 'DevOps' },
    { label: 'Tools', value: 'Tools' },
    { label: 'Data', value: 'Data' },
  ];

  open(): void {
    this.resetForm();
    this.visible.set(true);
  }

  close(): void {
    this.visible.set(false);
  }

  onNewStatusChange(status: SkillStatus): void {
    this.newStatus = status;
    if (status === 'wishlist') {
      this.newHours = 0;
    }
  }

  submitNewSkill(): void {
    const name = this.newName.trim();
    if (!name) {
      return;
    }

    const hours = this.newStatus === 'wishlist' ? 0 : this.newHours;

    this.skillsService
      .createSkill(name, this.newCategory, this.newStatus, hours)
      .then(() => this.close());
  }

  private resetForm(): void {
    this.newName = '';
    this.newCategory = 'Frontend';
    this.newStatus = 'practiced';
    this.newHours = 0;
  }
}
