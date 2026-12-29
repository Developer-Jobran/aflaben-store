import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import {
  calculateCartPricing,
  getBestDirectOfferForProduct,
  isFreeShippingActive,
} from '../../lib/discounts';
import { formatSARAs } from '../../lib/money';

export const CartDrawer: React.FC = () => {
  const { state, cartOpen, setCartOpen, updateCartQty, removeFromCart } = useAppStore();

  const pricing = calculateCartPricing(
    state.cart,
    state.products,
    state.directOffers,
    state.coupons,
    undefined,
    state.settings.allowDiscountStacking
  );
  const freeShip = isFreeShippingActive(state.settings.freeShipping, pricing.afterDiscountSAR);
  const remainingForFreeShip =
    state.settings.freeShipping.minOrderEnabled && !freeShip.free
      ? Math.max(0, state.settings.freeShipping.minOrderSAR - pricing.afterDiscountSAR)
      : 0;
  const freeProgress =
    state.settings.freeShipping.minOrderEnabled && state.settings.freeShipping.minOrderSAR > 0
      ? Math.min(100, (pricing.afterDiscountSAR / state.settings.freeShipping.minOrderSAR) * 100)
      : 0;

  return (
    <AnimatePresence>
      {cartOpen && (
        <div className="fixed inset-0 z-[60] flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="absolute inset-0 bg-[#0F2749]/35 backdrop-blur-[2px]"
          />
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 36 }}
            className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-[#0F2749]/8 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#0F2749] text-white flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <h2 className="text-base font-bold text-[#0F2749]">سلتك</h2>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="w-9 h-9 rounded-full bg-[#FAF8F2] flex items-center justify-center text-[#0F2749]/70 hover:text-[#0F2749] cursor-pointer transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Compact Free Shipping Progress */}
            {state.cart.length > 0 && (freeShip.free || state.settings.freeShipping.minOrderEnabled) && (
              <div className="px-5 py-3 bg-[#E0EBF1]/45 border-b border-[#0F2749]/6">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0F2749]">
                  <Truck className="w-4 h-4 shrink-0" />
                  {freeShip.free ? (
                    <span>شحن مجاني مفعّل لطلبك</span>
                  ) : (
                    <span>
                      متبقي{' '}
                      <strong className="tabular-nums">
                        {formatSARAs(remainingForFreeShip, state.currencies, state.selectedCurrency)}
                      </strong>{' '}
                      للشحن المجاني
                    </span>
                  )}
                </div>
                {state.settings.freeShipping.minOrderEnabled && !freeShip.free && (
                  <div className="h-1.5 bg-white rounded-full overflow-hidden mt-2">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${freeProgress}%` }}
                      transition={{ duration: 0.35 }}
                      className="h-full bg-[#0F2749] rounded-full"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
              {state.cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-3xl bg-[#FAF8F2] flex items-center justify-center text-[#0F2749]/45 mb-4">
                    <ShoppingBag className="w-7 h-7" />
                  </div>
                  <p className="font-bold text-[#0F2749]">السلة فارغة</p>
                  <button
                    type="button"
                    onClick={() => setCartOpen(false)}
                    className="mt-5 rounded-full bg-[#0F2749] text-white px-6 py-2.5 text-sm font-bold hover:bg-[#1C3B67] transition cursor-pointer"
                  >
                    تصفح المنتجات
                  </button>
                </div>
              ) : (
                state.cart.map((ci) => {
                  const prod = state.products.find((p) => p.id === ci.productId);
                  const variant = prod?.variants.find((v) => v.id === ci.variantId);
                  if (!prod || !variant) return null;
                  const best = getBestDirectOfferForProduct(prod, variant, state.directOffers);
                  return (
                    <motion.div
                      layout
                      key={`${ci.productId}-${ci.variantId}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -30 }}
                      className="flex gap-3 p-3 rounded-2xl bg-[#FAF8F2] border border-[#0F2749]/6"
                    >
                      <img
                        src={prod.images[0]}
                        alt={prod.name}
                        className="w-18 h-18 rounded-xl object-cover bg-white shrink-0"
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <Link
                              to={`/product/${prod.slug}`}
                              onClick={() => setCartOpen(false)}
                              className="text-sm font-bold text-[#0F2749] line-clamp-1"
                            >
                              {prod.name}
                            </Link>
                            <p className="text-[11px] text-[#0F2749]/55 mt-0.5">{variant.label}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(ci.productId, ci.variantId)}
                            className="text-[#0F2749]/35 hover:text-[#530600] p-1 cursor-pointer transition"
                            aria-label="حذف"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-2 bg-white border border-[#0F2749]/10 rounded-full px-1 py-0.5">
                            <button
                              type="button"
                              onClick={() => updateCartQty(ci.productId, ci.variantId, ci.qty + 1)}
                              className="w-6 h-6 rounded-full bg-[#0F2749] text-white flex items-center justify-center cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                            <span className="text-xs font-black min-w-[16px] text-center tabular-nums">
                              {ci.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(ci.productId, ci.variantId, ci.qty - 1)}
                              className="w-6 h-6 rounded-full bg-[#E0EBF1] text-[#0F2749] flex items-center justify-center cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="text-base font-black text-[#0F2749] tabular-nums">
                            {formatSARAs(
                              best.finalPriceSAR * ci.qty,
                              state.currencies,
                              state.selectedCurrency
                            )}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>

            {/* Clean Footer (No extra boilerplate!) */}
            {state.cart.length > 0 && (
              <div className="p-5 border-t border-[#0F2749]/8 bg-white space-y-3">
                {pricing.directDiscountSAR > 0 && (
                  <div className="flex justify-between text-xs text-[#530600] font-bold">
                    <span>الخصم</span>
                    <span className="tabular-nums">
                      - {formatSARAs(pricing.directDiscountSAR, state.currencies, state.selectedCurrency)}
                    </span>
                  </div>
                )}
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-semibold text-[#0F2749]/65">المجموع</span>
                  <span className="text-2xl font-black text-[#0F2749] tabular-nums">
                    {formatSARAs(pricing.afterDiscountSAR, state.currencies, state.selectedCurrency)}
                  </span>
                </div>
                <Link
                  to="/checkout"
                  onClick={() => setCartOpen(false)}
                  className="w-full h-12 flex items-center justify-center gap-2 rounded-full bg-[#0F2749] text-white text-sm font-bold hover:bg-[#1C3B67] active:scale-[0.98] transition shadow-[0_8px_20px_rgba(15,39,73,0.2)]"
                >
                  <span>إتمام الطلب</span>
                  <ArrowLeft className="w-4 h-4" />
                </Link>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
