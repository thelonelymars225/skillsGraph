import { Component, inject, signal, viewChild } from '@angular/core';
import { TopPanel, SkillFilter, TopPanelCategory } from './top-panel/top-panel';
import { Dashboard } from './dashboard/dashboard';
import { DetailPanel } from './detail-panel/detail-panel';
import { SkillsService } from './services/skills.service';
import { ProjectsService } from './services/projects.service';
import { WishlistService } from './services/wishlist.service';
import { GraphNodeClick } from './models/graph.model';

@Component({
  selector: 'app-root',
  imports: [TopPanel, Dashboard, DetailPanel],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly skillsService = inject(SkillsService);
  private readonly projectsService = inject(ProjectsService);
  private readonly wishlistService = inject(WishlistService);
  private readonly dashboard = viewChild(Dashboard);
  private readonly detailPanel = viewChild(DetailPanel);

  protected readonly title = signal('skillsGraph');

  /** Filter state passed down to Dashboard */
  protected readonly statusFilter = signal<SkillFilter>('all');
  protected readonly categoryFilter = signal<TopPanelCategory>('all');

  onFilterChange(value: SkillFilter): void {
    this.statusFilter.set(value);
  }

  onCategoryChange(value: TopPanelCategory): void {
    this.categoryFilter.set(value);
  }

  /** Graph node clicked → select in side panel */
  onNodeClick(click: GraphNodeClick): void {
    const panel = this.detailPanel();
    if (!panel) return;

    if (click.type === 'skill') {
      const skill = this.skillsService.skills().find((s) => s.id === click.id);
      if (skill) panel.selectSkill(skill);
    } else if (click.type === 'project') {
      const project = this.projectsService.projects().find((p) => p.id === click.id);
      if (project) panel.selectProject(project);
    } else if (click.type === 'wishlist') {
      const item = this.wishlistService.items().find((w) => w.id === click.id);
      if (item) panel.selectWishlist(item);
    }
  }

  /** Side panel item clicked → highlight in graph */
  onItemSelected(click: GraphNodeClick): void {
    this.dashboard()?.highlightNode(click.type, click.id);
  }

  /** Side panel item hovered → focus in graph */
  onItemHovered(click: GraphNodeClick): void {
    this.dashboard()?.focusNode(click.type, click.id);
  }

  /** Side panel item unhovered → unfocus in graph */
  onItemUnhovered(click: GraphNodeClick): void {
    this.dashboard()?.unfocusNode(click.type, click.id);
  }

  /** Double-click on graph → clear all highlights */
  onSelectionCleared(): void {
    this.detailPanel()?.clearSelection();
  }
}
