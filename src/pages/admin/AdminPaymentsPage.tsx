import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { formatArabicDateTime, formatMoney, formatSAR, getCurrency } from '../../lib/money';
import { btnPrimaryCls, inputCls, labelCls, Modal } from '../../components/ui/Primitives';
import type { CurrencyCode } from '../../types';

export const AdminPaymentsPage: React.FC = () => {
  const { state, hasPermission, issueRefund } = useAppStore();
  const [refundOpen, setRefundOpen] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [paymentAccountId, setPaymentAccountId] = useState(state.paymentAccounts[0]?.id ?? '');
  const [currency, setCurrency] = useState<CurrencyCode>('SAR');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');

  const verifiedOrders = state.orders.filter(
    (o) => o.paymentStatus === 'verified' || o.paymentStatus === 'refunded'
  );

  const handleRefund = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!orderId || !paymentAccountId || !num || !reason.trim()) return;
    const res = issueRefund({
      orderId,
      paymentAccountId,
      amountInCurrency: num,
      currency,
      reason: reason.trim(),
    });
    if (res.ok) {
      setRefundOpen(false);
      setAmount('');
      setReason('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2749]">المدفوعات والاسترداد</h1>
          <p className="text-sm text-[#0F2749]/60 mt-0.5">
            سجل التحويلات المؤكدة وتوثيق عمليات إعادة المبالغ للعملاء مع لقطة سعر الصرف
          </p>
        </div>
        {hasPermission('payments.refund') && (
          <button
            type="button"
            onClick={() => {
              setOrderId(verifiedOrders[0]?.id ?? '');
              setRefundOpen(true);
            }}
            className={btnPrimaryCls}
          >
            <RotateCcw className="w-4 h-4" />
            تسجيل استرداد مبلغ
          </button>
        )}
      </div>

      {/* Confirmed Payments */}
      <div className="bg-white rounded-[28px] border border-[#0F2749]/8 overflow-hidden">
        <div className="px-5 py-4 border-b border-[#0F2749]/8">
          <h2 className="text-sm font-bold text-[#0F2749]">التحويلات المؤكدة</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-[#FAF9F6] text-xs text-[#0F2749]/65 border-b border-[#0F2749]/8">
              <tr>
                <th className="py-3 px-4">الطلب</th>
                <th className="py-3 px-4">العميل</th>
                <th className="py-3 px-4">الحساب المستقبل</th>
                <th className="py-3 px-4">المبلغ بعملة الطلب</th>
                <th className="py-3 px-4">المقابل بـ SAR</th>
                <th className="py-3 px-4">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0F2749]/6">
              {verifiedOrders.map((o) => (
                <tr key={o.id}>
                  <td className="py-3 px-4 font-mono font-bold text-[#0F2749]">{o.ref}</td>
                  <td className="py-3 px-4">{o.customerName}</td>
                  <td className="py-3 px-4 text-xs font-semibold">
                    {state.paymentAccounts.find((a) => a.id === o.verifiedPaymentAccountId)?.name ?? '—'}
                  </td>
                  <td className="py-3 px-4 tabular-nums font-bold">
                    {formatMoney(
                      o.totalSAR * o.exchangeRateSnapshot,
                      getCurrency(state.currencies, o.currency)
                    )}
                  </td>
                  <td className="py-3 px-4 tabular-nums">{formatSAR(o.totalSAR)}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                        o.paymentStatus === 'refunded'
                          ? 'bg-[#F7EAE9] text-[#530600]'
                          : 'bg-[#E8F1EC] text-[#1F5137]'
                      }`}
                    >
                      {o.paymentStatus === 'refunded' ? 'مسترد' : 'مؤكد'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Refund Log */}
      <div className="bg-white rounded-[28px] border border-[#0F2749]/8 overflow-hidden">
        <div className="px-5 py-4 border-b border-[#0F2749]/8">
          <h2 className="text-sm font-bold text-[#0F2749]">سجل الاستردادات</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-[#FAF9F6] text-xs text-[#0F2749]/65 border-b border-[#0F2749]/8">
              <tr>
                <th className="py-3 px-4">الطلب</th>
                <th className="py-3 px-4">الحساب الصادر منه</th>
                <th className="py-3 px-4">المبلغ المسترد</th>
                <th className="py-3 px-4">لقطة الصرف</th>
                <th className="py-3 px-4">السبب</th>
                <th className="py-3 px-4">التاريخ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0F2749]/6">
              {state.refunds.map((r) => (
                <tr key={r.id}>
                  <td className="py-3 px-4 font-mono font-bold text-[#0F2749]">{r.orderRef}</td>
                  <td className="py-3 px-4 text-xs font-semibold">
                    {state.paymentAccounts.find((a) => a.id === r.paymentAccountId)?.name ?? '—'}
                  </td>
                  <td className="py-3 px-4 tabular-nums font-bold text-[#530600]">
                    {formatMoney(r.amountInCurrency, getCurrency(state.currencies, r.currency))}
                    <div className="text-[10.5px] text-[#0F2749]/50">{formatSAR(r.amountSAR)}</div>
                  </td>
                  <td className="py-3 px-4 text-xs tabular-nums">1 SAR = {r.exchangeRateSnapshot} {r.currency}</td>
                  <td className="py-3 px-4 text-xs">{r.reason}</td>
                  <td className="py-3 px-4 text-xs text-[#0F2749]/60">{formatArabicDateTime(r.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Refund Modal */}
      <Modal
        open={refundOpen}
        onClose={() => setRefundOpen(false)}
        size="md"
        title="تسجيل إعادة مبلغ (استرداد)"
        subtitle="يُسجل كحركة صادرة في كشف الحساب المحدد مع تثبيت سعر الصرف"
      >
        <form onSubmit={handleRefund} className="space-y-4">
          <div>
            <label className={labelCls}>الطلب *</label>
            <select value={orderId} onChange={(e) => setOrderId(e.target.value)} className={inputCls}>
              {verifiedOrders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.ref} — {o.customerName} ({formatSAR(o.totalSAR)})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>الحساب الذي خرج منه المبلغ *</label>
            <select
              value={paymentAccountId}
              onChange={(e) => setPaymentAccountId(e.target.value)}
              className={inputCls}
            >
              {state.paymentAccounts.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>العملة</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className={inputCls}
              >
                {state.currencies.map((c) => (
                  <option key={c.code} value={c.code}>{c.name} ({c.code})</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>المبلغ المسترد *</label>
              <input
                required
                type="number"
                step="any"
                min="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
          <div>
            <label className={labelCls}>سبب الاسترداد *</label>
            <textarea
              required
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className={inputCls}
            />
          </div>
          <button type="submit" className={`${btnPrimaryCls} w-full py-3`}>
            توثيق الاسترداد
          </button>
        </form>
      </Modal>
    </div>
  );
};
