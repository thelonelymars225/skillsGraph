export type SkillStatus = 'practiced' | 'wishlist';

export type SkillCategory = 'Frontend' | 'Backend' | 'DevOps' | 'Tools' | 'Data';

export interface Skill {
  id: number;
  name: string;
  category: SkillCategory;
  status: SkillStatus;
  hours: number;
}
