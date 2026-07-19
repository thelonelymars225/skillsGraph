import { Skill } from '../models/skill';

const headers = ['ID', 'name', 'category', 'lifecycle', 'created_at', 'updated_at', 'archived_at'];

export function buildInventoryCsv(
  skills: readonly Skill[],
  categoryName: (categoryId: number) => string,
): string {
  const rows = skills.map((skill) => [
    String(skill.id),
    skill.name,
    categoryName(skill.categoryId),
    skill.status,
    skill.createdAt,
    skill.updatedAt,
    skill.archivedAt ?? '',
  ]);
  return [headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
}

export function inventoryExportFilename(now = new Date()): string {
  return `skillgraph-inventory-${now.toISOString().slice(0, 10)}.csv`;
}

function csvCell(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}
