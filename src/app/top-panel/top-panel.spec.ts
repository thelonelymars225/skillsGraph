import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TopPanel } from './top-panel';
import { signal } from '@angular/core';
import { vi } from 'vitest';
import { DashboardFacade } from '../core/state/dashboard.facade';

describe('TopPanel', () => {
  let component: TopPanel;
  let fixture: ComponentFixture<TopPanel>;
  const dashboard = {
    summary: signal({
      totalActiveSkills: 1,
      archivedSkillCount: 0,
      visibleSkillCount: 1,
      countsByStatus: { wishlist: 1, learning: 0, practiced: 0, paused: 0 },
      countsByCategory: [{ categoryId: 7, categoryName: 'Architecture', skillCount: 1 }],
    }),
    loading: signal(false),
    statusFilter: signal(null),
    categoryFilter: signal(null),
    filtersActive: signal(false),
    setStatusFilter: vi.fn(),
    setCategoryFilter: vi.fn(),
    clearFilters: vi.fn(),
  };

  beforeEach(async () => {
    dashboard.statusFilter.set(null);
    dashboard.categoryFilter.set(null);
    dashboard.filtersActive.set(false);
    dashboard.setStatusFilter.mockClear();
    dashboard.setCategoryFilter.mockClear();
    dashboard.clearFilters.mockClear();
    await TestBed.configureTestingModule({
      imports: [TopPanel],
      providers: [{ provide: DashboardFacade, useValue: dashboard }],
    }).compileComponents();

    fixture = TestBed.createComponent(TopPanel);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows every active lifecycle and API category option', () => {
    const options = Array.from(
      fixture.nativeElement.querySelectorAll('option') as NodeListOf<HTMLOptionElement>,
      (option) => option.textContent?.trim(),
    );

    expect(options).toEqual([
      'All active statuses',
      'Wishlist',
      'Learning',
      'Practiced',
      'Paused',
      'All categories',
      'Architecture',
    ]);
  });

  it('sends status and category filter intent to the shared facade', () => {
    component.statusChanged({ target: { value: 'paused' } } as unknown as Event);
    component.categoryChanged({ target: { value: '7' } } as unknown as Event);

    expect(dashboard.setStatusFilter).toHaveBeenCalledWith('paused');
    expect(dashboard.setCategoryFilter).toHaveBeenCalledWith(7);
  });
});
