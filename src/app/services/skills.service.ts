import { computed, inject, Injectable, resource } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Skill, SkillCategory, SkillStatus } from '../models/skill.model';

const BASE = 'http://127.0.0.1:8000';

@Injectable({ providedIn: 'root' })
export class SkillsService {
  private readonly http = inject(HttpClient);

  readonly skillsResource = resource({
    loader: () =>
      firstValueFrom(this.http.get<Skill[]>(`${BASE}/skills`)),
  });

  readonly skills = computed(() => this.skillsResource.value() ?? []);
  readonly loading = this.skillsResource.isLoading;
  readonly error = this.skillsResource.error;

  refetch(): void {
    this.skillsResource.reload();
  }

  getSkill(id: number): Promise<Skill> {
    return firstValueFrom(this.http.get<Skill>(`${BASE}/skills/${id}`));
  }

  createSkill(
    name: string,
    category: SkillCategory,
    status: SkillStatus,
    hours: number,
  ): Promise<Skill> {
    const params = new HttpParams()
      .set('name', name)
      .set('category', category)
      .set('status', status)
      .set('hours', hours);

    return firstValueFrom(
      this.http.post<Skill>(`${BASE}/skills`, null, { params }),
    ).then((skill) => {
      this.refetch();
      return skill;
    });
  }

  updateSkill(
    id: number,
    name?: string,
    category?: SkillCategory,
    status?: SkillStatus,
    hours?: number,
  ): Promise<Skill> {
    let params = new HttpParams();
    if (name != null) params = params.set('name', name);
    if (category != null) params = params.set('category', category);
    if (status != null) params = params.set('status', status);
    if (hours != null) params = params.set('hours', hours);

    return firstValueFrom(
      this.http.put<Skill>(`${BASE}/skills/${id}`, null, { params }),
    ).then((skill) => {
      this.refetch();
      return skill;
    });
  }

  deleteSkill(id: number): Promise<void> {
    return firstValueFrom(
      this.http.delete<void>(`${BASE}/skills/${id}`),
    ).then(() => this.refetch());
  }
}