import { describe, expect, it } from 'vitest';

import { buildInventoryCsv, inventoryExportFilename } from './inventory-export';

describe('inventory export', () => {
  it('exports active and archived records with exact columns and CSV escaping', () => {
    const csv = buildInventoryCsv([
      { id: 2, name: 'API, "design"', categoryId: 7, status: 'learning', createdAt: 'c', updatedAt: 'u', archivedAt: null },
      { id: 3, name: 'Legacy', categoryId: 7, status: 'archived', createdAt: 'c2', updatedAt: 'u2', archivedAt: 'a2' },
    ], () => 'Backend');

    expect(csv.split('\r\n')[0]).toBe('ID,name,category,lifecycle,created_at,updated_at,archived_at');
    expect(csv).toContain('2,"API, ""design""",Backend,learning,c,u,');
    expect(csv).toContain('3,Legacy,Backend,archived,c2,u2,a2');
  });

  it('produces a header-only empty export and UTC-dated filename', () => {
    expect(buildInventoryCsv([], () => '')).toBe('ID,name,category,lifecycle,created_at,updated_at,archived_at\r\n');
    expect(inventoryExportFilename(new Date('2026-07-19T23:00:00Z'))).toBe('skillgraph-inventory-2026-07-19.csv');
  });
});
