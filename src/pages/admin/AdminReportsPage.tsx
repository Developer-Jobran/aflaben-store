import React from 'react';
import { BarChart3, Lock } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { formatMoney, formatSAR, getCurrency } from '../../lib/money';
import { PAYMENT_KIND_LABELS } from '../../lib/constants';
import { EmptyState } from '../../components/ui/Primitives';
import type { CurrencyCode } from '../../types';

/**
 * Dedicated Finance & Reports page — strictly separate from operational Admin Home.
 * Every calculation relies on immutable FX & COGS snapshots saved on transactions.
 */
export const AdminReportsPage: React.FC = () => {
  const { state, hasPermission, getPaymentAccountBalanceSAR, getSupplierBalanceSAR } =
    useAppStore();

  if (!hasPermission('reports.view')) {
    return (
      <EmptyState
        icon={<Lock className="w-7 h-7" />}
        title="لا تملك صلاحية عرض التقارير والمالية"
        description="جرّب التبديل إلى حساب «أحمد العطاس — مدير المتجر» من القائمة الجانبية لمعاينة الصفحة."
      />
    );
  }

  const paidOrders = state.orders.filter(
    (o) => o.paymentStatus === 'verified' || o.paymentStatus === 'refunded'
  );
  const grossRevenueSAR = paidOrders.reduce((s, o) => s + o.totalSAR, 0);
  const totalRefundsSAR = state.refunds.reduce((s, r) => s + r.amountSAR, 0);
  const netRevenueSAR = Math.max(0, grossRevenueSAR - totalRefundsSAR);

  const cogsSAR = state.orders
    .filter((o) => o.inventoryDeductedAt && !o.cancelledRestocked)
    .reduce(
      (s, o) =>
        s +
        o.items.reduce(
          (is, oi) => is + (oi.cogsUnitSnapshotSAR ?? 0) * oi.qty,
          0
        ),
      0
    );

  const grossProfitSAR = netRevenueSAR - cogsSAR;
  const totalExpensesSAR = state.expenses.reduce((s, e) => s + e.amountSAR, 0);
  const netProfitSAR = grossProfitSAR - totalExpensesSAR;

  const totalSupplierDueSAR = state.suppliers.reduce(
    (s, sup) => s + Math.max(0, getSupplierBalanceSAR(sup.id)),
    0
  );

  // Breakdown by transaction currency (using each order's immutable FX snapshot)
  const currencyBreakdown: Record<CurrencyCode, { ordersCount: number; amount: number; sar: number }> = {
    SAR: { ordersCount: 0, amount: 0, sar: 0 },
    YER: { ordersCount: 0, amount: 0, sar: 0 },
    USD: { ordersCount: 0, amount: 0, sar: 0 },
  };
  for (const o of paidOrders) {
    currencyBreakdown[o.currency].ordersCount += 1;
    currencyBreakdown[o.currency].amount += o.totalSAR * o.exchangeRateSnapshot;
    currencyBreakdown[o.currency].sar += o.totalSAR;
  }

  // Product profitability
  const prodStats = new Map<
    string,
    { name: string; qty: number; revSAR: number; costSAR: number }
  >();
  for (const o of state.orders.filter((x) => x.inventoryDeductedAt && !x.cancelledRestocked)) {
    for (const oi of o.items) {
      const curr = prodStats.get(oi.productId) ?? {
        name: oi.productName,
        qty: 0,
        revSAR: 0,
        costSAR: 0,
      };
      curr.qty += oi.qty;
      curr.revSAR += oi.unitPriceSAR * oi.qty;
      curr.costSAR += (oi.cogsUnitSnapshotSAR ?? 0) * oi.qty;
      prodStats.set(oi.productId, curr);
    }
  }
  const topProducts = Array.from(prodStats.values()).sort(
    (a, b) => b.revSAR - b.costSAR - (a.revSAR - a.costSAR)
  );

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#E0EBF1] text-[#0F2749] px-3 py-1 rounded-full mb-2">
          <BarChart3 className="w-3.5 h-3.5" />
          صفحة مالية منفصلة
        </div>
        <h1 className="text-2xl font-bold text-[#0F2749]">التقارير والمالية</h1>
        <p className="text-sm text-[#0F2749]/60 mt-0.5">
          تعتمد جميع الأرقام على لقطات أسعار الصرف والتكلفة المثبتة وقت كل عملية (لا تتأثر بتغيير أسعار الصرف لاحقاً)
        </p>
      </div>

      {/* Main Financial KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'صافي الإيرادات (بعد الاسترداد)', value: netRevenueSAR, note: `الاستردادات: ${formatSAR(totalRefundsSAR)}` },
          { label: 'تكلفة البضاعة المباعة (BOM)', value: cogsSAR, note: 'من لقطات الوصفات المثبتة' },
          { label: 'مجمل الربح', value: grossProfitSAR, note: `المصاريف: ${formatSAR(totalExpensesSAR)}` },
          {
            label: 'صافي الربح',
            value: netProfitSAR,
            dark: true,
            note: `مستحقات الموردين: ${formatSAR(totalSupplierDueSAR)}`,
          },
        ].map((card) => (
          <div
            key={card.label}
            className={`rounded-[26px] p-5 border ${
              card.dark
                ? 'bg-[#0F2749] text-white border-[#0F2749]'
                : 'bg-white text-[#0F2749] border-[#0F2749]/8'
            }`}
          >
            <div className={`text-xs font-semibold ${card.dark ? 'text-[#E0EBF1]' : 'text-[#0F2749]/65'}`}>
              {card.label}
            </div>
            <div className="text-2xl sm:text-3xl font-bold tabular-nums mt-2">
              {formatSAR(card.value)}
            </div>
            <div className={`text-[11px] mt-1.5 tabular-nums ${card.dark ? 'text-[#E0EBF1]/75' : 'text-[#0F2749]/55'}`}>
              {card.note}
            </div>
          </div>
        ))}
      </div>

      {/* Multi-currency breakdown */}
      <section className="bg-white rounded-[28px] border border-[#0F2749]/8 p-5 sm:p-6">
        <h2 className="text-base font-bold text-[#0F2749] mb-4">المبيعات حسب كل عملة منفصلة (موحدة بـ SAR)</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(['SAR', 'YER', 'USD'] as CurrencyCode[]).map((code) => {
            const c = getCurrency(state.currencies, code);
            const row = currencyBreakdown[code];
            return (
              <div key={code} className="rounded-2xl bg-[#FAF9F6] border border-[#0F2749]/8 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#0F2749]">{c.name}</span>
                  <span className="text-xs font-mono font-bold bg-[#E0EBF1] px-2 py-0.5 rounded-full">
                    {code}
                  </span>
                </div>
                <div className="text-xl font-bold text-[#0F2749] mt-3 tabular-nums">
                  {formatMoney(row.amount, c)}
                </div>
                <div className="text-xs text-[#0F2749]/60 mt-1 tabular-nums">
                  المعادل: {formatSAR(row.sar)} • ({row.ordersCount} طلب مؤكد)
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Detailed Payment Accounts Ledger Balances */}
      <section className="bg-white rounded-[28px] border border-[#0F2749]/8 overflow-hidden">
        <div className="px-5 py-4 border-b border-[#0F2749]/8">
          <h2 className="text-base font-bold text-[#0F2749]">كشف أرصدة حسابات الدفع (Ledger)</h2>
          <p className="text-xs text-[#0F2749]/60 mt-0.5">
            مشتق تلقائياً: الرصيد الافتتاحي + التحويلات المؤكدة − الاستردادات − دفعات الموردين − المصاريف
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-[#FAF9F6] text-xs text-[#0F2749]/65 border-b border-[#0F2749]/8">
              <tr>
                <th className="py-3 px-4">الحساب</th>
                <th className="py-3 px-4">النوع</th>
                <th className="py-3 px-4">الرصيد الافتتاحي</th>
                <th className="py-3 px-4">مقبوضات الطلبات</th>
                <th className="py-3 px-4">صادرات (استرداد/موردين/مصاريف)</th>
                <th className="py-3 px-4">الرصيد الدفتري الحالي</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0F2749]/6 tabular-nums">
              {state.paymentAccounts.map((acc) => {
                const inflow = state.orders
                  .filter(
                    (o) =>
                      o.verifiedPaymentAccountId === acc.id &&
                      (o.paymentStatus === 'verified' || o.paymentStatus === 'refunded')
                  )
                  .reduce((s, o) => s + o.totalSAR, 0);
                const out =
                  state.refunds.filter((r) => r.paymentAccountId === acc.id).reduce((s, r) => s + r.amountSAR, 0) +
                  state.purchaseInvoices.filter((p) => p.paymentAccountId === acc.id).reduce((s, p) => s + p.paidSAR, 0) +
                  state.supplierPayments.filter((p) => p.paymentAccountId === acc.id).reduce((s, p) => s + p.amountSAR, 0) +
                  state.expenses.filter((e) => e.paymentAccountId === acc.id).reduce((s, e) => s + e.amountSAR, 0);
                const bal = getPaymentAccountBalanceSAR(acc.id);
                return (
                  <tr key={acc.id}>
                    <td className="py-3 px-4 font-bold text-[#0F2749]">{acc.name}</td>
                    <td className="py-3 px-4 text-xs">{PAYMENT_KIND_LABELS[acc.kind]}</td>
                    <td className="py-3 px-4 text-xs">{formatSAR(acc.openingBalanceSAR)}</td>
                    <td className="py-3 px-4 text-xs text-emerald-800 font-semibold">+{formatSAR(inflow)}</td>
                    <td className="py-3 px-4 text-xs text-[#530600] font-semibold">-{formatSAR(out)}</td>
                    <td className="py-3 px-4 font-bold text-[#0F2749]">{formatSAR(bal)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Most Profitable Products */}
      <section className="bg-white rounded-[28px] border border-[#0F2749]/8 overflow-hidden">
        <div className="px-5 py-4 border-b border-[#0F2749]/8 text-base font-bold text-[#0F2749]">
          المنتجات والبكجات الأكثر مبيعاً وربحية
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-[#FAF9F6] text-xs text-[#0F2749]/65 border-b border-[#0F2749]/8">
              <tr>
                <th className="py-3 px-4">المنتج</th>
                <th className="py-3 px-4">الكمية المباعة</th>
                <th className="py-3 px-4">المبيعات</th>
                <th className="py-3 px-4">التكلفة (BOM)</th>
                <th className="py-3 px-4">الربح التقديري</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0F2749]/6 tabular-nums">
              {topProducts.map((tp) => (
                <tr key={tp.name}>
                  <td className="py-3 px-4 font-bold text-[#0F2749]">{tp.name}</td>
                  <td className="py-3 px-4">{tp.qty}</td>
                  <td className="py-3 px-4">{formatSAR(tp.revSAR)}</td>
                  <td className="py-3 px-4 text-[#6A4733]">{formatSAR(tp.costSAR)}</td>
                  <td className="py-3 px-4 font-bold text-emerald-800">{formatSAR(tp.revSAR - tp.costSAR)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
