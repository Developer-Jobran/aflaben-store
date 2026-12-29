import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Copy, MessageCircle, Store } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { buildWhatsAppUrl } from '../../lib/constants';
import { formatMoney, getCurrency } from '../../lib/money';
import { btnGhostCls, btnPrimaryCls } from '../../components/ui/Primitives';

export const OrderConfirmedPage: React.FC = () => {
  const { ref } = useParams();
  const { state, notify } = useAppStore();
  const order = state.orders.find((o) => o.ref === ref);

  const waText = `مرحباً فريق أفلابن، أود الاستفسار عن طلبي رقم: ${ref}`;
  const waUrl = buildWhatsAppUrl(state.settings.whatsappPhone, waText);

  return (
    <div className="max-w-xl mx-auto px-4 pt-12 sm:pt-16">
      <div className="rounded-[32px] overflow-hidden bg-white border border-[#0F2749]/10 shadow-sm">
        {/* Train-inspired crisp navy header overlapping card */}
        <div className="bg-[#0F2749] text-white px-6 pt-10 pb-14 text-center">
          <div className="w-16 h-16 rounded-full bg-white/12 mx-auto flex items-center justify-center mb-4">
            <CheckCircle2 className="w-9 h-9 text-[#E0EBF1]" />
          </div>
          <h1 className="text-2xl font-bold">تم استلام طلبك بنجاح</h1>
          <p className="text-sm text-[#E0EBF1]/85 mt-1.5">
            شكراً لاختيارك أفلابن — سنراجع إيصال التحويل ونتواصل معك عبر واتساب
          </p>
        </div>

        <div className="px-6 pb-8 -mt-8">
          <div className="bg-[#FAF9F6] rounded-2xl border border-[#0F2749]/12 p-5 text-center shadow-sm">
            <span className="text-xs font-semibold text-[#0F2749]/60">الرقم المرجعي للطلب</span>
            <div className="flex items-center justify-center gap-2.5 mt-1.5">
              <span className="font-mono text-2xl sm:text-3xl font-bold text-[#0F2749] tracking-wide">
                {ref}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (ref) navigator.clipboard?.writeText(ref);
                  notify('تم نسخ الرقم المرجعي');
                }}
                className="w-9 h-9 rounded-full bg-white border border-[#0F2749]/12 flex items-center justify-center text-[#0F2749] hover:bg-[#E0EBF1] cursor-pointer"
                aria-label="نسخ رقم الطلب"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11.5px] text-[#0F2749]/60 mt-2">
              احتفظ بهذا الرقم عند التواصل معنا للاستفسار عن طلبك.
            </p>
          </div>

          {order && (
            <div className="mt-5 space-y-2.5 text-sm border-t border-[#0F2749]/8 pt-5">
              <div className="flex justify-between">
                <span className="text-[#0F2749]/60">الاسم</span>
                <span className="font-semibold text-[#0F2749]">{order.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#0F2749]/60">التسليم</span>
                <span className="font-semibold text-[#0F2749]">
                  {order.cityName} — {order.deliveryOptionLabel}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#0F2749]/60">الإجمالي (حسب سعر الصرف المثبت)</span>
                <span className="font-bold text-[#0F2749] tabular-nums">
                  {formatMoney(
                    order.totalSAR * order.exchangeRateSnapshot,
                    getCurrency(state.currencies, order.currency)
                  )}
                </span>
              </div>
            </div>
          )}

          <div className="mt-7 flex flex-col sm:flex-row gap-3">
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className={`${btnPrimaryCls} flex-1 py-3`}
            >
              <MessageCircle className="w-4 h-4" />
              تواصل عبر واتساب
            </a>
            <Link to="/shop" className={`${btnGhostCls} flex-1 py-3`}>
              <Store className="w-4 h-4" />
              متابعة التسوق
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
