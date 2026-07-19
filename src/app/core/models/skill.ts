import { ActiveSkillStatus } from './dashboard-summary';

export interface SkillCreateInput {
  name: string;
  categoryId: number;
  status: ActiveSkillStatus;
}

export type SkillUpdateInput = SkillCreateInput;

export interface Skill {
  id: number;
  name: string;
  categoryId: number;
  status: ActiveSkillStatus | 'archived';
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
}
