import { EChartsOption } from 'echarts';

import { Skill } from '../core/models/skill';

const categoryColors = ['#34d399', '#60a5fa', '#f59e0b', '#a78bfa', '#f472b6', '#22d3ee'];
const statusBorders: Record<
  Exclude<Skill['status'], 'archived'>,
  { color: string; type: 'solid' | 'dashed' | 'dotted'; width: number }
> = {
  wishlist: { color: '#d4d4d8', type: 'dotted', width: 3 },
  learning: { color: '#fbbf24', type: 'dashed', width: 4 },
  practiced: { color: '#f8fafc', type: 'solid', width: 4 },
  paused: { color: '#a3a3a3', type: 'dashed', width: 2 },
};

export function buildSkillGraphOption(
  skills: Skill[],
  selectedSkillId: number | null,
): EChartsOption {
  const categoryIds = [...new Set(skills.map((skill) => skill.categoryId))].sort((a, b) => a - b);
  const colorByCategory = new Map(
    categoryIds.map((categoryId, index) => [
      categoryId,
      categoryColors[index % categoryColors.length],
    ]),
  );

  return {
    tooltip: {
      formatter: (params: unknown) => {
        const data = (params as { data?: { name?: string; statusLabel?: string } }).data;
        return data ? `${data.name}<br/>${data.statusLabel}` : '';
      },
    },
    series: [
      {
        type: 'graph',
        layout: 'force',
        roam: true,
        draggable: true,
        data: skills.map((skill) => {
          const status = skill.status as Exclude<Skill['status'], 'archived'>;
          return {
            id: String(skill.id),
            name: skill.name,
            value: skill.id,
            statusLabel: status.charAt(0).toUpperCase() + status.slice(1),
            symbolSize: 48,
            itemStyle: {
              color: colorByCategory.get(skill.categoryId),
              borderColor: selectedSkillId === skill.id ? '#10b981' : statusBorders[status].color,
              borderType: statusBorders[status].type,
              borderWidth: selectedSkillId === skill.id ? 7 : statusBorders[status].width,
            },
          };
        }),
        links: [],
        force: { repulsion: 180, edgeLength: 90 },
        label: { show: true, position: 'bottom', color: '#f5f5f5' },
        emphasis: { focus: 'self' },
      },
    ],
  };
}
