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
  it('combines local text, lifecycle, and category filters and clears hidden selection', () => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: DashboardApi,
          useValue: {
            getSummary: vi.fn().mockReturnValue(of(summary)),
            createSkill: vi.fn(),
            getSkills: vi.fn().mockReturnValue(of([])),
          },
        },
      ],
    });
    const facade = TestBed.inject(DashboardFacade);
    facade.skills.set([
      {
        id: 1,
        name: 'Angular',
        categoryId: 7,
        status: 'learning',
        createdAt: '',
        updatedAt: '',
        archivedAt: null,
      },
      {
        id: 2,
        name: 'API design',
        categoryId: 7,
        status: 'wishlist',
        createdAt: '',
        updatedAt: '',
        archivedAt: null,
      },
      {
        id: 3,
        name: 'Archived Angular',
        categoryId: 7,
        status: 'archived',
        createdAt: '',
        updatedAt: '',
        archivedAt: '2026-07-19T00:00:00Z',
      },
    ]);
    facade.selectSkill(1);
    facade.statusFilter.set('learning');
    facade.categoryFilter.set(7);
    facade.setSearchQuery('angu');

    expect(facade.visibleSkills().map((skill) => skill.id)).toEqual([1]);
    expect(facade.selectedSkill()?.id).toBe(1);

    facade.setSearchQuery('api');
    TestBed.flushEffects();
    expect(facade.visibleSkills()).toEqual([]);
    expect(facade.selectedSkillId()).toBeNull();
  });

  it('discovers archived records by text and category and sorts deterministically', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: DashboardApi, useValue: { getSummary: vi.fn().mockReturnValue(of(summary)), getSkills: vi.fn().mockReturnValue(of([])) } }],
    });
    const facade = TestBed.inject(DashboardFacade);
    facade.skills.set([
      { id: 3, name: 'Zulu', categoryId: 7, status: 'archived', createdAt: '', updatedAt: '2026-01-01', archivedAt: 'x' },
      { id: 2, name: 'Alpha', categoryId: 7, status: 'archived', createdAt: '', updatedAt: '2026-02-01', archivedAt: 'x' },
      { id: 1, name: 'Active', categoryId: 7, status: 'learning', createdAt: '', updatedAt: '2026-03-01', archivedAt: null },
    ]);
    facade.setInventoryScope('archived');
    facade.categoryFilter.set(7);
    facade.setSortOrder('updated-desc');

    expect(facade.visibleSkills().map((skill) => skill.id)).toEqual([2, 3]);
    facade.selectSkill(2);
    facade.setSortOrder('name-desc');
    expect(facade.visibleSkills().map((skill) => skill.id)).toEqual([3, 2]);
    expect(facade.selectedSkill()?.id).toBe(2);
    facade.setSearchQuery('zulu');
    expect(facade.visibleSkills().map((skill) => skill.id)).toEqual([3]);
  });

  it('loads summary and reloads visible count when filters change', () => {
    const getSummary = vi.fn().mockReturnValue(of(summary));
    const createSkill = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        {
          provide: DashboardApi,
          useValue: { getSummary, createSkill, getSkills: vi.fn().mockReturnValue(of([])) },
        },
      ],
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
      providers: [
        {
          provide: DashboardApi,
          useValue: {
            getSummary,
            createSkill: vi.fn(),
            getSkills: vi.fn().mockReturnValue(of([])),
          },
        },
      ],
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

  it('creates a skill, confirms it, and refreshes with the current filters', () => {
    const created = {
      id: 8,
      name: 'API design',
      categoryId: 1,
      status: 'wishlist' as const,
      createdAt: '2026-07-19T04:00:00Z',
      updatedAt: '2026-07-19T04:00:00Z',
    };
    const getSummary = vi.fn().mockReturnValue(of(summary));
    const createSkill = vi.fn().mockReturnValue(of(created));
    const onSuccess = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        {
          provide: DashboardApi,
          useValue: { getSummary, createSkill, getSkills: vi.fn().mockReturnValue(of([])) },
        },
      ],
    });
    const facade = TestBed.inject(DashboardFacade);
    facade.statusFilter.set('learning');
    facade.categoryFilter.set(1);

    facade.createSkill({ name: 'API design', categoryId: 1, status: 'wishlist' }, onSuccess);

    expect(createSkill).toHaveBeenCalledWith({
      name: 'API design',
      categoryId: 1,
      status: 'wishlist',
    });
    expect(onSuccess).toHaveBeenCalledWith(created);
    expect(facade.creationMessage()).toContain('API design');
    expect(facade.createError()).toBeNull();
    expect(facade.creating()).toBe(false);
    expect(getSummary).toHaveBeenCalledWith({ status: 'learning', categoryId: 1 });
  });

  it.each([
    [409, 'already exists'],
    [404, 'no longer exists'],
    [422, 'Check the skill name'],
    [0, 'could not be reached'],
    [500, 'could not be created'],
  ])('maps create failure %i without changing the inventory summary', (status, message) => {
    const getSummary = vi.fn().mockReturnValue(of(summary));
    const createSkill = vi
      .fn()
      .mockReturnValue(throwError(() => ({ status, error: { detail: 'private detail' } })));
    TestBed.configureTestingModule({
      providers: [
        {
          provide: DashboardApi,
          useValue: { getSummary, createSkill, getSkills: vi.fn().mockReturnValue(of([])) },
        },
      ],
    });
    const facade = TestBed.inject(DashboardFacade);
    facade.summary.set(summary);

    facade.createSkill({ name: 'API design', categoryId: 1, status: 'wishlist' }, vi.fn());

    expect(facade.createError()).toContain(message);
    expect(facade.summary()).toEqual(summary);
    expect(getSummary).not.toHaveBeenCalled();
  });
});
