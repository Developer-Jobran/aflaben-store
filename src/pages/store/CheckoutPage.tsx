import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Copy,
  ImagePlus,
  ShoppingBag,
  Tag,
  Upload,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import {
  calculateCartPricing,
  getBestDirectOfferForProduct,
  isFreeShippingActive,
} from '../../lib/discounts';
import { formatSARAs } from '../../lib/money';
import { PAYMENT_KIND_LABELS } from '../../lib/constants';
import {
  btnPrimaryCls,
  EmptyState,
  inputCls,
  labelCls,
} from '../../components/ui/Primitives';

export const CheckoutPage: React.FC = () => {
  const { state, placeGuestOrder, notify } = useAppStore();
  const navigate = useNavigate();

  const activeCities = state.shippingCities.filter((c) => c.active);
  const regions = useMemo(
    () => Array.from(new Set(activeCities.map((c) => c.regionName))),
    [activeCities]
  );
  const activeAccounts = state.paymentAccounts.filter((a) => a.active);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [selectedRegion, setSelectedRegion] = useState(regions[0] ?? '');
  const citiesInRegion = activeCities.filter((c) => c.regionName === selectedRegion);
  const [cityId, setCityId] = useState(citiesInRegion[0]?.id ?? '');
  const selectedCity = activeCities.find((c) => c.id === cityId) ?? citiesInRegion[0];
  const [deliveryOptionId, setDeliveryOptionId] = useState(
    selectedCity?.options.find((o) => o.active)?.id ?? ''
  );
  const [address, setAddress] = useState('');

  const [couponInput, setCouponInput] = useState('');
  const [appliedCode, setAppliedCode] = useState('');

  const [paymentAccountId, setPaymentAccountId] = useState(activeAccounts[0]?.id ?? '');
  const [transferRef, setTransferRef] = useState('');
  const [senderName, setSenderName] = useState('');
  const [receiptImageUrl, setReceiptImageUrl] = useState('');
  const [error, setError] = useState('');

  const pricing = calculateCartPricing(
    state.cart,
    state.products,
    state.directOffers,
    state.coupons,
    appliedCode,
    state.settings.allowDiscountStacking
  );
  const freeShip = isFreeShippingActive(state.settings.freeShipping, pricing.afterDiscountSAR);
  const selectedOption = selectedCity?.options.find((o) => o.id === deliveryOptionId);
  const shippingFeeSAR = freeShip.free ? 0 : selectedOption?.priceSAR ?? 0;
  const totalSAR = Math.round((pricing.afterDiscountSAR + shippingFeeSAR) * 100) / 100;
  const selectedAccount = activeAccounts.find((a) => a.id === paymentAccountId);

  if (state.cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          icon={<ShoppingBag className="w-7 h-7" />}
          title="السلة فارغة"
          action={<Link to="/" className={btnPrimaryCls}>العودة للتسوق</Link>}
        />
      </div>
    );
  }

  const handleRegionChange = (reg: string) => {
    setSelectedRegion(reg);
    const firstCity = activeCities.find((c) => c.regionName === reg);
    setCityId(firstCity?.id ?? '');
    setDeliveryOptionId(firstCity?.options.find((o) => o.active)?.id ?? '');
  };

  const handleCityChange = (id: string) => {
    setCityId(id);
    const city = activeCities.find((c) => c.id === id);
    setDeliveryOptionId(city?.options.find((o) => o.active)?.id ?? '');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setReceiptImageUrl(reader.result);
        setError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      setError('يرجى إدخال الاسم ورقم الجوال');
      return;
    }
    if (!selectedCity || !selectedOption) {
      setError('يرجى اختيار المدينة وطريقة التسليم');
      return;
    }
    if (!receiptImageUrl) {
      setError('يرجى إرفاق صورة إيصال التحويل');
      return;
    }
    const res = placeGuestOrder({
      customerName,
      customerPhone,
      cityId: selectedCity.id,
      deliveryOptionId: selectedOption.id,
      address,
      requestedPaymentAccountId: paymentAccountId,
      transferRef,
      senderName,
      receiptImageUrl,
      couponCode: appliedCode,
    });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate(`/order-confirmed/${res.order.ref}`, { replace: true });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
      <h1 className="text-2xl font-bold text-[#0F2749] mb-6">إتمام الطلب</h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          {/* Step 1: Recipient */}
          <section className="bg-white rounded-[26px] border border-[#0F2749]/8 p-5 space-y-4 shadow-[0_4px_18px_rgba(15,39,73,0.03)]">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-[#0F2749] text-white text-xs font-bold flex items-center justify-center">1</span>
              <h2 className="text-sm sm:text-base font-bold text-[#0F2749]">بيانات المستلم</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className={labelCls}>الاسم الكامل *</label>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="الاسم الثلاثي"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>رقم الجوال *</label>
                <input
                  required
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="77XXXXXXX"
                  className={`${inputCls} tabular-nums`}
                />
              </div>
            </div>
          </section>

          {/* Step 2: Delivery */}
          <section className="bg-white rounded-[26px] border border-[#0F2749]/8 p-5 space-y-4 shadow-[0_4px_18px_rgba(15,39,73,0.03)]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-[#0F2749] text-white text-xs font-bold flex items-center justify-center">2</span>
                <h2 className="text-sm sm:text-base font-bold text-[#0F2749]">الشحن والتسليم</h2>
              </div>
              {freeShip.free && (
                <span className="text-[11px] font-bold bg-[#E8F1EC] text-[#1F5137] px-2.5 py-0.5 rounded-full">
                  شحن مجاني
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={selectedRegion}
                onChange={(e) => handleRegionChange(e.target.value)}
                className={inputCls}
              >
                {regions.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
              <select
                value={selectedCity?.id ?? ''}
                onChange={(e) => handleCityChange(e.target.value)}
                className={inputCls}
              >
                {citiesInRegion.map((c) => (
                  <option key={c.id} value={c.id}>{c.cityName}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {selectedCity?.options
                .filter((o) => o.active)
                .map((opt) => {
                  const picked = opt.id === deliveryOptionId;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDeliveryOptionId(opt.id)}
                      className={`text-right rounded-2xl border px-4 py-3 transition cursor-pointer ${
                        picked
                          ? 'bg-[#0F2749] text-white border-[#0F2749]'
                          : 'bg-[#FAF8F2] text-[#0F2749] border-[#0F2749]/10 hover:bg-[#E0EBF1]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs sm:text-sm font-bold">{opt.label}</span>
                        <span className={`text-xs font-black tabular-nums shrink-0 ${picked ? 'text-[#E0EBF1]' : 'text-[#0F2749]'}`}>
                          {freeShip.free
                            ? 'مجاني'
                            : formatSARAs(opt.priceSAR, state.currencies, state.selectedCurrency)}
                        </span>
                      </div>
                      <p className={`text-[10.5px] mt-0.5 ${picked ? 'text-[#E0EBF1]/80' : 'text-[#0F2749]/55'}`}>
                        {opt.etaText}
                      </p>
                    </button>
                  );
                })}
            </div>

            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="العنوان أو أقرب معلم (اختياري للاستلام من المكتب)"
              className={inputCls}
            />
          </section>

          {/* Step 3: Transfer & Receipt */}
          <section className="bg-white rounded-[26px] border border-[#0F2749]/8 p-5 space-y-4 shadow-[0_4px_18px_rgba(15,39,73,0.03)]">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-[#0F2749] text-white text-xs font-bold flex items-center justify-center">3</span>
              <h2 className="text-sm sm:text-base font-bold text-[#0F2749]">التحويل وإرفاق الإيصال</h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {activeAccounts.map((acc) => {
                const picked = acc.id === paymentAccountId;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => setPaymentAccountId(acc.id)}
                    className={`rounded-full px-3.5 py-2 text-xs font-bold border transition cursor-pointer ${
                      picked
                        ? 'bg-[#0F2749] text-white border-[#0F2749]'
                        : 'bg-[#FAF8F2] text-[#0F2749] border-[#0F2749]/10 hover:bg-[#E0EBF1]/50'
                    }`}
                  >
                    {acc.name}
                  </button>
                );
              })}
            </div>

            {selectedAccount && (
              <div className="rounded-2xl bg-[#FAF8F2] border border-[#0F2749]/8 p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[11px] text-[#0F2749]/55">
                    {PAYMENT_KIND_LABELS[selectedAccount.kind]} • {selectedAccount.accountHolder}
                  </div>
                  <div className="font-mono text-sm font-bold text-[#0F2749] mt-0.5 truncate">
                    {selectedAccount.accountNumber}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(selectedAccount.accountNumber);
                    notify('تم نسخ رقم الحساب');
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-white border border-[#0F2749]/12 px-3 py-1.5 text-xs font-bold text-[#0F2749] shrink-0 cursor-pointer hover:bg-[#E0EBF1]"
                >
                  <Copy className="w-3.5 h-3.5" />
                  نسخ
                </button>
              </div>
            )}

            {/* Clean Receipt Upload */}
            <label className="relative rounded-2xl border-2 border-dashed border-[#0F2749]/18 bg-[#FAF8F2] hover:bg-[#E0EBF1]/25 transition p-4 flex items-center gap-3.5 cursor-pointer">
              {receiptImageUrl ? (
                <>
                  <img
                    src={receiptImageUrl}
                    alt="الإيصال"
                    className="w-16 h-16 rounded-xl object-cover border border-[#0F2749]/10 bg-white shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-emerald-800 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      تم إرفاق صورة الإيصال
                    </div>
                    <div className="text-[11px] text-[#0F2749]/55 mt-0.5">اضغط لتغيير الصورة</div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setReceiptImageUrl('');
                    }}
                    className="w-8 h-8 rounded-full bg-white border border-[#0F2749]/10 flex items-center justify-center text-[#530600] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <>
                  <div className="w-12 h-12 rounded-2xl bg-white text-[#0F2749] flex items-center justify-center shadow-sm shrink-0">
                    <ImagePlus className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-bold text-[#0F2749]">ارفع صورة إيصال التحويل *</div>
                    <div className="text-[11px] text-[#0F2749]/55">PNG أو JPG</div>
                  </div>
                  <Upload className="w-4 h-4 text-[#0F2749]/50 shrink-0" />
                </>
              )}
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                value={transferRef}
                onChange={(e) => setTransferRef(e.target.value)}
                placeholder="رقم الحوالة (اختياري)"
                className={inputCls}
              />
              <input
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="اسم المحوّل (اختياري)"
                className={inputCls}
              />
            </div>
          </section>
        </div>

        {/* Minimal Summary */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-white rounded-[26px] border border-[#0F2749]/8 p-5 space-y-4 shadow-[0_4px_18px_rgba(15,39,73,0.03)]">
          <h2 className="text-base font-bold text-[#0F2749]">الملخص</h2>

          <div className="space-y-3 max-h-56 overflow-y-auto pl-1">
            {state.cart.map((ci) => {
              const p = state.products.find((x) => x.id === ci.productId);
              const v = p?.variants.find((x) => x.id === ci.variantId);
              if (!p || !v) return null;
              const { finalPriceSAR } = getBestDirectOfferForProduct(p, v, state.directOffers);
              return (
                <div key={`${ci.productId}-${ci.variantId}`} className="flex items-center gap-3">
                  <img src={p.images[0]} alt="" className="w-12 h-12 rounded-xl bg-[#FAF8F2] object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-[#0F2749] line-clamp-1">{p.name}</div>
                    <div className="text-[11px] text-[#0F2749]/55">
                      {v.label} × {ci.qty}
                    </div>
                  </div>
                  <div className="text-sm font-black text-[#0F2749] tabular-nums">
                    {formatSARAs(finalPriceSAR * ci.qty, state.currencies, state.selectedCurrency)}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex gap-2 pt-3 border-t border-[#0F2749]/8">
            <div className="relative flex-1">
              <Tag className="w-3.5 h-3.5 text-[#0F2749]/40 absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="كود الخصم"
                className={`${inputCls} pr-9 font-mono uppercase`}
              />
            </div>
            <button
              type="button"
              onClick={() => setAppliedCode(couponInput.trim())}
              className="rounded-xl bg-[#E0EBF1] text-[#0F2749] px-4 text-xs font-bold hover:bg-[#d2e2eb] cursor-pointer shrink-0"
            >
              تطبيق
            </button>
          </div>
          {pricing.couponError && (
            <p className="text-xs text-[#530600] font-medium -mt-2">{pricing.couponError}</p>
          )}
          {pricing.appliedCoupon && (
            <p className="text-xs text-emerald-700 font-semibold inline-flex items-center gap-1 -mt-2">
              <CheckCircle2 className="w-3.5 h-3.5" />
              تم تطبيق {pricing.appliedCoupon.code}
            </p>
          )}

          <div className="pt-3 border-t border-[#0F2749]/8 space-y-2 text-sm">
            {pricing.directDiscountSAR > 0 && (
              <div className="flex justify-between text-[#530600] font-semibold">
                <span>خصم مباشر</span>
                <span className="tabular-nums">
                  - {formatSARAs(pricing.directDiscountSAR, state.currencies, state.selectedCurrency)}
                </span>
              </div>
            )}
            {pricing.couponDiscountSAR > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>خصم الكود</span>
                <span className="tabular-nums">
                  - {formatSARAs(pricing.couponDiscountSAR, state.currencies, state.selectedCurrency)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-[#0F2749]/65">
              <span>الشحن</span>
              <span className="tabular-nums font-bold text-[#0F2749]">
                {freeShip.free
                  ? 'مجاني'
                  : formatSARAs(shippingFeeSAR, state.currencies, state.selectedCurrency)}
              </span>
            </div>
            <div className="flex justify-between items-baseline pt-3 border-t border-[#0F2749]/10">
              <span className="text-sm font-bold text-[#0F2749]">الإجمالي</span>
              <span className="text-2xl font-black text-[#0F2749] tabular-nums">
                {formatSARAs(totalSAR, state.currencies, state.selectedCurrency)}
              </span>
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-[#F7EAE9] text-[#530600] text-xs font-semibold px-3.5 py-2.5">
              {error}
            </div>
          )}

          <button type="submit" className={`${btnPrimaryCls} w-full h-12 text-sm shadow-[0_8px_20px_rgba(15,39,73,0.2)]`}>
            تأكيد وإرسال الطلب
          </button>
        </aside>
      </form>
    </div>
  );
};
