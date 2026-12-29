import type {
  CartItem,
  Coupon,
  DirectOffer,
  FreeShippingSettings,
  Product,
  ProductVariant,
} from '../types';
import { isDateInRange, todayISO } from './money';

export function getActiveDirectOffers(offers: DirectOffer[], refDate = todayISO()): DirectOffer[] {
  return offers.filter((o) => o.active && isDateInRange(refDate, o.startDate, o.endDate));
}

export function getBestDirectOfferForProduct(
  product: Product,
  variant: ProductVariant,
  offers: DirectOffer[],
  refDate = todayISO()
): { offer: DirectOffer | null; discountSAR: number; finalPriceSAR: number } {
  const active = getActiveDirectOffers(offers, refDate).filter(
    (o) => o.scope === 'all' || (o.scope === 'category' && o.categoryId === product.categoryId)
  );
  if (active.length === 0) {
    return { offer: null, discountSAR: 0, finalPriceSAR: variant.priceSAR };
  }

  let bestOffer: DirectOffer | null = null;
  let bestDiscount = 0;

  for (const offer of active) {
    const d =
      offer.discountType === 'percent'
        ? (variant.priceSAR * offer.value) / 100
        : offer.value;
    const clamped = Math.min(d, variant.priceSAR);
    if (clamped > bestDiscount) {
      bestDiscount = clamped;
      bestOffer = offer;
    }
  }

  bestDiscount = Math.round(bestDiscount * 100) / 100;
  return {
    offer: bestOffer,
    discountSAR: bestDiscount,
    finalPriceSAR: Math.max(0, Math.round((variant.priceSAR - bestDiscount) * 100) / 100),
  };
}

export function isFreeShippingActive(
  settings: FreeShippingSettings,
  subtotalAfterDiscountSAR: number,
  refDate = todayISO()
): { free: boolean; reason?: string } {
  if (
    settings.campaignEnabled &&
    isDateInRange(refDate, settings.campaignStart, settings.campaignEnd)
  ) {
    return {
      free: true,
      reason: settings.campaignLabel || 'حملة شحن مجاني مفعّلة',
    };
  }
  if (settings.minOrderEnabled && subtotalAfterDiscountSAR >= settings.minOrderSAR) {
    return {
      free: true,
      reason: `شحن مجاني للطلبات فوق ${settings.minOrderSAR} ر.س`,
    };
  }
  return { free: false };
}

export interface CartPricingResult {
  subtotalSAR: number;
  directDiscountSAR: number;
  couponDiscountSAR: number;
  afterDiscountSAR: number;
  couponError?: string;
  appliedCoupon?: Coupon;
}

export function calculateCartPricing(
  cart: CartItem[],
  products: Product[],
  offers: DirectOffer[],
  coupons: Coupon[],
  couponCodeInput: string | undefined,
  allowDiscountStacking: boolean,
  refDate = todayISO()
): CartPricingResult {
  let subtotalSAR = 0;
  let directDiscountSAR = 0;
  let eligibleForCouponSubtotalSAR = 0;

  for (const item of cart) {
    const product = products.find((p) => p.id === item.productId);
    const variant = product?.variants.find((v) => v.id === item.variantId);
    if (!product || !variant) continue;
    const lineSub = variant.priceSAR * item.qty;
    const { discountSAR } = getBestDirectOfferForProduct(product, variant, offers, refDate);
    const lineDisc = discountSAR * item.qty;
    subtotalSAR += lineSub;
    directDiscountSAR += lineDisc;
    if (allowDiscountStacking || discountSAR === 0) {
      eligibleForCouponSubtotalSAR += lineSub - lineDisc;
    }
  }

  subtotalSAR = Math.round(subtotalSAR * 100) / 100;
  directDiscountSAR = Math.round(directDiscountSAR * 100) / 100;

  let couponDiscountSAR = 0;
  let couponError: string | undefined;
  let appliedCoupon: Coupon | undefined;

  const cleanCode = (couponCodeInput ?? '').trim().toUpperCase();
  if (cleanCode) {
    const found = coupons.find((c) => c.code.toUpperCase() === cleanCode);
    if (!found || !found.active) {
      couponError = 'كود الخصم غير صحيح أو غير مفعّل';
    } else if (!isDateInRange(refDate, found.startDate, found.endDate)) {
      couponError = 'انتهت صلاحية كود الخصم أو لم يبدأ بعد';
    } else if (found.usageLimit > 0 && found.usedCount >= found.usageLimit) {
      couponError = 'تم استنفاد حد استخدام كود الخصم';
    } else if (subtotalSAR - directDiscountSAR < found.minOrderSAR) {
      couponError = `الحد الأدنى لتطبيق الكود هو ${found.minOrderSAR} ر.س`;
    } else if (!allowDiscountStacking && directDiscountSAR > 0 && eligibleForCouponSubtotalSAR === 0) {
      couponError = 'لا يمكن الجمع بين كود الخصم والخصومات المباشرة حسب إعدادات المتجر';
    } else {
      const base = allowDiscountStacking ? subtotalSAR - directDiscountSAR : eligibleForCouponSubtotalSAR;
      const raw = found.discountType === 'percent' ? (base * found.value) / 100 : found.value;
      couponDiscountSAR = Math.min(Math.round(raw * 100) / 100, base);
      appliedCoupon = found;
    }
  }

  const afterDiscountSAR = Math.max(
    0,
    Math.round((subtotalSAR - directDiscountSAR - couponDiscountSAR) * 100) / 100
  );

  return {
    subtotalSAR,
    directDiscountSAR,
    couponDiscountSAR,
    afterDiscountSAR,
    couponError,
    appliedCoupon,
  };
}
