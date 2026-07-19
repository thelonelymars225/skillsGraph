import { buildSkillGraphOption } from './skill-graph';

describe('buildSkillGraphOption', () => {
  it('projects stable skill record ids with uniform size and lifecycle border cues', () => {
    const option = buildSkillGraphOption(
      [
        {
          id: 42,
          name: 'Angular',
          categoryId: 1,
          status: 'learning',
          createdAt: '',
          updatedAt: '',
          archivedAt: null,
        },
        {
          id: 9,
          name: 'FastAPI',
          categoryId: 2,
          status: 'practiced',
          createdAt: '',
          updatedAt: '',
          archivedAt: null,
        },
      ],
      42,
    );
    const series = option.series as Array<{
      data: Array<{
        id: string;
        symbolSize: number;
        itemStyle: { borderType: string; borderWidth: number };
      }>;
    }>;

    expect(series[0].data.map((node) => node.id)).toEqual(['42', '9']);
    expect(series[0].data.map((node) => node.symbolSize)).toEqual([48, 48]);
    expect(series[0].data[0].itemStyle.borderType).toBe('dashed');
    expect(series[0].data[0].itemStyle.borderWidth).toBe(7);
  });
});
