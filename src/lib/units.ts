import type { Unit, UnitFamily } from '../types';

export const UNIT_FAMILY_LABELS: Record<UnitFamily, string> = {
  weight: 'الوزن',
  volume: 'الحجم',
  count: 'العدد والتعبئة',
};

export function toBaseQuantity(qty: number, unitId: string, units: Unit[]): number {
  const unit = units.find((u) => u.id === unitId);
  if (!unit) return qty;
  return qty * unit.toBaseFactor;
}

export function fromBaseQuantity(baseQty: number, targetUnitId: string, units: Unit[]): number {
  const unit = units.find((u) => u.id === targetUnitId);
  if (!unit || unit.toBaseFactor === 0) return baseQty;
  return baseQty / unit.toBaseFactor;
}

export function getUnitShort(unitId: string, units: Unit[]): string {
  return units.find((u) => u.id === unitId)?.shortName ?? '';
}

export function getUnitName(unitId: string, units: Unit[]): string {
  return units.find((u) => u.id === unitId)?.name ?? '';
}

export function getUnitsInSameFamily(baseUnitId: string, units: Unit[]): Unit[] {
  const base = units.find((u) => u.id === baseUnitId);
  if (!base) return units.filter((u) => u.active);
  return units.filter((u) => u.family === base.family && u.active);
}

export function formatQty(qty: number, unitShort: string): string {
  const rounded = Math.round(qty * 100) / 100;
  return `${rounded.toLocaleString('en-US')} ${unitShort}`;
}
