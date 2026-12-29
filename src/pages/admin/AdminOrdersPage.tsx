import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  MessageCircle,
  Search,
  XCircle,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import {
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  ORDER_STATUS_META,
  WHATSAPP_TEMPLATES,
  type WhatsAppTemplateKey,
} from '../../lib/constants';
import { formatArabicDateTime, formatMoney, formatSAR, getCurrency } from '../../lib/money';
import { checkOrderStockStatus } from '../../lib/bom';
import {
  btnGhostCls,
  btnPrimaryCls,
  inputCls,
  labelCls,
  Modal,
} from '../../components/ui/Primitives';
import type { Order, OrderStatus } from '../../types';

export const AdminOrdersPage: React.FC = () => {
  const {
    state,
    hasPermission,
    verifyTransferAndStartPreparing,
    rejectOrderPayment,
    advanceOrderStatus,
    cancelOrder,
    notify,
  } = useAppStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>(searchParams.get('status') ?? 'all');
  const [accountFilter, setAccountFilter] = useState<string>('all');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(searchParams.get('open'));

  // Confirm transfer modal state
  const [actualAccountId, setActualAccountId] = useState('');
  const [waTemplate, setWaTemplate] = useState<WhatsAppTemplateKey>('received');

  // Cancel modal state
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [restockChoice, setRestockChoice] = useState<'yes' | 'no' | ''>('');

  // Reject payment state
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (
        accountFilter !== 'all' &&
        o.verifiedPaymentAccountId !== accountFilter &&
        o.requestedPaymentAccountId !== accountFilter
      ) {
        return false;
      }
      if (q) {
        return (
          o.ref.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerPhone.includes(q)
        );
      }
      return true;
    });
  }, [state.orders, query, statusFilter, accountFilter]);

  const selectedOrder: Order | undefined = selectedOrderId
    ? state.orders.find((o) => o.id === selectedOrderId)
    : undefined;

  const openOrder = (order: Order) => {
    setSelectedOrderId(order.id);
    setActualAccountId(order.verifiedPaymentAccountId ?? order.requestedPaymentAccountId);
    setWaTemplate(
      order.status === 'new_pending_payment'
        ? 'received'
        : order.status === 'preparing'
          ? 'verified_preparing'
          : order.status === 'ready_shipped'
            ? 'ready_shipped'
            : 'cancelled'
    );
  };

  const closeOrder = () => {
    setSelectedOrderId(null);
    if (searchParams.get('open')) {
      searchParams.delete('open');
      setSearchParams(searchParams, { replace: true });
    }
  };

  const stockCheck = selectedOrder && !selectedOrder.inventoryDeductedAt
    ? checkOrderStockStatus(selectedOrder, state.orders, state.products, state.inventoryItems, state.units)
    : null;

  const handleConfirmCancel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || !cancelReason.trim()) return;
    if (selectedOrder.inventoryDeductedAt && !restockChoice) return;
    cancelOrder(selectedOrder.id, cancelReason.trim(), restockChoice === 'yes');
    setCancelOpen(false);
    setCancelReason('');
    setRestockChoice('');
  };

  const handleReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || !rejectReason.trim()) return;
    rejectOrderPayment(selectedOrder.id, rejectReason.trim());
    setRejectOpen(false);
    setRejectReason('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F2749]">إدارة الطلبات</h1>
        <p className="text-sm text-[#0F2749]/60 mt-0.5">
          البحث برقم الطلب أو الجوال أو الاسم — تأكيد التحويل وخصم المخزون وفق الوصفة
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-3xl border border-[#0F2749]/8 p-4 flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#0F2749]/40 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث برقم الطلب (مثل AFB-26-1042) أو الجوال أو الاسم..."
            className={`${inputCls} pr-10`}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={`${inputCls} lg:w-56`}
        >
          <option value="all">جميع الحالات</option>
          {(Object.keys(ORDER_STATUS_META) as OrderStatus[]).map((st) => (
            <option key={st} value={st}>{ORDER_STATUS_META[st].label}</option>
          ))}
        </select>
        <select
          value={accountFilter}
          onChange={(e) => setAccountFilter(e.target.value)}
          className={`${inputCls} lg:w-52`}
        >
          <option value="all">جميع حسابات الدفع</option>
          {state.paymentAccounts.map((a) => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </select>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-[28px] border border-[#0F2749]/8 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-[#FAF9F6] border-b border-[#0F2749]/8 text-xs text-[#0F2749]/65">
              <tr>
                <th className="py-3.5 px-4 font-semibold">رقم الطلب</th>
                <th className="py-3.5 px-4 font-semibold">العميل</th>
                <th className="py-3.5 px-4 font-semibold">المدينة والتسليم</th>
                <th className="py-3.5 px-4 font-semibold">حساب التحويل</th>
                <th className="py-3.5 px-4 font-semibold">الإجمالي</th>
                <th className="py-3.5 px-4 font-semibold">الحالة</th>
                <th className="py-3.5 px-4 font-semibold">التاريخ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0F2749]/6">
              {filtered.map((o) => {
                const meta = ORDER_STATUS_META[o.status];
                const accId = o.verifiedPaymentAccountId ?? o.requestedPaymentAccountId;
                const acc = state.paymentAccounts.find((a) => a.id === accId);
                return (
                  <tr
                    key={o.id}
                    onClick={() => openOrder(o)}
                    className="hover:bg-[#E0EBF1]/25 cursor-pointer transition"
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-[#0F2749] whitespace-nowrap">
                      {o.ref}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#0F2749]">{o.customerName}</div>
                      <div className="text-xs text-[#0F2749]/55 tabular-nums">{o.customerPhone}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      <div className="font-semibold text-[#0F2749]">{o.cityName}</div>
                      <div className="text-[#0F2749]/55">{o.deliveryOptionLabel}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold text-[#0F2749]/80">
                      {acc?.name ?? '—'}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap tabular-nums">
                      <div className="font-bold text-[#0F2749]">
                        {formatMoney(
                          o.totalSAR * o.exchangeRateSnapshot,
                          getCurrency(state.currencies, o.currency)
                        )}
                      </div>
                      {o.currency !== 'SAR' && (
                        <div className="text-[11px] text-[#0F2749]/50">{formatSAR(o.totalSAR)}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${meta.bg} ${meta.text}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
                        {meta.label}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#0F2749]/60 whitespace-nowrap">
                      {formatArabicDateTime(o.createdAt)}
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-sm text-[#0F2749]/55">
                    لا توجد طلبات مطابقة للبحث.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Modal */}
      <Modal
        open={Boolean(selectedOrder)}
        onClose={closeOrder}
        size="xl"
        title={selectedOrder ? `تفاصيل الطلب ${selectedOrder.ref}` : ''}
        subtitle={
          selectedOrder
            ? `${selectedOrder.customerName} • ${selectedOrder.cityName} — ${selectedOrder.deliveryOptionLabel}`
            : ''
        }
      >
        {selectedOrder && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Right column: items, actions, WhatsApp */}
            <div className="lg:col-span-7 space-y-5">
              {/* Stock Advisory Warning */}
              {stockCheck && (!stockCheck.sufficient || stockCheck.hasPendingCompetition) && (
                <div className="rounded-2xl bg-[#F7EAE9] border border-[#530600]/20 p-4 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-[#530600] shrink-0 mt-0.5" />
                  <div className="text-xs text-[#530600] space-y-1">
                    <div className="font-bold">
                      {stockCheck.sufficient
                        ? 'تنبيه تنافس طلبات معلقة على نفس المخزون'
                        : 'تحذير: الرصيد الحالي في المخزون لا يكفي هذا الطلب'}
                    </div>
                    {stockCheck.shortages.map((s) => (
                      <div key={s.itemName}>
                        {s.itemName}: متاح {s.available} | مطلوب لهذا الطلب {s.required}
                        {s.pendingOther > 0 ? ` | طلبات معلقة أخرى ${s.pendingOther}` : ''}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Verify payment & deduct BOM block */}
              {selectedOrder.status === 'new_pending_payment' && hasPermission('payments.verify') && (
                <div className="rounded-2xl bg-[#E0EBF1]/50 border border-[#0F2749]/15 p-4 space-y-3">
                  <h4 className="text-sm font-bold text-[#0F2749]">
                    تأكيد إيصال التحويل ونقل الطلب إلى «قيد التجهيز»
                  </h4>
                  <div>
                    <label className={labelCls}>الحساب الفعلي الذي دخل إليه المبلغ *</label>
                    <select
                      value={actualAccountId}
                      onChange={(e) => setActualAccountId(e.target.value)}
                      className={inputCls}
                    >
                      {state.paymentAccounts.map((a) => (
                        <option key={a.id} value={a.id}>{a.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => verifyTransferAndStartPreparing(selectedOrder.id, actualAccountId)}
                      className={btnPrimaryCls}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      تأكيد التحويل وخصم المخزون
                    </button>
                    <button
                      type="button"
                      onClick={() => setRejectOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#F7EAE9] text-[#530600] px-4 py-2 text-xs font-bold hover:bg-[#efd8d6] cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" />
                      رفض الإيصال
                    </button>
                  </div>
                </div>
              )}

              {/* Status Actions after confirmation */}
              {hasPermission('orders.manage') &&
                (selectedOrder.status === 'preparing' || selectedOrder.status === 'ready_shipped') && (
                  <div className="flex flex-wrap gap-2">
                    {selectedOrder.status === 'preparing' && (
                      <button
                        type="button"
                        onClick={() => advanceOrderStatus(selectedOrder.id, 'ready_shipped')}
                        className={btnPrimaryCls}
                      >
                        تحديث إلى: جاهز / تم الشحن
                      </button>
                    )}
                    {selectedOrder.status === 'ready_shipped' && (
                      <button
                        type="button"
                        onClick={() => advanceOrderStatus(selectedOrder.id, 'completed')}
                        className={btnPrimaryCls}
                      >
                        تحديث إلى: مكتمل
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setRestockChoice('');
                        setCancelReason('');
                        setCancelOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#F7EAE9] text-[#530600] px-4 py-2 text-xs font-bold cursor-pointer"
                    >
                      إلغاء الطلب
                    </button>
                  </div>
                )}

              {/* Items breakdown */}
              <div className="rounded-2xl border border-[#0F2749]/10 overflow-hidden">
                <div className="bg-[#FAF9F6] px-4 py-2.5 text-xs font-bold text-[#0F2749]">
                  بنود الطلب
                </div>
                <div className="divide-y divide-[#0F2749]/6">
                  {selectedOrder.items.map((oi) => (
                    <div key={oi.id} className="p-3.5 flex items-center gap-3">
                      <img src={oi.image} alt="" className="w-12 h-12 rounded-xl bg-[#F2EEE2] object-cover shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold text-[#0F2749]">{oi.productName}</div>
                        <div className="text-xs text-[#0F2749]/60">
                          {oi.variantLabel} × {oi.qty}
                          {hasPermission('products.costs_view') && oi.cogsUnitSnapshotSAR !== undefined && (
                            <span className="mr-2 text-[#6A4733]">
                              (لقطة التكلفة: {formatSAR(oi.cogsUnitSnapshotSAR)}/وحدة)
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="text-sm font-bold tabular-nums text-[#0F2749]">
                        {formatSAR(oi.unitPriceSAR * oi.qty)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="bg-[#FAF9F6] px-4 py-3 text-xs space-y-1 border-t border-[#0F2749]/8">
                  <div className="flex justify-between">
                    <span className="text-[#0F2749]/65">الشحن</span>
                    <span className="tabular-nums font-semibold">
                      {selectedOrder.freeShippingApplied ? 'مجاني' : formatSAR(selectedOrder.shippingFeeSAR)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-[#0F2749] pt-1">
                    <span>الإجمالي (لقطة الصرف: 1 SAR = {selectedOrder.exchangeRateSnapshot} {selectedOrder.currency})</span>
                    <span className="tabular-nums">
                      {formatMoney(
                        selectedOrder.totalSAR * selectedOrder.exchangeRateSnapshot,
                        getCurrency(state.currencies, selectedOrder.currency)
                      )}
                    </span>
                  </div>
                </div>
              </div>

              {/* WhatsApp Templates */}
              {hasPermission('orders.whatsapp') && (
                <div className="rounded-2xl bg-[#F2EEE2]/55 border border-[#0F2749]/10 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0F2749] flex items-center gap-1.5">
                      <MessageCircle className="w-4 h-4" />
                      رسالة واتساب جاهزة للعميل ({selectedOrder.customerPhone})
                    </span>
                    <select
                      value={waTemplate}
                      onChange={(e) => setWaTemplate(e.target.value as WhatsAppTemplateKey)}
                      className="rounded-lg bg-white border border-[#0F2749]/15 px-2.5 py-1 text-xs font-semibold text-[#0F2749]"
                    >
                      {WHATSAPP_TEMPLATES.map((t) => (
                        <option key={t.key} value={t.key}>{t.label}</option>
                      ))}
                    </select>
                  </div>
                  <pre className="whitespace-pre-wrap font-sans text-xs bg-white rounded-xl p-3 border border-[#0F2749]/8 text-[#0F2749]/85 leading-relaxed">
                    {buildWhatsAppMessage(selectedOrder, waTemplate)}
                  </pre>
                  <div className="flex gap-2">
                    <a
                      href={buildWhatsAppUrl(
                        selectedOrder.customerPhone,
                        buildWhatsAppMessage(selectedOrder, waTemplate)
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className={btnPrimaryCls}
                    >
                      <MessageCircle className="w-4 h-4" />
                      فتح في واتساب
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(buildWhatsAppMessage(selectedOrder, waTemplate));
                        notify('تم نسخ نص رسالة واتساب');
                      }}
                      className={btnGhostCls}
                    >
                      <Copy className="w-3.5 h-3.5" />
                      نسخ الرسالة
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Left column: Receipt preview + Vertical Timeline (Admin only!) */}
            <div className="lg:col-span-5 space-y-5">
              <div className="rounded-2xl border border-[#0F2749]/10 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0F2749]">إيصال التحويل المرفق</span>
                  {selectedOrder.transferRef && (
                    <span className="font-mono text-[11px] font-bold text-[#0F2749]/70">
                      #{selectedOrder.transferRef}
                    </span>
                  )}
                </div>
                <div className="rounded-xl overflow-hidden border border-[#0F2749]/10 bg-[#FAF9F6]">
                  <img
                    src={selectedOrder.receiptImageUrl}
                    alt="إيصال التحويل"
                    className="w-full max-h-72 object-contain"
                  />
                </div>
                <div className="text-xs text-[#0F2749]/65 space-y-0.5">
                  {selectedOrder.senderName && <div>اسم المحول: <strong>{selectedOrder.senderName}</strong></div>}
                  <div>
                    الحساب المطلوب:{' '}
                    <strong>
                      {state.paymentAccounts.find((a) => a.id === selectedOrder.requestedPaymentAccountId)?.name}
                    </strong>
                  </div>
                  {selectedOrder.verifiedPaymentAccountId && (
                    <div>
                      الحساب المؤكد:{' '}
                      <strong className="text-emerald-800">
                        {state.paymentAccounts.find((a) => a.id === selectedOrder.verifiedPaymentAccountId)?.name}
                      </strong>
                    </div>
                  )}
                </div>
              </div>

              {/* Clean Vertical Timeline (Strictly Admin) */}
              <div className="rounded-2xl border border-[#0F2749]/10 p-4">
                <h4 className="text-xs font-bold text-[#0F2749] mb-4">سجل مراحل الطلب</h4>
                <ol className="relative border-r border-[#0F2749]/15 space-y-4 pr-5">
                  {selectedOrder.timeline.map((t, i) => (
                    <li key={i} className="relative">
                      <span className="absolute -right-[25px] top-1 w-2.5 h-2.5 rounded-full bg-[#0F2749] ring-4 ring-white" />
                      <div className="text-xs font-bold text-[#0F2749]">{t.title}</div>
                      {t.note && <div className="text-[11px] text-[#0F2749]/65 mt-0.5">{t.note}</div>}
                      <div className="text-[10.5px] text-[#0F2749]/45 mt-0.5">
                        {t.by} • {formatArabicDateTime(t.at)}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Mandatory Restock / No-Restock Cancel Modal */}
      <Modal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        size="md"
        title="إلغاء الطلب"
        subtitle={
          selectedOrder?.inventoryDeductedAt
            ? 'تم خصم مخزون هذا الطلب مسبقاً — يجب تحديد مصير الكميات المخصومة'
            : 'لم يُخصم مخزون هذا الطلب بعد'
        }
      >
        <form onSubmit={handleConfirmCancel} className="space-y-4">
          {selectedOrder?.inventoryDeductedAt && (
            <div className="space-y-2">
              <label className={labelCls}>الإجراء المطلوب للمخزون (إلزامي) *</label>
              <button
                type="button"
                onClick={() => setRestockChoice('yes')}
                className={`w-full text-right rounded-2xl border p-3.5 text-sm font-semibold cursor-pointer ${
                  restockChoice === 'yes'
                    ? 'bg-[#0F2749] text-white border-[#0F2749]'
                    : 'bg-[#FAF9F6] text-[#0F2749] border-[#0F2749]/15'
                }`}
              >
                إرجاع الكميات إلى المخزون
              </button>
              <button
                type="button"
                onClick={() => setRestockChoice('no')}
                className={`w-full text-right rounded-2xl border p-3.5 text-sm font-semibold cursor-pointer ${
                  restockChoice === 'no'
                    ? 'bg-[#530600] text-white border-[#530600]'
                    : 'bg-[#FAF9F6] text-[#0F2749] border-[#0F2749]/15'
                }`}
              >
                عدم الإرجاع (تالف / تم استخدامه)
              </button>
            </div>
          )}
          <div>
            <label className={labelCls}>سبب الإلغاء (إلزامي) *</label>
            <textarea
              required
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="اكتب السبب بوضوح لتوثيقه في سجل الطلب..."
              className={inputCls}
            />
          </div>
          <button
            type="submit"
            disabled={Boolean(selectedOrder?.inventoryDeductedAt && !restockChoice)}
            className="w-full rounded-full bg-[#530600] text-white py-3 text-sm font-bold disabled:opacity-40 cursor-pointer"
          >
            تأكيد الإلغاء
          </button>
        </form>
      </Modal>

      {/* Reject Receipt Modal */}
      <Modal
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        size="md"
        title="رفض إيصال التحويل"
        subtitle="سيتم إلغاء الطلب دون أي خصم من المخزون"
      >
        <form onSubmit={handleReject} className="space-y-4">
          <div>
            <label className={labelCls}>سبب الرفض *</label>
            <textarea
              required
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="مثال: الصورة غير واضحة أو لم يصل المبلغ للحساب..."
              className={inputCls}
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-full bg-[#530600] text-white py-3 text-sm font-bold cursor-pointer"
          >
            رفض وإلغاء الطلب
          </button>
        </form>
      </Modal>
    </div>
  );
};
