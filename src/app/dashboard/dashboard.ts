import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  inject,
  input,
  output,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { EChartsOption } from 'echarts';
import { NgxEchartsDirective } from 'ngx-echarts';

import { SkillsService } from '../services/skills.service';
import { ProjectsService } from '../services/projects.service';
import { WishlistService } from '../services/wishlist.service';
import { GraphNodeClick } from '../models/graph.model';
import { SkillFilter, TopPanelCategory } from '../top-panel/top-panel';

/** Unique categories used in the echarts legend & style mapping */
interface GraphCategory {
  name: string;
  itemStyle?: { color: string };
  symbol?: string;
}

const SKILL_COLORS: Record<string, string> = {
  'Programming Language': '#34d399',
  'Frontend Framework': '#60a5fa',
  'Backend Framework': '#a78bfa',
  ORM: '#fbbf24',
  Database: '#f472b6',
  DevOps: '#fb923c',
  'API Technology': '#2dd4bf',
};

const FALLBACK_SKILL_COLOR = '#94a3b8';
const PROJECT_COLOR = '#38bdf8';
const WISHLIST_COLOR = '#c084fc';

@Component({
  selector: 'app-dashboard',
  imports: [NgxEchartsDirective],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly skillsService = inject(SkillsService);
  private readonly projectsService = inject(ProjectsService);
  private readonly wishlistService = inject(WishlistService);

  /** Filter inputs from parent */
  readonly statusFilter = input<SkillFilter>('all');
  readonly categoryFilter = input<TopPanelCategory>('all');

  protected readonly skills = this.skillsService.skills;
  protected readonly projects = this.projectsService.projects;
  protected readonly wishlistItems = this.wishlistService.items;

  readonly showChart = signal(false);

  /** Emitted when any node (skill/project/wishlist) is clicked */
  readonly nodeClick = output<GraphNodeClick>();

  /** Emitted when double-click clears the highlight */
  readonly selectionCleared = output<void>();

  /** ECharts instance reference for programmatic highlighting */
  private chartInstance: unknown = null;

  /** Guard to prevent highlight feedback loops */
  private suppressingHighlight = false;

  /** Track the currently selected node name so hover-leave doesn't clear it */
  private selectedNodeName: string | null = null;

  /** Category colors for the custom legend */
  protected readonly legendCategories = computed(() => {
    const cats = new Set<string>();
    for (const s of this.skills()) cats.add(s.category);
    for (const w of this.wishlistItems()) cats.add(w.category);
    return [...cats].map((name) => ({
      name,
      color: SKILL_COLORS[name] ?? FALLBACK_SKILL_COLOR,
    }));
  });

  protected readonly chartOption = computed<EChartsOption>(() => {
    const allSkills = this.skills();
    const allProjects = this.projects();
    const allWishlist = this.wishlistItems();
    const status = this.statusFilter();
    const cat = this.categoryFilter();

    // ── Apply filters ──────────────────────────────────────────────────
    const skills = allSkills.filter((s) => {
      if (status === 'wishlist' && s.status !== 'wishlist') return false;
      if (status === 'practiced' && s.status !== 'practiced') return false;
      if (cat !== 'all' && s.category !== cat) return false;
      return true;
    });

    const projects = allProjects;
    const wishlist = allWishlist.filter((w) => {
      if (cat !== 'all' && w.category !== cat) return false;
      return true;
    });

    // ── Build unique category list ─────────────────────────────────────
    const catSet = new Set<string>();
    for (const s of skills) catSet.add(s.category);
    for (const w of wishlist) catSet.add(w.category);
    catSet.add('Projects');
    catSet.add('Wishlist');

    const catList = [...catSet];
    const catIndex = new Map<string, number>(catList.map((c, i) => [c, i]));

    const categories: GraphCategory[] = catList.map((c) => {
      if (c === 'Projects') {
        return { name: 'Projects', itemStyle: { color: PROJECT_COLOR }, symbol: 'roundRect' };
      }
      if (c === 'Wishlist') {
        return { name: 'Wishlist', itemStyle: { color: WISHLIST_COLOR }, symbol: 'triangle' };
      }
      return {
        name: c,
        itemStyle: { color: SKILL_COLORS[c] ?? FALLBACK_SKILL_COLOR },
        symbol: 'circle',
      };
    });

    // ── Build nodes ────────────────────────────────────────────────────
    interface GraphNode {
      id: string;
      name: string;
      category: number;
      symbolSize: number;
      nodeType: 'skill' | 'project' | 'wishlist';
      entityId: number;
      itemStyle?: { color: string };
    }

    const nodes: GraphNode[] = [];
    const links: { source: string; target: string }[] = [];

    // Skill nodes
    for (const skill of skills) {
      const id = `skill-${skill.id}`;
      nodes.push({
        id,
        name: skill.name,
        category: catIndex.get(skill.category) ?? 0,
        symbolSize: Math.max(12, Math.min(60, skill.hours * 1.5 || 16)),
        nodeType: 'skill',
        entityId: skill.id,
      });
      links.push({ source: id, target: `cat-${skill.category}` });
    }

    // Project nodes
    for (const proj of projects) {
      const id = `proj-${proj.id}`;
      nodes.push({
        id,
        name: proj.name,
        category: catIndex.get('Projects') ?? 0,
        symbolSize: 28,
        nodeType: 'project',
        entityId: proj.id,
      });
      links.push({ source: id, target: 'hub-Projects' });
    }

    // Wishlist nodes
    for (const item of wishlist) {
      const id = `wish-${item.id}`;
      nodes.push({
        id,
        name: item.name,
        category: catIndex.get('Wishlist') ?? 0,
        symbolSize: 18,
        nodeType: 'wishlist',
        entityId: item.id,
      });
      links.push({ source: id, target: `cat-${item.category}` });
    }

    // Category hub nodes (invisible anchors)
    for (const c of catList) {
      nodes.push({
        id: `cat-${c}`,
        name: `cat-${c}`,
        category: catIndex.get(c) ?? 0,
        symbolSize: 1,
        nodeType: 'skill',
        entityId: -1,
        itemStyle: { color: 'transparent' },
      });
    }

    // Project hub
    nodes.push({
      id: 'hub-Projects',
      name: 'hub-Projects',
      category: catIndex.get('Projects') ?? 0,
      symbolSize: 1,
      nodeType: 'project',
      entityId: -1,
      itemStyle: { color: 'transparent' },
    });

    return {
      backgroundColor: 'transparent',
      textStyle: { color: '#e5e5e5' },
      title: {
        text: 'Skills · Projects · Wishlist',
        subtext: 'Click to select  ·  Double-click to clear',
        top: 'bottom',
        left: 'right',
        textStyle: { color: '#e5e5e5' },
        subtextStyle: { color: '#a3a3a3' },
      },
      tooltip: {
        formatter: (params: unknown) => {
          const p = params as { data?: GraphNode };
          const d = p?.data;
          if (!d || d.entityId < 0) return '';
          const typeLabel =
            d.nodeType === 'skill'
              ? 'Skill'
              : d.nodeType === 'project'
                ? 'Project'
                : 'Wishlist';
          return `<b>${d.name}</b><br/>${typeLabel}`;
        },
      },
      legend: [
        {
          data: categories.map((c) => c.name),
          textStyle: { color: '#e5e5e5' },
        },
      ],
      series: [
        {
          name: 'Skills Graph',
          type: 'graph',
          layout: 'force',
          roam: true,
          draggable: true,
          force: {
            repulsion: 300,
            edgeLength: [80, 200],
            gravity: 0.08,
          },
          categories: categories,
          data: nodes,
          links: links,
          lineStyle: {
            color: 'source',
            curveness: 0.3,
            opacity: 0.4,
          },
          emphasis: {
            focus: 'adjacency',
            lineStyle: { width: 3 },
          },
          label: {
            show: true,
            position: 'right',
            fontSize: 11,
            color: '#d4d4d4',
            formatter: (p: unknown) => {
              const d = p as { data?: GraphNode };
              const n = d?.data;
              if (!n || n.entityId < 0) return '';
              return n.name;
            },
          },
        },
      ],
    };
  });

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      afterNextRender(() => this.showChart.set(true));
    }
  }

  onChartInit(chart: unknown): void {
    this.chartInstance = chart;
    const instance = chart as {
      on?: (event: string, handler: (params: unknown) => void) => void;
      dispatchAction?: (action: Record<string, unknown>) => void;
    };

    // ── Single click → highlight + select ───────────────────────────
    instance?.on?.('click', (params: unknown) => {
      const p = params as {
        data?: { nodeType?: string; entityId?: number; name?: string };
        name?: string;
      };
      const d = p?.data;
      if (!d || d.entityId == null || d.entityId < 0 || !d.nodeType) return;

      const displayName = d.name ?? p?.name ?? '';

      this.suppressingHighlight = true;
      this.selectedNodeName = displayName;
      this.dispatchHighlight(displayName);

      this.nodeClick.emit({
        type: d.nodeType as GraphNodeClick['type'],
        id: d.entityId,
        name: displayName,
      });

      this.suppressingHighlight = false;
    });

    // ── Double-click → clear all highlights ─────────────────────────
    instance?.on?.('dblclick', () => {
      instance?.dispatchAction?.({ type: 'downplay', seriesIndex: 0 });
      this.selectedNodeName = null;
      this.selectionCleared.emit();
    });
  }

  /** Highlight a node in the echarts chart (called from App when panel item clicked) */
  highlightNode(nodeType: GraphNodeClick['type'], entityId: number): void {
    if (this.suppressingHighlight) return;

    const name = this.lookupEntityName(nodeType, entityId);
    if (!name) return;

    this.selectedNodeName = name;
    this.dispatchHighlight(name);
  }

  /** Hover-focus a node in the chart (temporary, cleared on mouseleave) */
  focusNode(nodeType: GraphNodeClick['type'], entityId: number): void {
    const name = this.lookupEntityName(nodeType, entityId);
    if (!name) return;
    this.dispatchHighlight(name);
  }

  /** Remove hover-focus unless it's the currently selected node */
  unfocusNode(nodeType: GraphNodeClick['type'], entityId: number): void {
    const name = this.lookupEntityName(nodeType, entityId);
    if (!name) return;
    // don't downplay if this node is the selected one
    if (name === this.selectedNodeName) return;
    this.dispatchDownplay(name);
  }

  /** Look up the display name of an entity by type + id */
  private lookupEntityName(type: GraphNodeClick['type'], id: number): string | undefined {
    if (type === 'skill') {
      return this.skills().find((s) => s.id === id)?.name;
    }
    if (type === 'project') {
      return this.projects().find((p) => p.id === id)?.name;
    }
    return this.wishlistItems().find((w) => w.id === id)?.name;
  }

  /** Dispatch downplay-all + highlight-by-name to echarts */
  private dispatchHighlight(nodeName: string): void {
    const instance = this.chartInstance as {
      dispatchAction?: (action: Record<string, unknown>) => void;
    } | null;
    if (!instance?.dispatchAction) return;

    instance.dispatchAction({ type: 'downplay', seriesIndex: 0 });
    instance.dispatchAction({ type: 'highlight', seriesIndex: 0, name: nodeName });
  }

  /** Downplay a specific node by name */
  private dispatchDownplay(nodeName: string): void {
    const instance = this.chartInstance as {
      dispatchAction?: (action: Record<string, unknown>) => void;
    } | null;
    if (!instance?.dispatchAction) return;

    instance.dispatchAction({ type: 'downplay', seriesIndex: 0, name: nodeName });
  }
}

