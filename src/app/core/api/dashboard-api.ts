import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

import { API_BASE_URL } from '../config/api-config';
import { ActiveSkillStatus, DashboardFilters, DashboardSummary } from '../models/dashboard-summary';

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
