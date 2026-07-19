import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

import { API_BASE_URL } from '../config/api-config';
import { ActiveSkillStatus, DashboardFilters, DashboardSummary } from '../models/dashboard-summary';
import { Skill, SkillCreateInput, SkillUpdateInput } from '../models/skill';

interface DashboardSummaryDto {
  total_active_skills: number;
  archived_skill_count: number;
  visible_skill_count: number;
  counts_by_status: Record<ActiveSkillStatus, number>;
  counts_by_category: Array<{
    category_id: number;
    category_name: string;
    skill_count: number;
  }>;
}

interface SkillDto {
  id: number;
  name: string;
  category_id: number;
  status: ActiveSkillStatus | 'archived';
  created_at: string;
  updated_at: string;
  archived_at: string | null;
}

@Injectable({ providedIn: 'root' })
export class DashboardApi {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  getSummary(filters: DashboardFilters): Observable<DashboardSummary> {
    let params = new HttpParams();
    if (filters.status !== null) {
      params = params.set('status', filters.status);
    }
    if (filters.categoryId !== null) {
      params = params.set('category_id', filters.categoryId);
    }

    return this.http
      .get<DashboardSummaryDto>(`${this.apiBaseUrl}/dashboard/summary`, { params })
      .pipe(map(mapDashboardSummary));
  }

  createSkill(skill: SkillCreateInput): Observable<Skill> {
    return this.http
      .post<SkillDto>(`${this.apiBaseUrl}/skills`, {
        name: skill.name,
        category_id: skill.categoryId,
        status: skill.status,
      })
      .pipe(map(mapSkill));
  }

  getSkills(): Observable<Skill[]> {
    return this.http
      .get<SkillDto[]>(`${this.apiBaseUrl}/skills`, {
        params: new HttpParams().set('include_archived', true),
      })
      .pipe(map((skills) => skills.map(mapSkill)));
  }

  updateSkill(skillId: number, skill: SkillUpdateInput): Observable<Skill> {
    return this.http
      .put<SkillDto>(`${this.apiBaseUrl}/skills/${skillId}`, {
        name: skill.name,
        category_id: skill.categoryId,
        status: skill.status,
      })
      .pipe(map(mapSkill));
  }

  archiveSkill(skillId: number): Observable<Skill> {
    return this.http
      .post<SkillDto>(`${this.apiBaseUrl}/skills/${skillId}/archive`, {})
      .pipe(map(mapSkill));
  }

  restoreSkill(skillId: number): Observable<Skill> {
    return this.http
      .post<SkillDto>(`${this.apiBaseUrl}/skills/${skillId}/restore`, {})
      .pipe(map(mapSkill));
  }
}

function mapDashboardSummary(dto: DashboardSummaryDto): DashboardSummary {
  return {
    totalActiveSkills: dto.total_active_skills,
    archivedSkillCount: dto.archived_skill_count,
    visibleSkillCount: dto.visible_skill_count,
    countsByStatus: dto.counts_by_status,
    countsByCategory: dto.counts_by_category.map((category) => ({
      categoryId: category.category_id,
      categoryName: category.category_name,
      skillCount: category.skill_count,
    })),
  };
}

function mapSkill(dto: SkillDto): Skill {
  return {
    id: dto.id,
    name: dto.name,
    categoryId: dto.category_id,
    status: dto.status,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
    archivedAt: dto.archived_at,
  };
}
