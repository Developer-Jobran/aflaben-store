import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Coffee, Minus, Package, Plus, Sparkles } from 'lucide-react';
import type { Product } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { getBestDirectOfferForProduct } from '../../lib/discounts';
import { convertFromSAR, getCurrency } from '../../lib/money';
import { getVariantAvailableUnits } from '../../lib/bom';

export const ProductCard: React.FC<{ product: Product; index?: number }> = ({
  product,
  index = 0,
}) => {
  const { state, addToCart, updateCartQty } = useAppStore();
  const activeVariants = product.variants.filter((v) => v.active);
  const defaultVariant = activeVariants[0] ?? product.variants[0];
  if (!defaultVariant) return null;

  const { discountSAR, finalPriceSAR } = getBestDirectOfferForProduct(
    product,
    defaultVariant,
    state.directOffers
  );
  const baseComparePrice =
    discountSAR > 0
      ? defaultVariant.priceSAR
      : defaultVariant.compareAtPriceSAR && defaultVariant.compareAtPriceSAR > defaultVariant.priceSAR
        ? defaultVariant.compareAtPriceSAR
        : undefined;
  const discountPercent = baseComparePrice
    ? Math.round(((baseComparePrice - finalPriceSAR) / baseComparePrice) * 100)
    : 0;

  const currency = getCurrency(state.currencies, state.selectedCurrency);
  const displayPrice = convertFromSAR(finalPriceSAR, currency).toLocaleString('en-US', {
    minimumFractionDigits: currency.decimals,
    maximumFractionDigits: currency.decimals,
  });
  const displayCompare = baseComparePrice
    ? convertFromSAR(baseComparePrice, currency).toLocaleString('en-US', {
        minimumFractionDigits: currency.decimals,
        maximumFractionDigits: currency.decimals,
      })
    : undefined;

  const availableUnits = getVariantAvailableUnits(
    defaultVariant,
    state.inventoryItems,
    state.units
  );
  const cartEntry = state.cart.find(
    (c) => c.productId === product.id && c.variantId === defaultVariant.id
  );
  const qtyInCart = cartEntry?.qty ?? 0;

  const MetaIcon = product.isBundle
    ? Package
    : product.categoryId === 'cat-coffee'
      ? Coffee
      : Sparkles;
  const metaLabel = product.isBundle
    ? 'بكج متكامل'
    : product.categoryId === 'cat-coffee'
      ? `حبوب كاملة • ${defaultVariant.label}`
      : activeVariants.length > 1
        ? `${activeVariants.length} خيارات • ${defaultVariant.label}`
        : defaultVariant.label;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ y: -4 }}
      transition={{
        duration: 0.3,
        delay: Math.min(index * 0.045, 0.28),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group bg-white rounded-[26px] border border-[#0F2749]/6 p-2.5 sm:p-3 shadow-[0_6px_22px_rgba(15,39,73,0.038)] hover:shadow-[0_14px_34px_rgba(15,39,73,0.09)] transition-shadow flex flex-col"
    >
      {/* Clean studio image frame */}
      <div className="relative aspect-square rounded-[20px] overflow-hidden bg-[#FAF8F2]">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-[1.06] transition duration-500 ease-out"
          />
        </Link>

        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1 items-end pointer-events-none">
          {discountPercent > 0 && (
            <motion.span
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="inline-flex items-center rounded-full bg-[#530600] text-white px-2.5 py-0.5 text-[11px] font-bold shadow-sm tabular-nums"
            >
              خصم {discountPercent}%
            </motion.span>
          )}
          {product.isBundle && (
            <span className="inline-flex items-center rounded-full bg-[#0F2749] text-white px-2.5 py-0.5 text-[10.5px] font-bold">
              بكج
            </span>
          )}
        </div>

        {availableUnits <= 0 && (
          <div className="absolute inset-0 bg-[#FAF8F2]/75 backdrop-blur-[1px] flex items-center justify-center pointer-events-none">
            <span className="rounded-full bg-[#530600] text-white text-xs font-bold px-3 py-1">
              نفد المخزون
            </span>
          </div>
        )}
      </div>

      {/* Metadata + Prominent Bold Sale Price */}
      <div className="pt-3 px-1 pb-0.5 flex-1 flex flex-col justify-between gap-3">
        <div>
          <Link
            to={`/product/${product.slug}`}
            className="text-sm sm:text-[15px] font-bold text-[#0F2749] hover:text-[#1C3B67] transition line-clamp-1"
          >
            {product.name}
          </Link>
          <div className="flex items-center gap-1 text-[11px] text-[#0F2749]/52 mt-0.5">
            <MetaIcon className="w-3 h-3 shrink-0" strokeWidth={1.8} />
            <span className="truncate">{metaLabel}</span>
          </div>
        </div>

        <div className="flex items-end justify-between gap-2 pt-1">
          {/* Larger, unmistakable Sale Price */}
          <div className="flex flex-col leading-none">
            {displayCompare && (
              <span className="text-[11px] sm:text-xs text-[#0F2749]/40 line-through tabular-nums mb-1">
                {displayCompare} {currency.symbol}
              </span>
            )}
            <div
              className={`inline-flex items-baseline gap-1 tabular-nums ${
                displayCompare ? 'text-[#530600]' : 'text-[#0F2749]'
              }`}
            >
              <span className="text-xl sm:text-[23px] font-black tracking-tight">
                {displayPrice}
              </span>
              <span className="text-[11px] sm:text-xs font-bold opacity-75">
                {currency.symbol}
              </span>
            </div>
          </div>

          {/* Animated Quick Add / Stepper */}
          {availableUnits > 0 && (
            <div className="shrink-0">
              <AnimatePresence mode="wait" initial={false}>
                {qtyInCart === 0 ? (
                  <motion.button
                    key="add"
                    type="button"
                    initial={{ scale: 0.7, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.7, opacity: 0 }}
                    whileTap={{ scale: 0.85 }}
                    transition={{ type: 'spring', stiffness: 480, damping: 24 }}
                    onClick={() => addToCart(product.id, defaultVariant.id, 1)}
                    className="w-10 h-10 rounded-full bg-[#0F2749] text-white hover:bg-[#1C3B67] shadow-[0_6px_14px_rgba(15,39,73,0.2)] flex items-center justify-center transition-colors cursor-pointer"
                    aria-label={`إضافة ${product.name} إلى السلة`}
                  >
                    <Plus className="w-[18px] h-[18px]" strokeWidth={2.4} />
                  </motion.button>
                ) : (
                  <motion.div
                    key="stepper"
                    initial={{ scale: 0.75, opacity: 0, width: 40 }}
                    animate={{ scale: 1, opacity: 1, width: 'auto' }}
                    exit={{ scale: 0.75, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 440, damping: 26 }}
                    className="h-10 rounded-full bg-[#0F2749] text-white px-1 flex items-center gap-1.5 shadow-[0_6px_16px_rgba(15,39,73,0.24)]"
                  >
                    <motion.button
                      whileTap={{ scale: 0.8 }}
                      type="button"
                      onClick={() => updateCartQty(product.id, defaultVariant.id, qtyInCart + 1)}
                      className="w-7 h-7 rounded-full hover:bg-white/18 flex items-center justify-center cursor-pointer"
                      aria-label="زيادة الكمية"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </motion.button>
                    <motion.span
                      key={qtyInCart}
                      initial={{ scale: 1.4, opacity: 0.5 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="text-xs font-black min-w-[16px] text-center tabular-nums"
                    >
                      {qtyInCart}
                    </motion.span>
                    <motion.button
                      whileTap={{ scale: 0.8 }}
                      type="button"
                      onClick={() => updateCartQty(product.id, defaultVariant.id, qtyInCart - 1)}
                      className="w-7 h-7 rounded-full hover:bg-white/18 flex items-center justify-center cursor-pointer"
                      aria-label="تقليل الكمية"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
};
