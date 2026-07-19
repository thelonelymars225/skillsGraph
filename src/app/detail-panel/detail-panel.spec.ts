import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailPanel } from './detail-panel';
import { DashboardFacade } from '../core/state/dashboard.facade';
import { signal } from '@angular/core';
import { vi } from 'vitest';

describe('DetailPanel', () => {
  let component: DetailPanel;
  let fixture: ComponentFixture<DetailPanel>;
  const selectedSkill = signal<null | {
    id: number;
    name: string;
    categoryId: number;
    status: 'learning';
    createdAt: string;
    updatedAt: string;
    archivedAt: null;
  }>(null);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetailPanel],
      providers: [
        {
          provide: DashboardFacade,
          useValue: {
            selectedSkill,
            summary: signal({ countsByCategory: [{ categoryId: 7, categoryName: 'Frontend' }] }),
            managing: signal(false),
            requestEdit: vi.fn(),
            archiveSkill: vi.fn(),
            restoreSkill: vi.fn(),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DetailPanel);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows useful selected record detail and management entry actions', () => {
    selectedSkill.set({
      id: 42,
      name: 'Angular',
      categoryId: 7,
      status: 'learning',
      createdAt: '2026-07-18T10:00:00Z',
      updatedAt: '2026-07-19T10:00:00Z',
      archivedAt: null,
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Angular');
    expect(fixture.nativeElement.textContent).toContain('Frontend');
    expect(fixture.nativeElement.textContent).toContain('Learning');
    expect(
      Array.from(fixture.nativeElement.querySelectorAll('button'), (button: Element) =>
        button.textContent?.trim(),
      ),
    ).toEqual(['Edit', 'Archive']);
  });
});
