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
    creating: signal(false),
    createError: signal<string | null>(null),
    creationMessage: signal<string | null>(null),
    clearCreateFeedback: vi.fn(),
    dismissCreateError: vi.fn(),
    createSkill: vi.fn(),
  };

  beforeEach(async () => {
    dashboard.statusFilter.set(null);
    dashboard.categoryFilter.set(null);
    dashboard.filtersActive.set(false);
    dashboard.setStatusFilter.mockClear();
    dashboard.setCategoryFilter.mockClear();
    dashboard.clearFilters.mockClear();
    dashboard.creating.set(false);
    dashboard.createError.set(null);
    dashboard.creationMessage.set(null);
    dashboard.clearCreateFeedback.mockClear();
    dashboard.dismissCreateError.mockClear();
    dashboard.createSkill.mockClear();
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

  it('opens an accessible form with wishlist as the default', () => {
    const addButton = Array.from(
      fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>,
    ).find((button) => button.textContent?.trim() === 'Add skill');
    addButton?.click();
    fixture.detectChanges();

    const dialog = fixture.nativeElement.querySelector('[role="dialog"]') as HTMLElement;
    const status = fixture.nativeElement.querySelector('#skill-status') as HTMLSelectElement;
    const categories = Array.from(
      fixture.nativeElement.querySelectorAll(
        '#skill-category option',
      ) as NodeListOf<HTMLOptionElement>,
      (option) => option.textContent?.trim(),
    );

    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(status.value).toBe('wishlist');
    expect(categories).toEqual(['Choose a category', 'Architecture']);
  });

  it('validates required fields before creating', () => {
    component.openCreateForm();
    component.submitCreateForm();
    fixture.detectChanges();

    expect(dashboard.createSkill).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('Enter a skill name.');
    expect(fixture.nativeElement.textContent).toContain('Choose a category.');
  });

  it('preserves values on failure and closes and resets only after success', () => {
    component.openCreateForm();
    component.createForm.setValue({ name: 'API design', categoryId: 7, status: 'learning' });
    dashboard.createSkill.mockImplementation((_input, onSuccess) => {
      dashboard.createError.set('A conflict occurred.');
      void onSuccess;
    });

    component.submitCreateForm();
    fixture.detectChanges();
    expect(component.createOpen()).toBe(true);
    expect(component.createForm.getRawValue()).toEqual({
      name: 'API design',
      categoryId: 7,
      status: 'learning',
    });
    expect(fixture.nativeElement.textContent).toContain('A conflict occurred.');

    dashboard.createSkill.mockImplementation((_input, onSuccess) => onSuccess({}));
    component.submitCreateForm();
    expect(component.createOpen()).toBe(false);
    expect(component.createForm.getRawValue()).toEqual({
      name: '',
      categoryId: null,
      status: 'wishlist',
    });
  });
});
