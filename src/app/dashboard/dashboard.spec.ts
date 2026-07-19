import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Dashboard } from './dashboard';
import { signal } from '@angular/core';
import { vi } from 'vitest';
import { DashboardFacade } from '../core/state/dashboard.facade';

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;
  const dashboard = {
    summary: signal<{
      totalActiveSkills: number;
      archivedSkillCount: number;
      visibleSkillCount: number;
      countsByStatus: {
        wishlist: number;
        learning: number;
        practiced: number;
        paused: number;
      };
      countsByCategory: Array<{
        categoryId: number;
        categoryName: string;
        skillCount: number;
      }>;
    } | null>(null),
    loading: signal(false),
    error: signal<string | null>(null),
    filtersActive: signal(false),
    serverFiltersActive: signal(false),
    searchQuery: signal(''),
    inventoryScope: signal<'active' | 'archived'>('active'),
    sortOrder: signal('name-asc'),
    managementMessage: signal<string | null>(null),
    managementError: signal<string | null>(null),
    skills: signal([]),
    activeSkills: signal([]),
    visibleSkills: signal([]),
    archivedSkills: signal([]),
    selectedSkillId: signal<number | null>(null),
    editRequestedId: signal<number | null>(null),
    managing: signal(false),
    clearManagementFeedback: vi.fn(),
    updateSkill: vi.fn(),
    archiveSkill: vi.fn(),
    restoreSkill: vi.fn(),
    selectSkill: vi.fn(),
    load: vi.fn(),
  };

  beforeEach(async () => {
    dashboard.summary.set(null);
    dashboard.loading.set(false);
    dashboard.error.set(null);
    dashboard.filtersActive.set(false);
    dashboard.serverFiltersActive.set(false);
    dashboard.managementMessage.set(null);
    dashboard.managementError.set(null);
    dashboard.load.mockClear();
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [{ provide: DashboardFacade, useValue: dashboard }],
    }).compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders accurate record metrics and all breakdowns', () => {
    dashboard.summary.set({
      totalActiveSkills: 6,
      archivedSkillCount: 2,
      visibleSkillCount: 1,
      countsByStatus: { wishlist: 1, learning: 2, practiced: 3, paused: 0 },
      countsByCategory: [
        { categoryId: 1, categoryName: 'Backend', skillCount: 4 },
        { categoryId: 2, categoryName: 'Frontend', skillCount: 2 },
      ],
    });
    dashboard.filtersActive.set(true);
    dashboard.serverFiltersActive.set(true);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Total active skills');
    expect(text).toContain('Archived skills');
    expect(text).toContain('Visible skills (filtered)');
    expect(text).toContain('Backend');
    expect(text).toContain('Paused');
    expect(text).toContain('Counts represent persisted skill records, not practice time.');
  });

  it('renders loading, zero-data, filtered-zero, and retryable error states', () => {
    dashboard.loading.set(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Loading skill inventory');

    dashboard.loading.set(false);
    dashboard.summary.set({
      totalActiveSkills: 0,
      archivedSkillCount: 0,
      visibleSkillCount: 0,
      countsByStatus: { wishlist: 0, learning: 0, practiced: 0, paused: 0 },
      countsByCategory: [],
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No skill records yet');

    dashboard.summary.set({
      totalActiveSkills: 2,
      archivedSkillCount: 0,
      visibleSkillCount: 0,
      countsByStatus: { wishlist: 1, learning: 1, practiced: 0, paused: 0 },
      countsByCategory: [{ categoryId: 1, categoryName: 'Backend', skillCount: 2 }],
    });
    dashboard.filtersActive.set(true);
    dashboard.serverFiltersActive.set(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(
      'No active skill records match these filters.',
    );

    dashboard.summary.set(null);
    dashboard.error.set('The skill inventory could not be loaded.');
    fixture.detectChanges();
    const retryButton = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    retryButton.click();
    expect(dashboard.load).toHaveBeenCalled();
  });
});
