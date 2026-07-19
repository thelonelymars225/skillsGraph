import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { DashboardApi } from '../api/dashboard-api';
import { DashboardSummary } from '../models/dashboard-summary';
import { DashboardFacade } from './dashboard.facade';

const summary: DashboardSummary = {
  totalActiveSkills: 4,
  archivedSkillCount: 1,
  visibleSkillCount: 4,
  countsByStatus: { wishlist: 1, learning: 1, practiced: 2, paused: 0 },
  countsByCategory: [{ categoryId: 1, categoryName: 'Backend', skillCount: 4 }],
};

describe('DashboardFacade', () => {
  it('loads summary and reloads visible count when filters change', () => {
    const getSummary = vi.fn().mockReturnValue(of(summary));
    TestBed.configureTestingModule({
      providers: [{ provide: DashboardApi, useValue: { getSummary } }],
    });
    const facade = TestBed.inject(DashboardFacade);

    facade.load();
    facade.setStatusFilter('learning');
    facade.setCategoryFilter(1);

    expect(facade.summary()).toEqual(summary);
    expect(facade.loading()).toBe(false);
    expect(facade.filtersActive()).toBe(true);
    expect(getSummary).toHaveBeenNthCalledWith(1, { status: null, categoryId: null });
    expect(getSummary).toHaveBeenNthCalledWith(2, {
      status: 'learning',
      categoryId: null,
    });
    expect(getSummary).toHaveBeenNthCalledWith(3, {
      status: 'learning',
      categoryId: 1,
    });
  });

  it('exposes a retryable stable error without discarding a prior summary', () => {
    const getSummary = vi
      .fn()
      .mockReturnValueOnce(of(summary))
      .mockReturnValueOnce(throwError(() => new Error('private server detail')))
      .mockReturnValueOnce(of({ ...summary, visibleSkillCount: 1 }));
    TestBed.configureTestingModule({
      providers: [{ provide: DashboardApi, useValue: { getSummary } }],
    });
    const facade = TestBed.inject(DashboardFacade);

    facade.load();
    facade.setStatusFilter('wishlist');

    expect(facade.error()).toBe('The skill inventory could not be loaded.');
    expect(facade.summary()).toEqual(summary);

    facade.load();
    expect(facade.error()).toBeNull();
    expect(facade.summary()?.visibleSkillCount).toBe(1);
  });
});
