import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Archive, Plus, Scale, Sliders } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { INVENTORY_KIND_LABELS } from '../../lib/constants';
import { formatQty, getUnitShort, getUnitsInSameFamily, UNIT_FAMILY_LABELS } from '../../lib/units';
import { formatArabicDateTime, formatMoney, formatSAR, getCurrency } from '../../lib/money';
import { getItemUnitCostSAR } from '../../lib/bom';
import {
  btnGhostCls,
  btnPrimaryCls,
  btnSecondaryCls,
  inputCls,
  labelCls,
  Modal,
} from '../../components/ui/Primitives';
import type { CurrencyCode, InventoryItemKind, UnitFamily } from '../../types';

type Tab = 'items' | 'units' | 'purchases' | 'log';

export const AdminInventoryPage: React.FC = () => {
  const {
    state,
    hasPermission,
    saveInventoryItem,
    toggleInventoryActive,
    recordStockAdjustment,
    saveUnit,
    toggleUnitActive,
    createPurchaseInvoice,
  } = useAppStore();

  const [tab, setTab] = useState<Tab>('items');
  const [kindFilter, setKindFilter] = useState<string>('all');

  // Modals
  const [itemModal, setItemModal] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemSku, setNewItemSku] = useState('');
  const [newItemKind, setNewItemKind] = useState<InventoryItemKind>('raw');
  const [newBaseUnit, setNewBaseUnit] = useState('u-g');
  const [newPurchUnit, setNewPurchUnit] = useState('u-kg');
  const [newStock, setNewStock] = useState('0');
  const [newThreshold, setNewThreshold] = useState('100');
  const [newCost, setNewCost] = useState('0.1');

  const [adjModal, setAdjModal] = useState(false);
  const [adjItemId, setAdjItemId] = useState('');
  const [adjDir, setAdjDir] = useState<'in' | 'out'>('out');
  const [adjQty, setAdjQty] = useState('');
  const [adjUnitId, setAdjUnitId] = useState('');
  const [adjReason, setAdjReason] = useState('');

  const [unitModal, setUnitModal] = useState(false);
  const [uName, setUName] = useState('');
  const [uShort, setUShort] = useState('');
  const [uFamily, setUFamily] = useState<UnitFamily>('count');
  const [uFactor, setUFactor] = useState('1');

  const [pinvModal, setPinvModal] = useState(false);
  const [pSupplierId, setPSupplierId] = useState(state.suppliers[0]?.id ?? '');
  const [pCurrency, setPCurrency] = useState<CurrencyCode>('SAR');
  const [pAccountId, setPAccountId] = useState(state.paymentAccounts[0]?.id ?? '');
  const [pPaid, setPPaid] = useState('0');
  const [pNotes, setPNotes] = useState('');
  const [pLines, setPLines] = useState<
    Array<{ inventoryItemId: string; qty: number; unitId: string; unitCostInCurrency: number }>
  >([
    {
      inventoryItemId: state.inventoryItems[0]?.id ?? '',
      qty: 1,
      unitId: state.inventoryItems[0]?.purchaseUnitId ?? 'u-kg',
      unitCostInCurrency: 145,
    },
  ]);

  const canManage = hasPermission('inventory.manage');
  const filteredItems = state.inventoryItems.filter(
    (i) => kindFilter === 'all' || i.kind === kindFilter
  );

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    saveInventoryItem({
      sku: newItemSku || `SKU-${Date.now().toString().slice(-4)}`,
      name: newItemName,
      kind: newItemKind,
      baseUnitId: newBaseUnit,
      purchaseUnitId: newPurchUnit,
      stockQty: Number(newStock) || 0,
      lowStockThreshold: Number(newThreshold) || 0,
      weightedAvgCostSAR: Number(newCost) || 0,
      lastPurchaseCostSAR: Number(newCost) || 0,
      active: true,
    });
    setItemModal(false);
    setNewItemName('');
    setNewItemSku('');
  };

  const handleAdj = (e: React.FormEvent) => {
    e.preventDefault();
    const res = recordStockAdjustment({
      inventoryItemId: adjItemId,
      direction: adjDir,
      qty: Number(adjQty),
      unitId: adjUnitId,
      reason: adjReason,
    });
    if (res.ok) {
      setAdjModal(false);
      setAdjQty('');
      setAdjReason('');
    }
  };

  const handleAddUnit = (e: React.FormEvent) => {
    e.preventDefault();
    saveUnit({
      name: uName,
      shortName: uShort,
      family: uFamily,
      toBaseFactor: Number(uFactor) || 1,
      isBase: false,
      active: true,
    });
    setUnitModal(false);
    setUName('');
    setUShort('');
    setUFactor('1');
  };

  const handleSavePurchase = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createPurchaseInvoice({
      supplierId: pSupplierId,
      currency: pCurrency,
      lines: pLines.filter((l) => l.qty > 0 && l.inventoryItemId),
      paidInCurrency: Number(pPaid) || 0,
      paymentAccountId: pAccountId,
      notes: pNotes,
    });
    if (res.ok) {
      setPinvModal(false);
      setPPaid('0');
      setPNotes('');
    }
  };

  const tabs: Array<{ id: Tab; label: string }> = [
    { id: 'items', label: 'أصناف المخزون' },
    { id: 'purchases', label: 'فواتير الشراء' },
    { id: 'units', label: 'الوحدات والتحويلات' },
    { id: 'log', label: 'سجل الحركات (Audit)' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2749]">المخزون والوحدات وفواتير الشراء</h1>
          <p className="text-sm text-[#0F2749]/60 mt-0.5">
            طريقة التكلفة الحالية:{' '}
            <strong>
              {state.settings.costingMethod === 'weighted_avg'
                ? 'المتوسط المرجح (Weighted Average)'
                : 'آخر سعر شراء (Last Purchase Price)'}
            </strong>
          </p>
        </div>
        {canManage && (
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setItemModal(true)} className={btnSecondaryCls}>
              <Plus className="w-4 h-4" /> صنف جديد
            </button>
            <button type="button" onClick={() => setPinvModal(true)} className={btnPrimaryCls}>
              <Plus className="w-4 h-4" /> فاتورة شراء
            </button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`relative isolate px-4 py-2 rounded-full text-xs sm:text-sm font-bold shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2749]/30 transition ${
              tab === t.id ? 'text-white' : 'bg-white border border-[#0F2749]/10 text-[#0F2749]/75 hover:text-[#0F2749]'
            }`}
          >
            {tab === t.id && (
              <motion.span
                layoutId="inv-tabs"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                className="absolute inset-0 bg-[#0F2749] rounded-full z-0"
              />
            )}
            <span className="relative z-10">{t.label}</span>
          </button>
        ))}
      </div>

      {/* Items Tab */}
      {tab === 'items' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(['all', 'raw', 'finished', 'packaging'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKindFilter(k)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                  kindFilter === k
                    ? 'bg-[#0F2749] text-white border-[#0F2749]'
                    : 'bg-white text-[#0F2749]/75 border-[#0F2749]/12'
                }`}
              >
                {k === 'all' ? 'الكل' : INVENTORY_KIND_LABELS[k]}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-[28px] border border-[#0F2749]/8 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-right">
                <thead className="bg-[#FAF9F6] text-xs text-[#0F2749]/65 border-b border-[#0F2749]/8">
                  <tr>
                    <th className="py-3 px-4">الصنف</th>
                    <th className="py-3 px-4">النوع</th>
                    <th className="py-3 px-4">الرصيد الحالي</th>
                    <th className="py-3 px-4">وحدة الشراء</th>
                    <th className="py-3 px-4">التكلفة / وحدة أساسية</th>
                    <th className="py-3 px-4">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0F2749]/6">
                  {filteredItems.map((item) => {
                    const low = item.stockQty <= item.lowStockThreshold;
                    const unitShort = getUnitShort(item.baseUnitId, state.units);
                    const cost = getItemUnitCostSAR(item, state.settings.costingMethod);
                    return (
                      <tr key={item.id} className={!item.active ? 'opacity-50' : ''}>
                        <td className="py-3 px-4">
                          <div className="font-bold text-[#0F2749]">{item.name}</div>
                          <div className="text-[11px] font-mono text-[#0F2749]/50">{item.sku}</div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-[11px] font-semibold bg-[#E0EBF1]/70 text-[#0F2749] px-2.5 py-0.5 rounded-full">
                            {INVENTORY_KIND_LABELS[item.kind]}
                          </span>
                        </td>
                        <td className="py-3 px-4 tabular-nums">
                          <span
                            className={`font-bold ${low ? 'text-[#530600]' : 'text-[#0F2749]'}`}
                          >
                            {formatQty(item.stockQty, unitShort)}
                          </span>
                          {low && (
                            <span className="mr-2 text-[10px] font-bold bg-[#F7EAE9] text-[#530600] px-2 py-0.5 rounded-full">
                              منخفض
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-xs text-[#0F2749]/70">
                          {getUnitShort(item.purchaseUnitId, state.units)}
                        </td>
                        <td className="py-3 px-4 tabular-nums text-xs font-semibold">
                          {cost.toFixed(4)} ر.س / {unitShort}
                        </td>
                        <td className="py-3 px-4">
                          {canManage && (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setAdjItemId(item.id);
                                  setAdjUnitId(item.baseUnitId);
                                  setAdjModal(true);
                                }}
                                className="inline-flex items-center gap-1 text-[11px] font-bold bg-[#E0EBF1] text-[#0F2749] px-2.5 py-1 rounded-full cursor-pointer"
                              >
                                <Sliders className="w-3 h-3" /> تسوية
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleInventoryActive(item.id)}
                                className="inline-flex items-center gap-1 text-[11px] font-semibold bg-[#FAF9F6] border border-[#0F2749]/12 text-[#0F2749]/70 px-2.5 py-1 rounded-full cursor-pointer"
                                title="أرشفة / تفعيل"
                              >
                                <Archive className="w-3 h-3" />
                                {item.active ? 'أرشفة' : 'تفعيل'}
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Purchases Tab */}
      {tab === 'purchases' && (
        <div className="bg-white rounded-[28px] border border-[#0F2749]/8 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right">
              <thead className="bg-[#FAF9F6] text-xs text-[#0F2749]/65 border-b border-[#0F2749]/8">
                <tr>
                  <th className="py-3 px-4">رقم الفاتورة</th>
                  <th className="py-3 px-4">المورد</th>
                  <th className="py-3 px-4">الإجمالي (لقطة الصرف)</th>
                  <th className="py-3 px-4">المدفوع / المتبقي</th>
                  <th className="py-3 px-4">التاريخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0F2749]/6">
                {state.purchaseInvoices.map((p) => {
                  const sup = state.suppliers.find((s) => s.id === p.supplierId);
                  const due = Math.max(0, p.totalSAR - p.paidSAR);
                  return (
                    <tr key={p.id}>
                      <td className="py-3 px-4 font-mono font-bold">{p.invoiceNo}</td>
                      <td className="py-3 px-4 font-semibold">{sup?.name ?? '—'}</td>
                      <td className="py-3 px-4 tabular-nums">
                        <div className="font-bold">
                          {formatMoney(p.totalInCurrency, getCurrency(state.currencies, p.currency))}
                        </div>
                        <div className="text-[11px] text-[#0F2749]/50">
                          {formatSAR(p.totalSAR)} (1 SAR = {p.exchangeRateSnapshot} {p.currency})
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs tabular-nums">
                        <div className="text-emerald-800 font-semibold">مدفوع: {formatSAR(p.paidSAR)}</div>
                        {due > 0 && <div className="text-[#530600] font-bold">آجل: {formatSAR(due)}</div>}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#0F2749]/60">{formatArabicDateTime(p.createdAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Units Tab */}
      {tab === 'units' && (
        <div className="space-y-4">
          {canManage && (
            <button type="button" onClick={() => setUnitModal(true)} className={btnPrimaryCls}>
              <Scale className="w-4 h-4" /> إضافة وحدة تحويل جديدة
            </button>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(['weight', 'volume', 'count'] as UnitFamily[]).map((fam) => (
              <div key={fam} className="bg-white rounded-[24px] border border-[#0F2749]/8 p-5 space-y-3">
                <h3 className="text-sm font-bold text-[#0F2749]">{UNIT_FAMILY_LABELS[fam]}</h3>
                <div className="space-y-2">
                  {state.units
                    .filter((u) => u.family === fam)
                    .map((u) => (
                      <div
                        key={u.id}
                        className={`flex items-center justify-between gap-2 rounded-xl bg-[#FAF9F6] px-3.5 py-2.5 text-xs ${
                          !u.active ? 'opacity-50' : ''
                        }`}
                      >
                        <div>
                          <span className="font-bold text-[#0F2749]">{u.name}</span>{' '}
                          <span className="text-[#0F2749]/55">({u.shortName})</span>
                          <div className="text-[10.5px] text-[#0F2749]/60 tabular-nums mt-0.5">
                            = {u.toBaseFactor} {u.isBase ? '(الوحدة الأساسية)' : 'من الوحدة الأساسية'}
                          </div>
                        </div>
                        {canManage && !u.isBase && (
                          <button
                            type="button"
                            onClick={() => toggleUnitActive(u.id)}
                            className="text-[10.5px] font-bold text-[#0F2749]/70 hover:text-[#0F2749] cursor-pointer"
                          >
                            {u.active ? 'تعطيل' : 'تفعيل'}
                          </button>
                        )}
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Movements Audit Log */}
      {tab === 'log' && (
        <div className="bg-white rounded-[28px] border border-[#0F2749]/8 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right">
              <thead className="bg-[#FAF9F6] text-xs text-[#0F2749]/65 border-b border-[#0F2749]/8">
                <tr>
                  <th className="py-3 px-4">الصنف</th>
                  <th className="py-3 px-4">الكمية</th>
                  <th className="py-3 px-4">الرصيد بعد</th>
                  <th className="py-3 px-4">السبب / المرجع</th>
                  <th className="py-3 px-4">بواسطة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0F2749]/6">
                {state.stockMovements.map((m) => {
                  const inv = state.inventoryItems.find((i) => i.id === m.inventoryItemId);
                  const short = inv ? getUnitShort(inv.baseUnitId, state.units) : '';
                  return (
                    <tr key={m.id}>
                      <td className="py-3 px-4 font-semibold">{inv?.name ?? '—'}</td>
                      <td
                        className={`py-3 px-4 tabular-nums font-bold ${
                          m.qtyDelta >= 0 ? 'text-emerald-800' : 'text-[#530600]'
                        }`}
                      >
                        {m.qtyDelta >= 0 ? '+' : ''}
                        {formatQty(m.qtyDelta, short)}
                      </td>
                      <td className="py-3 px-4 tabular-nums text-xs">
                        {formatQty(m.balanceAfter, short)}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#0F2749]/80">{m.reason}</td>
                      <td className="py-3 px-4 text-xs text-[#0F2749]/55">
                        {m.createdBy}
                        <div>{formatArabicDateTime(m.createdAt)}</div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* New Inventory Item Modal */}
      <Modal open={itemModal} onClose={() => setItemModal(false)} title="إضافة صنف مخزون جديد">
        <form onSubmit={handleSaveItem} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>اسم الصنف *</label>
              <input required value={newItemName} onChange={(e) => setNewItemName(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>النوع</label>
              <select
                value={newItemKind}
                onChange={(e) => setNewItemKind(e.target.value as InventoryItemKind)}
                className={inputCls}
              >
                <option value="raw">مادة خام</option>
                <option value="finished">منتج جاهز</option>
                <option value="packaging">مادة تغليف</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>رمز الصنف (SKU)</label>
              <input value={newItemSku} onChange={(e) => setNewItemSku(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>التكلفة الافتتاحية / وحدة أساسية (SAR)</label>
              <input type="number" step="any" value={newCost} onChange={(e) => setNewCost(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>الوحدة الأساسية (للخصم)</label>
              <select value={newBaseUnit} onChange={(e) => setNewBaseUnit(e.target.value)} className={inputCls}>
                {state.units.filter((u) => u.active).map((u) => (
                  <option key={u.id} value={u.id}>{u.name} ({u.shortName})</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>وحدة الشراء الافتراضية</label>
              <select value={newPurchUnit} onChange={(e) => setNewPurchUnit(e.target.value)} className={inputCls}>
                {state.units.filter((u) => u.active).map((u) => (
                  <option key={u.id} value={u.id}>{u.name} ({u.shortName})</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>الرصيد الافتتاحي (بالوحدة الأساسية)</label>
              <input type="number" step="any" value={newStock} onChange={(e) => setNewStock(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>حد التنبيه لانخفاض المخزون</label>
              <input type="number" step="any" value={newThreshold} onChange={(e) => setNewThreshold(e.target.value)} className={inputCls} />
            </div>
          </div>
          <button type="submit" className={`${btnPrimaryCls} w-full py-3`}>حفظ الصنف</button>
        </form>
      </Modal>

      {/* Stock Adjustment Modal */}
      <Modal open={adjModal} onClose={() => setAdjModal(false)} size="md" title="تسوية مخزون (Stock Adjustment)">
        <form onSubmit={handleAdj} className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setAdjDir('in')}
              className={`py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                adjDir === 'in' ? 'bg-[#0F2749] text-white border-[#0F2749]' : 'bg-[#FAF9F6] border-[#0F2749]/15'
              }`}
            >
              إضافة كمية (+)
            </button>
            <button
              type="button"
              onClick={() => setAdjDir('out')}
              className={`py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                adjDir === 'out' ? 'bg-[#530600] text-white border-[#530600]' : 'bg-[#FAF9F6] border-[#0F2749]/15'
              }`}
            >
              خصم كمية (-)
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>الكمية *</label>
              <input required type="number" step="any" min="0.01" value={adjQty} onChange={(e) => setAdjQty(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>الوحدة</label>
              <select value={adjUnitId} onChange={(e) => setAdjUnitId(e.target.value)} className={inputCls}>
                {getUnitsInSameFamily(
                  state.inventoryItems.find((i) => i.id === adjItemId)?.baseUnitId ?? 'u-g',
                  state.units
                ).map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className={labelCls}>سبب التسوية (إلزامي) *</label>
            <textarea
              required
              rows={2}
              value={adjReason}
              onChange={(e) => setAdjReason(e.target.value)}
              placeholder="مثال: تالف / عينات / فروقات جرد..."
              className={inputCls}
            />
          </div>
          <button type="submit" className={`${btnPrimaryCls} w-full py-3`}>اعتماد التسوية</button>
        </form>
      </Modal>

      {/* Add Unit Modal */}
      <Modal open={unitModal} onClose={() => setUnitModal(false)} size="md" title="إضافة وحدة تحويل جديدة">
        <form onSubmit={handleAddUnit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>اسم الوحدة *</label>
              <input required value={uName} onChange={(e) => setUName(e.target.value)} placeholder="مثال: كرتون كبير" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>الاختصار *</label>
              <input required value={uShort} onChange={(e) => setUShort(e.target.value)} placeholder="كرتون" className={inputCls} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>العائلة</label>
              <select value={uFamily} onChange={(e) => setUFamily(e.target.value as UnitFamily)} className={inputCls}>
                <option value="weight">الوزن (الأساس: جم)</option>
                <option value="volume">الحجم (الأساس: مل)</option>
                <option value="count">العدد (الأساس: حبة)</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>معامل التحويل للأساس *</label>
              <input required type="number" step="any" min="0.001" value={uFactor} onChange={(e) => setUFactor(e.target.value)} className={inputCls} />
            </div>
          </div>
          <button type="submit" className={`${btnPrimaryCls} w-full py-3`}>حفظ الوحدة</button>
        </form>
      </Modal>

      {/* Purchase Invoice Modal */}
      <Modal open={pinvModal} onClose={() => setPinvModal(false)} size="xl" title="إصدار فاتورة شراء جديدة" subtitle="تزيد رصيد المخزون وتُحدّث المتوسط المرجح وآخر سعر شراء تلقائياً">
        <form onSubmit={handleSavePurchase} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>المورد</label>
              <select value={pSupplierId} onChange={(e) => setPSupplierId(e.target.value)} className={inputCls}>
                {state.suppliers.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>عملة الفاتورة</label>
              <select value={pCurrency} onChange={(e) => setPCurrency(e.target.value as CurrencyCode)} className={inputCls}>
                {state.currencies.map((c) => (
                  <option key={c.code} value={c.code}>{c.name} ({c.code})</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>حساب الدفع (عند وجود مدفوع)</label>
              <select value={pAccountId} onChange={(e) => setPAccountId(e.target.value)} className={inputCls}>
                {state.paymentAccounts.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0F2749]">بنود الفاتورة</span>
              <button
                type="button"
                onClick={() =>
                  setPLines((prev) => [
                    ...prev,
                    {
                      inventoryItemId: state.inventoryItems[0]?.id ?? '',
                      qty: 1,
                      unitId: state.inventoryItems[0]?.purchaseUnitId ?? 'u-kg',
                      unitCostInCurrency: 0,
                    },
                  ])
                }
                className={btnGhostCls}
              >
                <Plus className="w-3.5 h-3.5" /> إضافة بند
              </button>
            </div>
            {pLines.map((line, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 bg-[#FAF9F6] p-3 rounded-2xl">
                <select
                  value={line.inventoryItemId}
                  onChange={(e) => {
                    const inv = state.inventoryItems.find((i) => i.id === e.target.value);
                    setPLines((prev) =>
                      prev.map((l, i) =>
                        i === idx
                          ? { ...l, inventoryItemId: e.target.value, unitId: inv?.purchaseUnitId ?? l.unitId }
                          : l
                      )
                    );
                  }}
                  className={`${inputCls} sm:col-span-5`}
                >
                  {state.inventoryItems.map((i) => (
                    <option key={i.id} value={i.id}>{i.name}</option>
                  ))}
                </select>
                <input
                  type="number"
                  step="any"
                  min="0.01"
                  value={line.qty}
                  onChange={(e) =>
                    setPLines((prev) =>
                      prev.map((l, i) => (i === idx ? { ...l, qty: Number(e.target.value) } : l))
                    )
                  }
                  placeholder="الكمية"
                  className={`${inputCls} sm:col-span-2`}
                />
                <select
                  value={line.unitId}
                  onChange={(e) =>
                    setPLines((prev) =>
                      prev.map((l, i) => (i === idx ? { ...l, unitId: e.target.value } : l))
                    )
                  }
                  className={`${inputCls} sm:col-span-2`}
                >
                  {getUnitsInSameFamily(
                    state.inventoryItems.find((i) => i.id === line.inventoryItemId)?.baseUnitId ?? 'u-g',
                    state.units
                  ).map((u) => (
                    <option key={u.id} value={u.id}>{u.shortName}</option>
                  ))}
                </select>
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={line.unitCostInCurrency}
                  onChange={(e) =>
                    setPLines((prev) =>
                      prev.map((l, i) =>
                        i === idx ? { ...l, unitCostInCurrency: Number(e.target.value) } : l
                      )
                    )
                  }
                  placeholder="سعر الوحدة"
                  className={`${inputCls} sm:col-span-3`}
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>المبلغ المدفوع الآن ({pCurrency}) — اتركه 0 للآجل</label>
              <input type="number" step="any" min="0" value={pPaid} onChange={(e) => setPPaid(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>ملاحظات</label>
              <input value={pNotes} onChange={(e) => setPNotes(e.target.value)} className={inputCls} />
            </div>
          </div>

          <button type="submit" className={`${btnPrimaryCls} w-full py-3`}>
            اعتماد الفاتورة وإدخال المخزون
          </button>
        </form>
      </Modal>
    </div>
  );
};
