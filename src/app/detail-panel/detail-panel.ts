import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectButtonModule } from 'primeng/selectbutton';
import { TooltipModule } from 'primeng/tooltip';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';

import { SkillsService } from '../services/skills.service';
import { ProjectsService } from '../services/projects.service';
import { WishlistService } from '../services/wishlist.service';
import { Skill, SkillCategory, SkillStatus } from '../models/skill.model';
import { Project } from '../models/project.model';
import { WishlistItem } from '../models/wishlist.model';
import { GraphNodeClick } from '../models/graph.model';
import { SkillFilter, TopPanelCategory } from '../top-panel/top-panel';

type PanelTab = 'skills' | 'projects' | 'wishlist';

@Component({
  selector: 'app-detail-panel',
  imports: [
    FormsModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    InputNumberModule,
    SelectButtonModule,
    TooltipModule,
    ConfirmDialogModule,
  ],
  providers: [ConfirmationService],
  templateUrl: './detail-panel.html',
  host: {
    class: 'block min-w-[280px] max-w-[400px] flex-[0_0_35%] min-h-0',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetailPanel {
  private readonly skillsService = inject(SkillsService);
  private readonly projectsService = inject(ProjectsService);
  private readonly wishlistService = inject(WishlistService);
  private readonly confirmation = inject(ConfirmationService);

  // ── Tab state ──────────────────────────────────────────────────────────
  protected readonly tabs: { label: string; value: PanelTab }[] = [
    { label: 'Skills', value: 'skills' },
    { label: 'Projects', value: 'projects' },
    { label: 'Wishlist', value: 'wishlist' },
  ];
  protected readonly activeTab = signal<PanelTab>('skills');

  // ── Data streams ───────────────────────────────────────────────────────
  protected readonly skills = this.skillsService.skills;
  protected readonly skillsLoading = this.skillsService.loading;
  protected readonly projects = this.projectsService.projects;
  protected readonly projectsLoading = this.projectsService.loading;
  protected readonly wishlistItems = this.wishlistService.items;
  protected readonly wishlistLoading = this.wishlistService.loading;

  // ── Sync with TopPanel filters ────────────────────────────────────────
  readonly statusFilter = input<SkillFilter>('all');
  readonly categoryFilter = input<TopPanelCategory>('all');

  protected readonly filteredSkills = computed(() => {
    const status = this.statusFilter();
    const cat = this.categoryFilter();
    return this.skills().filter((s) => {
      if (status === 'wishlist' && s.status !== 'wishlist') return false;
      if (status === 'practiced' && s.status !== 'practiced') return false;
      if (cat !== 'all' && s.category !== cat) return false;
      return true;
    });
  });

  protected readonly filteredWishlist = computed(() => {
    const cat = this.categoryFilter();
    return this.wishlistItems().filter((w) => {
      if (cat !== 'all' && w.category !== cat) return false;
      return true;
    });
  });

  // ── Selection ──────────────────────────────────────────────────────────
  protected readonly selectedSkill = signal<Skill | null>(null);
  protected readonly selectedProject = signal<Project | null>(null);
  protected readonly selectedWishlist = signal<WishlistItem | null>(null);

  /** Emitted when the user clicks an item in the side panel */
  readonly itemSelected = output<GraphNodeClick>();

  /** Emitted when the user hovers over an item */
  readonly itemHovered = output<GraphNodeClick>();

  /** Emitted when the user stops hovering over an item */
  readonly itemUnhovered = output<GraphNodeClick>();

  // ── Edit dialog ────────────────────────────────────────────────────────
  protected readonly editVisible = signal(false);
  protected editName = '';
  protected editCategory = '';
  protected editStatus: SkillStatus = 'practiced';
  protected editHours = 0;
  protected editDescription = '';

  // ── Add dialog ─────────────────────────────────────────────────────────
  protected readonly addVisible = signal(false);
  protected addName = '';
  protected addCategory = '';
  protected addStatus: SkillStatus = 'practiced';
  protected addHours = 0;
  protected addDescription = '';

  protected readonly statusOptions = [
    { label: 'Practiced', value: 'practiced' as const },
    { label: 'Wishlist', value: 'wishlist' as const },
  ];

  protected readonly categoryOptions = [
    { label: 'Frontend', value: 'Frontend' },
    { label: 'Backend', value: 'Backend' },
    { label: 'DevOps', value: 'DevOps' },
    { label: 'Tools', value: 'Tools' },
    { label: 'Data', value: 'Data' },
  ];

  // ── Computed ───────────────────────────────────────────────────────────
  protected readonly hasSelection = computed(
    () =>
      this.selectedSkill() != null ||
      this.selectedProject() != null ||
      this.selectedWishlist() != null,
  );

  // ── Hover handlers ────────────────────────────────────────────────────
  onSkillHover(skill: Skill): void {
    this.itemHovered.emit({ type: 'skill', id: skill.id, name: skill.name });
  }

  onSkillUnhover(skill: Skill): void {
    this.itemUnhovered.emit({ type: 'skill', id: skill.id, name: skill.name });
  }

  onProjectHover(project: Project): void {
    this.itemHovered.emit({ type: 'project', id: project.id, name: project.name });
  }

  onProjectUnhover(project: Project): void {
    this.itemUnhovered.emit({ type: 'project', id: project.id, name: project.name });
  }

  onWishlistHover(item: WishlistItem): void {
    this.itemHovered.emit({ type: 'wishlist', id: item.id, name: item.name });
  }

  onWishlistUnhover(item: WishlistItem): void {
    this.itemUnhovered.emit({ type: 'wishlist', id: item.id, name: item.name });
  }

  // ── Clear selection ────────────────────────────────────────────────────
  clearSelection(): void {
    this.selectedSkill.set(null);
    this.selectedProject.set(null);
    this.selectedWishlist.set(null);
  }

  // ── Selection handlers ─────────────────────────────────────────────────
  selectSkill(skill: Skill): void {
    this.selectedSkill.set(skill);
    this.selectedProject.set(null);
    this.selectedWishlist.set(null);
    this.itemSelected.emit({ type: 'skill', id: skill.id, name: skill.name });
  }

  selectProject(project: Project): void {
    this.selectedProject.set(project);
    this.selectedSkill.set(null);
    this.selectedWishlist.set(null);
    this.itemSelected.emit({ type: 'project', id: project.id, name: project.name });
  }

  selectWishlist(item: WishlistItem): void {
    this.selectedWishlist.set(item);
    this.selectedSkill.set(null);
    this.selectedProject.set(null);
    this.itemSelected.emit({ type: 'wishlist', id: item.id, name: item.name });
  }

  // ── Edit ───────────────────────────────────────────────────────────────
  openEdit(): void {
    const skill = this.selectedSkill();
    const project = this.selectedProject();
    const wish = this.selectedWishlist();

    if (skill) {
      this.editName = skill.name;
      this.editCategory = skill.category;
      this.editStatus = skill.status;
      this.editHours = skill.hours;
      this.editDescription = '';
    } else if (project) {
      this.editName = project.name;
      this.editDescription = project.description;
      this.editCategory = '';
    } else if (wish) {
      this.editName = wish.name;
      this.editCategory = wish.category;
      this.editDescription = '';
    }
    this.editVisible.set(true);
  }

  saveEdit(): void {
    const tab = this.activeTab();
    const name = this.editName.trim();
    if (!name) return;

    if (tab === 'skills') {
      const skill = this.selectedSkill();
      if (skill) {
        this.skillsService
          .updateSkill(skill.id, name, this.editCategory as SkillCategory, this.editStatus, this.editHours)
          .then((updated) => this.selectedSkill.set(updated));
      }
    } else if (tab === 'projects') {
      const project = this.selectedProject();
      if (project) {
        this.projectsService
          .updateProject(project.id, name, this.editDescription)
          .then((updated) => this.selectedProject.set(updated));
      }
    } else if (tab === 'wishlist') {
      const item = this.selectedWishlist();
      if (item) {
        this.wishlistService
          .updateItem(item.id, name, this.editCategory)
          .then((updated) => this.selectedWishlist.set(updated));
      }
    }
    this.editVisible.set(false);
  }

  // ── Delete ─────────────────────────────────────────────────────────────
  confirmDelete(): void {
    const tab = this.activeTab();
    const label =
      tab === 'skills'
        ? this.selectedSkill()?.name
        : tab === 'projects'
          ? this.selectedProject()?.name
          : this.selectedWishlist()?.name;

    this.confirmation.confirm({
      message: `Delete "${label}"?`,
      header: 'Confirm Delete',
      icon: 'pi pi-exclamation-triangle',
      accept: () => this.doDelete(),
    });
  }

  private doDelete(): void {
    const tab = this.activeTab();
    if (tab === 'skills') {
      const skill = this.selectedSkill();
      if (skill) {
        this.skillsService.deleteSkill(skill.id).then(() => this.selectedSkill.set(null));
      }
    } else if (tab === 'projects') {
      const project = this.selectedProject();
      if (project) {
        this.projectsService.deleteProject(project.id).then(() => this.selectedProject.set(null));
      }
    } else if (tab === 'wishlist') {
      const item = this.selectedWishlist();
      if (item) {
        this.wishlistService.deleteItem(item.id).then(() => this.selectedWishlist.set(null));
      }
    }
  }

  // ── Add ────────────────────────────────────────────────────────────────
  openAdd(): void {
    this.addName = '';
    this.addCategory = 'Frontend';
    this.addStatus = 'practiced';
    this.addHours = 0;
    this.addDescription = '';
    this.addVisible.set(true);
  }

  submitAdd(): void {
    const name = this.addName.trim();
    if (!name) return;

    const tab = this.activeTab();
    if (tab === 'skills') {
      this.skillsService
        .createSkill(name, this.addCategory as SkillCategory, this.addStatus, this.addHours)
        .then(() => this.addVisible.set(false));
    } else if (tab === 'projects') {
      this.projectsService
        .createProject(name, this.addDescription)
        .then(() => this.addVisible.set(false));
    } else if (tab === 'wishlist') {
      this.wishlistService
        .createItem(name, this.addCategory)
        .then(() => this.addVisible.set(false));
    }
  }
}
