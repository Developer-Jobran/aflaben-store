import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  BookOpenCheck,
  Clock,
  PackageCheck,
  Plus,
  ShoppingBag,
  SlidersHorizontal,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { ORDER_STATUS_META } from '../../lib/constants';
import { formatQty, getUnitShort } from '../../lib/units';

type FilterScope = 'needs_you' | 'today' | 'all';

interface TrayCard {
  id: string;
  kind: 'order' | 'recipe' | 'stock';
  statusTitle: string;
  statusColor: string;
  subtitle: string;
  name: string;
  actionLabel: string;
  actionTo: string;
  needsAction: boolean;
  isToday: boolean;
  previewImage?: string;
  tag?: string;
}

export const AdminHomePage: React.FC = () => {
  const { state, hasPermission } = useAppStore();
  const [scope, setScope] = useState<FilterScope>('all');

  const todayPrefix = new Date().toISOString().slice(0, 10);

  const newPendingOrders = state.orders.filter((o) => o.status === 'new_pending_payment');
  const preparingOrders = state.orders.filter((o) => o.status === 'preparing');
  const readyOrders = state.orders.filter((o) => o.status === 'ready_shipped');
  const pendingRecipes = state.recipes.filter((r) => r.status === 'pending_review');
  const lowStockItems = state.inventoryItems.filter(
    (i) => i.active && i.stockQty <= i.lowStockThreshold
  );

  const allCards = useMemo<TrayCard[]>(() => {
    const orderCards: TrayCard[] = state.orders.map((o) => {
      const meta = ORDER_STATUS_META[o.status];
      const acc = state.paymentAccounts.find(
        (a) => a.id === (o.verifiedPaymentAccountId ?? o.requestedPaymentAccountId)
      );
      const needs = o.status === 'new_pending_payment';
      return {
        id: `ord-${o.id}`,
        kind: 'order',
        statusTitle:
          o.status === 'new_pending_payment'
            ? 'بانتظار التحويل'
            : o.status === 'preparing'
              ? 'قيد التجهيز'
              : o.status === 'ready_shipped'
                ? 'جاهز / تم الشحن'
                : meta.label,
        statusColor:
          o.status === 'cancelled' || o.status === 'refunded'
            ? 'text-[#530600]'
            : 'text-[#0F2749]',
        subtitle: `${o.ref} • ${acc?.name ?? o.currency}`,
        name: o.customerName,
        actionLabel: needs ? 'مراجعة الإيصال' : 'فتح الطلب',
        actionTo: `/admin/orders?open=${o.id}`,
        needsAction: needs,
        isToday: o.createdAt.slice(0, 10) === todayPrefix,
        previewImage: o.receiptImageUrl,
        tag: o.currency,
      };
    });

    const recipeCards: TrayCard[] = pendingRecipes.map((r) => ({
      id: `rec-${r.id}`,
      kind: 'recipe',
      statusTitle: 'وصفة زائر معلّقة',
      statusColor: 'text-[#0F2749]',
      subtitle: `${r.steps.length} خطوات • ${r.prepTime}`,
      name: r.title,
      actionLabel: 'مراجعة الوصفة',
      actionTo: '/admin/content?tab=recipes',
      needsAction: true,
      isToday: r.createdAt.slice(0, 10) === todayPrefix,
    }));

    const stockCards: TrayCard[] = lowStockItems.map((item) => {
      const short = getUnitShort(item.baseUnitId, state.units);
      return {
        id: `stk-${item.id}`,
        kind: 'stock',
        statusTitle: 'مخزون منخفض',
        statusColor: 'text-[#530600]',
        subtitle: `المتاح: ${formatQty(item.stockQty, short)}`,
        name: item.name,
        actionLabel: 'طلب توريد / تسوية',
        actionTo: '/admin/inventory',
        needsAction: true,
        isToday: true,
        tag: `${formatQty(item.lowStockThreshold, short)} حد`,
      };
    });

    return [...orderCards, ...recipeCards, ...stockCards];
  }, [state.orders, state.paymentAccounts, state.units, pendingRecipes, lowStockItems, todayPrefix]);

  const needsYouCount = allCards.filter((c) => c.needsAction).length;
  const todayCount = allCards.filter((c) => c.isToday).length;

  const visibleCards =
    scope === 'needs_you'
      ? allCards.filter((c) => c.needsAction)
      : scope === 'today'
        ? allCards.filter((c) => c.isToday)
        : allCards;

  const kpis = [
    {
      label: 'بانتظار تأكيد التحويل',
      value: newPendingOrders.length,
      icon: Clock,
      to: '/admin/orders?status=new_pending_payment',
      badgeCls: 'bg-[#E0EBF1] text-[#0F2749]',
    },
    {
      label: 'قيد التجهيز',
      value: preparingOrders.length,
      icon: ShoppingBag,
      to: '/admin/orders?status=preparing',
      badgeCls: 'bg-[#F2EEE2] text-[#0F2749]',
    },
    {
      label: 'جاهز / تم الشحن',
      value: readyOrders.length,
      icon: PackageCheck,
      to: '/admin/orders?status=ready_shipped',
      badgeCls: 'bg-[#E8F1EC] text-[#1F5137]',
    },
    {
      label: 'وصفات للمراجعة',
      value: pendingRecipes.length,
      icon: BookOpenCheck,
      to: '/admin/content?tab=recipes',
      badgeCls: 'bg-[#E0EBF1] text-[#0F2749]',
    },
    {
      label: 'تنبيهات المخزون',
      value: lowStockItems.length,
      icon: AlertTriangle,
      to: '/admin/inventory',
      danger: lowStockItems.length > 0,
      badgeCls: lowStockItems.length > 0 ? 'bg-[#F7EAE9] text-[#530600]' : 'bg-[#F2EEE2] text-[#0F2749]',
    },
  ];

  return (
    <div className="space-y-7">
      {/* Minimal Top Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-[#0F2749]">لوحة التشغيل</h1>

        {/* Fixed high-contrast segmented switcher */}
        <div className="inline-flex items-center bg-white rounded-full p-1 shadow-[0_2px_12px_rgba(15,39,73,0.05)] border border-[#0F2749]/8 self-start md:self-auto">
          {[
            { id: 'today' as FilterScope, label: 'اليوم', count: todayCount },
            { id: 'needs_you' as FilterScope, label: 'تحتاج مراجعتك', count: needsYouCount },
            { id: 'all' as FilterScope, label: 'الكل', count: allCards.length },
          ].map((seg) => {
            const active = scope === seg.id;
            return (
              <button
                key={seg.id}
                type="button"
                onClick={() => setScope(seg.id)}
                className={`relative isolate px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer whitespace-nowrap focus:outline-none ${
                  active ? 'text-white' : 'text-[#0F2749]/60 hover:text-[#0F2749]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="admin-scope-pill"
                    className="absolute inset-0 bg-[#0F2749] rounded-full z-0"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                  />
                )}
                <span className="relative z-10">
                  {seg.label} <span className="tabular-nums opacity-80">{seg.count}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          {hasPermission('settings.manage') && (
            <Link
              to="/admin/settings"
              className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#0F2749] px-4 py-2 text-xs font-bold shadow-[0_2px_10px_rgba(15,39,73,0.04)] border border-[#0F2749]/8 hover:bg-[#E0EBF1]/50 transition"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              القواعد
            </Link>
          )}
          {hasPermission('products.manage') && (
            <Link
              to="/admin/products"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0F2749] text-white px-4 py-2 text-xs font-bold shadow-[0_6px_16px_rgba(15,39,73,0.2)] hover:bg-[#1C3B67] transition"
            >
              <Plus className="w-3.5 h-3.5" />
              إضافة منتج
            </Link>
          )}
        </div>
      </div>

      {/* Balanced Operational KPI Cards (All 5 in crisp rounded white boxes — Screenshot 3 fix!) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {kpis.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.28, delay: i * 0.04 }}
            >
              <Link
                to={stat.to}
                className={`h-full rounded-[24px] bg-white border p-4 sm:p-5 shadow-[0_4px_18px_rgba(15,39,73,0.04)] hover:shadow-[0_10px_24px_rgba(15,39,73,0.08)] transition flex flex-col justify-between gap-3 ${
                  stat.danger ? 'border-[#530600]/25' : 'border-[#0F2749]/8'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${stat.badgeCls}`}
                  >
                    <Icon className="w-4 h-4" strokeWidth={2} />
                  </span>
                  <span
                    className={`text-3xl sm:text-[34px] font-black leading-none tabular-nums ${
                      stat.danger ? 'text-[#530600]' : 'text-[#0F2749]'
                    }`}
                  >
                    {stat.value}
                  </span>
                </div>
                <div className="text-xs font-semibold text-[#0F2749]/70 leading-snug">
                  {stat.label}
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      {/* Signature Papers Stadium Horizontal Framed Tray (single synced scroll!) */}
      <section className="overflow-x-auto no-scrollbar pb-2">
        {visibleCards.length === 0 ? (
          <div
            className="rounded-[34px] py-16 text-center text-sm font-medium text-[#0F2749]/60 border border-[#0F2749]/6"
            style={{
              background:
                'linear-gradient(180deg, rgba(205, 218, 212, 0.72) 0%, rgba(224, 235, 241, 0.6) 65%, rgba(242, 238, 226, 0.7) 100%)',
            }}
          >
            لا توجد عناصر ضمن هذا التصفية حالياً.
          </div>
        ) : (
          <div className="relative inline-flex min-w-full flex-col">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-[256px] rounded-[34px] border border-[#0F2749]/6"
              style={{
                background:
                  'linear-gradient(180deg, rgba(205, 218, 212, 0.72) 0%, rgba(224, 235, 241, 0.6) 65%, rgba(242, 238, 226, 0.7) 100%)',
              }}
            />
            <div className="relative z-10 flex items-start gap-4 px-5 sm:px-7 pt-6">
              {visibleCards.map((card, i) => (
                <motion.div
                  key={card.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: Math.min(i * 0.045, 0.3) }}
                  className="w-[152px] sm:w-[162px] shrink-0 flex flex-col"
                >
                  <motion.div whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 400, damping: 24 }}>
                    <Link
                      to={card.actionTo}
                      className="h-[208px] rounded-[16px] bg-white shadow-[0_6px_22px_rgba(15,39,73,0.06)] border border-[#0F2749]/6 p-2.5 overflow-hidden flex flex-col"
                    >
                      {card.kind === 'order' && card.previewImage ? (
                        <img
                          src={card.previewImage}
                          alt={card.name}
                          className="w-full h-full object-cover rounded-[10px] bg-[#FAF8F2]"
                        />
                      ) : card.kind === 'recipe' ? (
                        <div className="flex-1 flex flex-col justify-between p-1.5">
                          <div className="flex items-center justify-between">
                            <span className="w-7 h-7 rounded-lg bg-[#E0EBF1] text-[#0F2749] flex items-center justify-center">
                              <BookOpenCheck className="w-3.5 h-3.5" />
                            </span>
                            <span className="text-[10px] font-bold text-[#0F2749]/45">وصفة</span>
                          </div>
                          <div className="space-y-2 my-auto">
                            <div className="h-2 rounded-full bg-[#0F2749]/15 w-5/6" />
                            <div className="h-1.5 rounded-full bg-[#0F2749]/10 w-full" />
                            <div className="h-1.5 rounded-full bg-[#0F2749]/10 w-4/5" />
                            <div className="h-1.5 rounded-full bg-[#0F2749]/8 w-2/3" />
                          </div>
                          <div className="text-[10px] font-semibold text-[#0F2749]/55 truncate">
                            {card.subtitle}
                          </div>
                        </div>
                      ) : (
                        <div className="flex-1 flex flex-col justify-between p-1.5">
                          <div className="flex items-center justify-between">
                            <span className="w-7 h-7 rounded-lg bg-[#F7EAE9] text-[#530600] flex items-center justify-center">
                              <AlertTriangle className="w-3.5 h-3.5" />
                            </span>
                            <span className="text-[10px] font-bold text-[#530600] tabular-nums">
                              {card.tag}
                            </span>
                          </div>
                          <div className="space-y-2 my-auto">
                            <div className="h-2 rounded-full bg-[#530600]/18 w-4/5" />
                            <div className="h-1.5 rounded-full bg-[#0F2749]/8 w-full" />
                            <div className="h-1.5 rounded-full bg-[#0F2749]/8 w-3/4" />
                          </div>
                          <div className="text-[10.5px] font-bold text-[#530600] truncate tabular-nums">
                            {card.subtitle}
                          </div>
                        </div>
                      )}
                    </Link>
                  </motion.div>

                  <div className="pt-8 space-y-1">
                    <div className={`text-xs font-bold ${card.statusColor}`}>{card.statusTitle}</div>
                    <div className="text-[11px] text-[#0F2749]/55 truncate tabular-nums">
                      {card.subtitle}
                    </div>
                    <div className="text-[11px] text-[#0F2749]/72 font-medium truncate">
                      {card.name}
                    </div>
                    {card.needsAction && (
                      <div className="pt-2.5">
                        <Link
                          to={card.actionTo}
                          className="inline-flex items-center justify-center rounded-full bg-white text-[#0F2749] border border-[#0F2749]/8 shadow-[0_2px_8px_rgba(15,39,73,0.04)] px-3.5 py-1.5 text-[11px] font-bold hover:bg-[#0F2749] hover:text-white transition"
                        >
                          {card.actionLabel}
                        </Link>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
