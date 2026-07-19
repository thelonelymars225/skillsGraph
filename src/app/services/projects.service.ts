import { computed, inject, Injectable, resource } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Project } from '../models/project.model';

const BASE = 'http://127.0.0.1:8000';

@Injectable({ providedIn: 'root' })
export class ProjectsService {
  private readonly http = inject(HttpClient);

  readonly projectsResource = resource({
    loader: () =>
      firstValueFrom(this.http.get<Project[]>(`${BASE}/projects`)),
  });

  readonly projects = computed(() => this.projectsResource.value() ?? []);
  readonly loading = this.projectsResource.isLoading;

  refetch(): void {
    this.projectsResource.reload();
  }

  getProject(id: number): Promise<Project> {
    return firstValueFrom(this.http.get<Project>(`${BASE}/projects/${id}`));
  }

  createProject(name: string, description: string): Promise<Project> {
    const params = new HttpParams().set('name', name).set('description', description);
    return firstValueFrom(
      this.http.post<Project>(`${BASE}/projects`, null, { params }),
    ).then((p) => {
      this.refetch();
      return p;
    });
  }

  updateProject(id: number, name?: string, description?: string): Promise<Project> {
    let params = new HttpParams();
    if (name != null) params = params.set('name', name);
    if (description != null) params = params.set('description', description);
    return firstValueFrom(
      this.http.put<Project>(`${BASE}/projects/${id}`, null, { params }),
    ).then((p) => {
      this.refetch();
      return p;
    });
  }

  deleteProject(id: number): Promise<void> {
    return firstValueFrom(
      this.http.delete<void>(`${BASE}/projects/${id}`),
    ).then(() => this.refetch());
  }
}
