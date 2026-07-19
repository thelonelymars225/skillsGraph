import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { API_BASE_URL } from '../config/api-config';
import { DashboardApi } from './dashboard-api';
import { DashboardSummary } from '../models/dashboard-summary';
import { Skill } from '../models/skill';

describe('DashboardApi', () => {
  let api: DashboardApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: 'https://skills.test/api/v1' },
      ],
    });
    api = TestBed.inject(DashboardApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('sends filters and maps snake_case exactly once at the API boundary', () => {
    let result: DashboardSummary | undefined;
    api.getSummary({ status: 'learning', categoryId: 2 }).subscribe((summary) => {
      result = summary;
    });

    const request = http.expectOne(
      'https://skills.test/api/v1/dashboard/summary?status=learning&category_id=2',
    );
    expect(request.request.method).toBe('GET');
    request.flush({
      total_active_skills: 5,
      archived_skill_count: 2,
      visible_skill_count: 1,
      counts_by_status: { wishlist: 1, learning: 2, practiced: 2, paused: 0 },
      counts_by_category: [{ category_id: 2, category_name: 'Frontend', skill_count: 3 }],
    });

    expect(result).toEqual({
      totalActiveSkills: 5,
      archivedSkillCount: 2,
      visibleSkillCount: 1,
      countsByStatus: { wishlist: 1, learning: 2, practiced: 2, paused: 0 },
      countsByCategory: [{ categoryId: 2, categoryName: 'Frontend', skillCount: 3 }],
    });
  });

  it('posts a typed skill and maps the created response', () => {
    let result: Skill | undefined;
    api
      .createSkill({ name: 'API design', categoryId: 2, status: 'wishlist' })
      .subscribe((skill) => {
        result = skill;
      });

    const request = http.expectOne('https://skills.test/api/v1/skills');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      name: 'API design',
      category_id: 2,
      status: 'wishlist',
    });
    request.flush({
      id: 42,
      name: 'API design',
      category_id: 2,
      status: 'wishlist',
      created_at: '2026-07-19T04:00:00Z',
      updated_at: '2026-07-19T04:00:00Z',
    });

    expect(result).toEqual({
      id: 42,
      name: 'API design',
      categoryId: 2,
      status: 'wishlist',
      createdAt: '2026-07-19T04:00:00Z',
      updatedAt: '2026-07-19T04:00:00Z',
    });
  });
});
