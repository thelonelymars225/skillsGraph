import { ActiveSkillStatus } from './dashboard-summary';

export interface SkillCreateInput {
  name: string;
  categoryId: number;
  status: ActiveSkillStatus;
}

export interface Skill {
  id: number;
  name: string;
  categoryId: number;
  status: ActiveSkillStatus;
  createdAt: string;
  updatedAt: string;
}
