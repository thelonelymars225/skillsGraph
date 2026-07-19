export const activeSkillStatuses = ['wishlist', 'learning', 'practiced', 'paused'] as const;

export type ActiveSkillStatus = (typeof activeSkillStatuses)[number];

export interface CategorySkillCount {
  categoryId: number;
  categoryName: string;
  skillCount: number;
}

export interface DashboardSummary {
  totalActiveSkills: number;
  archivedSkillCount: number;
  visibleSkillCount: number;
  countsByStatus: Record<ActiveSkillStatus, number>;
  countsByCategory: CategorySkillCount[];
}

export interface DashboardFilters {
  status: ActiveSkillStatus | null;
  categoryId: number | null;
}
