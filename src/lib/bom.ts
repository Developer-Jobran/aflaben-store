import type {
  CostingMethod,
  InventoryItem,
  Order,
  ProductVariant,
  Unit,
} from '../types';
import { toBaseQuantity } from './units';

export function getItemUnitCostSAR(item: InventoryItem, method: CostingMethod): number {
  return method === 'weighted_avg' ? item.weightedAvgCostSAR : item.lastPurchaseCostSAR;
}

export function calculateVariantBomCostSAR(
  variant: ProductVariant,
  inventoryItems: InventoryItem[],
  units: Unit[],
  method: CostingMethod
): number {
  let total = 0;
  for (const line of variant.bom) {
    const inv = inventoryItems.find((i) => i.id === line.inventoryItemId);
    if (!inv) continue;
    const baseQty = toBaseQuantity(line.qty, line.unitId, units);
    total += baseQty * getItemUnitCostSAR(inv, method);
  }
  return Math.round(total * 100) / 100;
}

export function getVariantAvailableUnits(
  variant: ProductVariant,
  inventoryItems: InventoryItem[],
  units: Unit[]
): number {
  if (variant.bom.length === 0) return 0;
  let minSets = Infinity;
  for (const line of variant.bom) {
    const inv = inventoryItems.find((i) => i.id === line.inventoryItemId);
    if (!inv) return 0;
    const requiredBase = toBaseQuantity(line.qty, line.unitId, units);
    if (requiredBase <= 0) continue;
    const possible = Math.floor(inv.stockQty / requiredBase);
    if (possible < minSets) minSets = possible;
  }
  return minSets === Infinity ? 0 : Math.max(0, minSets);
}

/**
 * Checks whether an order has sufficient stock in inventory right now,
 * and also estimates whether other pending (not-yet-deducted) orders compete for the same items.
 */
export function checkOrderStockStatus(
  order: Order,
  allOrders: Order[],
  products: { id: string; variants: ProductVariant[] }[],
  inventoryItems: InventoryItem[],
  units: Unit[]
): {
  sufficient: boolean;
  shortages: Array<{ itemName: string; required: number; available: number; pendingOther: number }>;
  hasPendingCompetition: boolean;
} {
  const reqMap = new Map<string, number>();
  for (const oi of order.items) {
    const variant = products
      .find((p) => p.id === oi.productId)
      ?.variants.find((v) => v.id === oi.variantId);
    if (!variant) continue;
    for (const line of variant.bom) {
      const base = toBaseQuantity(line.qty, line.unitId, units) * oi.qty;
      reqMap.set(line.inventoryItemId, (reqMap.get(line.inventoryItemId) ?? 0) + base);
    }
  }

  const otherPendingMap = new Map<string, number>();
  for (const o of allOrders) {
    if (o.id === order.id || o.status !== 'new_pending_payment' || o.inventoryDeductedAt) continue;
    for (const oi of o.items) {
      const variant = products
        .find((p) => p.id === oi.productId)
        ?.variants.find((v) => v.id === oi.variantId);
      if (!variant) continue;
      for (const line of variant.bom) {
        const base = toBaseQuantity(line.qty, line.unitId, units) * oi.qty;
        otherPendingMap.set(line.inventoryItemId, (otherPendingMap.get(line.inventoryItemId) ?? 0) + base);
      }
    }
  }

  const shortages: Array<{
    itemName: string;
    required: number;
    available: number;
    pendingOther: number;
  }> = [];
  let sufficient = true;
  let hasPendingCompetition = false;

  for (const [invId, required] of reqMap.entries()) {
    const inv = inventoryItems.find((i) => i.id === invId);
    if (!inv) continue;
    const pendingOther = otherPendingMap.get(invId) ?? 0;
    if (inv.stockQty < required) {
      sufficient = false;
      shortages.push({ itemName: inv.name, required, available: inv.stockQty, pendingOther });
    } else if (pendingOther > 0 && inv.stockQty < required + pendingOther) {
      hasPendingCompetition = true;
      shortages.push({ itemName: inv.name, required, available: inv.stockQty, pendingOther });
    }
  }

  return { sufficient, shortages, hasPendingCompetition };
}
