import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Percent, Tag, Truck } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { getActiveDirectOffers, getBestDirectOfferForProduct } from '../../lib/discounts';
import { formatSARAs, isDateInRange, todayISO } from '../../lib/money';
import { ProductCard } from '../../components/store/ProductCard';
import { EmptyState } from '../../components/ui/Primitives';

export const OffersPage: React.FC = () => {
  const { state } = useAppStore();
  const today = todayISO();
  const activeOffers = getActiveDirectOffers(state.directOffers, today);
  const activeCoupons = state.coupons.filter(
    (c) => c.active && isDateInRange(today, c.startDate, c.endDate)
  );
  const fs = state.settings.freeShipping;
  const campaignActive = fs.campaignEnabled && isDateInRange(today, fs.campaignStart, fs.campaignEnd);

  const discountedProducts = state.products.filter(
    (p) =>
      p.active &&
      p.variants.some((v) => {
        const { discountSAR } = getBestDirectOfferForProduct(p, v, activeOffers, today);
        return discountSAR > 0 || (v.compareAtPriceSAR && v.compareAtPriceSAR > v.priceSAR);
      })
  );

  const bundles = state.products.filter((p) => p.active && p.isBundle);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-12">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#530600]/10 text-[#530600] px-3 py-1 text-xs font-bold mb-3">
          <Percent className="w-3.5 h-3.5" />
          قسم العروض
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F2749]">عروض وتخفيضات أفلابن</h1>
        <p className="text-sm text-[#0F2749]/65 mt-1">
          التخفيضات المباشرة المفعّلة، البكجات المخفضة، ومزايا الشحن المجاني
        </p>
      </div>

      {/* Free Shipping + Direct Offer Banners */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(campaignActive || fs.minOrderEnabled) && (
          <div className="rounded-[28px] bg-[#0F2749] text-white p-6 sm:p-7 flex flex-col justify-between gap-4">
            <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center">
              <Truck className="w-5 h-5 text-[#E0EBF1]" />
            </div>
            <div>
              <h2 className="text-xl font-bold">شحن مجاني مفعّل</h2>
              <p className="text-sm text-[#E0EBF1]/85 mt-1.5 leading-relaxed">
                {campaignActive
                  ? `${fs.campaignLabel} — سارية من ${fs.campaignStart} حتى ${fs.campaignEnd}`
                  : `تلقائياً عند بلوغ الطلب ${formatSARAs(fs.minOrderSAR, state.currencies, state.selectedCurrency)} فأكثر.`}
              </p>
            </div>
          </div>
        )}

        {activeOffers.map((off) => (
          <div
            key={off.id}
            className="rounded-[28px] bg-[#F2EEE2] border border-[#0F2749]/10 p-6 sm:p-7 flex flex-col justify-between gap-4"
          >
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-[#530600] text-white px-3 py-1 text-xs font-bold tabular-nums">
                {off.discountType === 'percent'
                  ? `خصم ${off.value}%`
                  : `خصم ${formatSARAs(off.value, state.currencies, state.selectedCurrency)}`}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-[#0F2749]/60 tabular-nums">
                <Calendar className="w-3.5 h-3.5" />
                حتى {off.endDate}
              </span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#0F2749]">{off.title}</h2>
              <p className="text-sm text-[#0F2749]/70 mt-1">{off.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Active Coupons */}
      {activeCoupons.length > 0 && (
        <section>
          <h2 className="text-lg font-bold text-[#0F2749] mb-4 flex items-center gap-2">
            <Tag className="w-4 h-4" />
            أكواد الخصم المتاحة
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeCoupons.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl bg-white border border-dashed border-[#0F2749]/25 p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-mono text-base font-bold text-[#0F2749] tracking-wider">
                    {c.code}
                  </div>
                  <p className="text-xs text-[#0F2749]/65 mt-1">{c.description}</p>
                </div>
                <span className="shrink-0 rounded-full bg-[#E0EBF1] text-[#0F2749] px-3 py-1 text-xs font-bold tabular-nums">
                  {c.discountType === 'percent' ? `${c.value}%` : `${c.value} ر.س`}
                </span>
              </div>
            ))}
          </div>
          {!state.settings.allowDiscountStacking && (
            <p className="text-xs text-[#0F2749]/55 mt-3">
              ملاحظة: لا يُسمح بالجمع بين أكواد الخصم والخصومات المباشرة على نفس المنتج.
            </p>
          )}
        </section>
      )}

      {/* Discounted Products */}
      <section>
        <h2 className="text-xl font-bold text-[#0F2749] mb-5">المنتجات المخفضة الآن</h2>
        {discountedProducts.length === 0 ? (
          <EmptyState
            icon={<Percent className="w-6 h-6" />}
            title="لا توجد تخفيضات مباشرة حالياً"
            action={
              <Link to="/shop" className="rounded-full bg-[#0F2749] text-white px-5 py-2 text-sm font-semibold">
                تصفح المتجر
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {discountedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* Discounted Bundles */}
      {bundles.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-[#0F2749] mb-5">البكجات المخفضة</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
            {bundles.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
