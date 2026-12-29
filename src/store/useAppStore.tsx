import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type {
  AdminUser,
  AnnouncementBar,
  AppState,
  Banner,
  Category,
  CmsPage,
  CostingMethod,
  Coupon,
  CurrencyCode,
  CurrencyConfig,
  DirectOffer,
  Expense,
  FontPresetId,
  FreeShippingSettings,
  HomeSection,
  InventoryItem,
  Order,
  OrderStatus,
  PaymentAccount,
  PermissionKey,
  Product,
  PurchaseInvoice,
  Recipe,
  RecipeCategory,
  ShippingCity,
  StockMovement,
  Supplier,
  Unit,
} from '../types';
import { createSeedState } from '../data/seed';
import { applyFontPreset } from '../lib/fonts';
import { convertToSAR, todayISO } from '../lib/money';
import { toBaseQuantity } from '../lib/units';
import { calculateCartPricing, getBestDirectOfferForProduct, isFreeShippingActive } from '../lib/discounts';
import { getItemUnitCostSAR } from '../lib/bom';

const STORAGE_KEY = 'aflaben_phase2_state_v2';

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export interface PlaceOrderInput {
  customerName: string;
  customerPhone: string;
  cityId: string;
  deliveryOptionId: string;
  address: string;
  notes?: string;
  requestedPaymentAccountId: string;
  transferRef?: string;
  senderName?: string;
  receiptImageUrl: string;
  couponCode?: string;
}

export interface ToastItem {
  id: string;
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface AppContextValue {
  state: AppState;
  activeUser: AdminUser;
  hasPermission: (key: PermissionKey) => boolean;
  toasts: ToastItem[];
  notify: (message: string, tone?: ToastItem['tone']) => void;
  dismissToast: (id: string) => void;
  // Cart Drawer UI state
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  cartPulse: number;
  // Currency & font
  setSelectedCurrency: (code: CurrencyCode) => void;
  setFontPreset: (preset: FontPresetId) => void;
  // Cart
  addToCart: (productId: string, variantId: string, qty?: number) => void;
  updateCartQty: (productId: string, variantId: string, qty: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  clearCart: () => void;
  cartCount: number;
  // Guest Order
  placeGuestOrder: (input: PlaceOrderInput) => { ok: true; order: Order } | { ok: false; error: string };
  // Admin Orders & Payments
  verifyTransferAndStartPreparing: (orderId: string, actualPaymentAccountId: string) => { ok: boolean; message: string };
  rejectOrderPayment: (orderId: string, reason: string) => void;
  advanceOrderStatus: (orderId: string, nextStatus: OrderStatus) => { ok: boolean; message: string };
  cancelOrder: (orderId: string, reason: string, restock: boolean) => void;
  issueRefund: (input: {
    orderId: string;
    paymentAccountId: string;
    amountInCurrency: number;
    currency: CurrencyCode;
    reason: string;
  }) => { ok: boolean; message: string };
  // Inventory & Units & Purchases
  saveUnit: (unit: Omit<Unit, 'id'> & { id?: string }) => void;
  toggleUnitActive: (unitId: string) => { ok: boolean; message: string };
  saveInventoryItem: (item: Omit<InventoryItem, 'id'> & { id?: string }) => void;
  toggleInventoryActive: (itemId: string) => void;
  recordStockAdjustment: (input: {
    inventoryItemId: string;
    direction: 'in' | 'out';
    qty: number;
    unitId: string;
    reason: string;
  }) => { ok: boolean; message: string };
  createPurchaseInvoice: (input: {
    supplierId: string;
    currency: CurrencyCode;
    lines: Array<{ inventoryItemId: string; qty: number; unitId: string; unitCostInCurrency: number }>;
    paidInCurrency: number;
    paymentAccountId?: string;
    notes?: string;
  }) => { ok: boolean; message: string };
  // Products, Categories, Offers, Coupons
  saveCategory: (cat: Omit<Category, 'id'> & { id?: string }) => void;
  archiveCategory: (catId: string) => void;
  saveProduct: (prod: Omit<Product, 'id' | 'createdAt'> & { id?: string }) => void;
  archiveProduct: (prodId: string) => void;
  saveDirectOffer: (offer: Omit<DirectOffer, 'id'> & { id?: string }) => void;
  deleteDirectOffer: (offerId: string) => void;
  saveCoupon: (coupon: Omit<Coupon, 'id' | 'usedCount'> & { id?: string }) => void;
  toggleCouponActive: (couponId: string) => void;
  // Suppliers & Expenses
  saveSupplier: (sup: Omit<Supplier, 'id'> & { id?: string }) => void;
  recordSupplierPayment: (input: {
    supplierId: string;
    paymentAccountId: string;
    amountInCurrency: number;
    currency: CurrencyCode;
    note?: string;
  }) => void;
  addExpenseCategory: (name: string) => void;
  recordExpense: (exp: Omit<Expense, 'id' | 'exchangeRateSnapshot' | 'amountSAR' | 'createdBy' | 'createdAt'>) => void;
  // Content, Banners, CMS Pages, Recipes
  updateAnnouncement: (ann: AnnouncementBar) => void;
  updateHomeSections: (sections: HomeSection[]) => void;
  saveBanner: (banner: Omit<Banner, 'id'> & { id?: string }) => void;
  deleteBanner: (bannerId: string) => void;
  saveCmsPage: (page: Omit<CmsPage, 'id' | 'updatedAt'> & { id?: string }) => void;
  deleteCmsPage: (pageId: string) => void;
  saveRecipeCategory: (cat: Omit<RecipeCategory, 'id'> & { id?: string }) => void;
  saveRecipe: (rec: Omit<Recipe, 'id' | 'createdAt'> & { id?: string }) => void;
  submitGuestRecipe: (input: {
    title: string;
    categoryId: string;
    authorName: string;
    prepTime: string;
    image?: string;
    ingredients: string[];
    tools: string[];
    steps: string[];
    notes?: string;
    linkedProductIds: string[];
  }) => void;
  moderateGuestRecipe: (recipeId: string, decision: 'published' | 'rejected') => void;
  // Settings, Shipping, Payments, Users
  updateSettings: (patch: Partial<AppState['settings']>) => void;
  updateFreeShipping: (fs: FreeShippingSettings) => void;
  updateCurrencies: (currencies: CurrencyConfig[]) => void;
  savePaymentAccount: (acc: Omit<PaymentAccount, 'id'> & { id?: string }) => void;
  togglePaymentAccountActive: (id: string) => void;
  saveShippingCity: (city: Omit<ShippingCity, 'id'> & { id?: string }) => void;
  toggleShippingCityActive: (id: string) => void;
  saveUser: (user: Omit<AdminUser, 'id'> & { id?: string }) => void;
  setActiveUser: (userId: string) => void;
  setCostingMethod: (method: CostingMethod) => void;
  // Payment Account Ledger Helper
  getPaymentAccountBalanceSAR: (accountId: string) => number;
  getSupplierBalanceSAR: (supplierId: string) => number;
  // Reset demo
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed && Array.isArray(parsed.products) && parsed.settings) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return createSeedState();
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartPulse, setCartPulse] = useState(0);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    applyFontPreset(state.settings.fontPreset);
  }, [state.settings.fontPreset]);

  const notify = (message: string, tone: ToastItem['tone'] = 'success') => {
    const id = uid('tst');
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const activeUser = useMemo(() => {
    return state.users.find((u) => u.id === state.activeUserId) ?? state.users[0];
  }, [state.users, state.activeUserId]);

  const hasPermission = (key: PermissionKey): boolean => {
    return Boolean(activeUser?.permissions.includes(key));
  };

  const addAudit = (prev: AppState, action: string, entity: string, detail: string) => [
    {
      id: uid('aud'),
      action,
      entity,
      detail,
      by: prev.users.find((u) => u.id === prev.activeUserId)?.name ?? 'النظام',
      at: new Date().toISOString(),
    },
    ...prev.auditLog,
  ];

  const getRate = (prev: AppState, code: CurrencyCode) =>
    prev.currencies.find((c) => c.code === code)?.ratePerSAR ?? 1;

  const cartCount = useMemo(
    () => state.cart.reduce((sum, item) => sum + item.qty, 0),
    [state.cart]
  );

  const setSelectedCurrency = (code: CurrencyCode) => {
    setState((prev) => ({ ...prev, selectedCurrency: code }));
  };

  const setFontPreset = (fontPreset: FontPresetId) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, fontPreset } }));
  };

  const addToCart = (productId: string, variantId: string, qty = 1) => {
    setState((prev) => {
      const existing = prev.cart.find((c) => c.productId === productId && c.variantId === variantId);
      const nextCart = existing
        ? prev.cart.map((c) =>
            c.productId === productId && c.variantId === variantId
              ? { ...c, qty: c.qty + qty }
              : c
          )
        : [...prev.cart, { productId, variantId, qty }];
      return { ...prev, cart: nextCart };
    });
    setCartPulse((p) => p + 1);
    notify('تمت الإضافة إلى السلة');
  };

  const updateCartQty = (productId: string, variantId: string, qty: number) => {
    setState((prev) => ({
      ...prev,
      cart:
        qty <= 0
          ? prev.cart.filter((c) => !(c.productId === productId && c.variantId === variantId))
          : prev.cart.map((c) =>
              c.productId === productId && c.variantId === variantId ? { ...c, qty } : c
            ),
    }));
  };

  const removeFromCart = (productId: string, variantId: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((c) => !(c.productId === productId && c.variantId === variantId)),
    }));
  };

  const clearCart = () => setState((prev) => ({ ...prev, cart: [] }));

  const placeGuestOrder: AppContextValue['placeGuestOrder'] = (input) => {
    if (state.cart.length === 0) return { ok: false, error: 'السلة فارغة' };
    if (!input.receiptImageUrl) return { ok: false, error: 'يرجى إرفاق صورة إيصال التحويل' };
    const city = state.shippingCities.find((c) => c.id === input.cityId);
    const opt = city?.options.find((o) => o.id === input.deliveryOptionId);
    if (!city || !opt) return { ok: false, error: 'يرجى اختيار المدينة وخيار التسليم' };

    const pricing = calculateCartPricing(
      state.cart,
      state.products,
      state.directOffers,
      state.coupons,
      input.couponCode,
      state.settings.allowDiscountStacking
    );
    const freeShip = isFreeShippingActive(state.settings.freeShipping, pricing.afterDiscountSAR);
    const shippingFeeSAR = freeShip.free ? 0 : opt.priceSAR;
    const totalSAR = Math.round((pricing.afterDiscountSAR + shippingFeeSAR) * 100) / 100;
    const rate = getRate(state, state.selectedCurrency);

    const seq = 1043 + state.orders.length;
    const order: Order = {
      id: uid('ord'),
      ref: `AFB-26-${seq}`,
      customerName: input.customerName.trim(),
      customerPhone: input.customerPhone.trim(),
      regionName: city.regionName,
      cityName: city.cityName,
      deliveryOptionId: opt.id,
      deliveryOptionLabel: opt.label,
      address: input.address.trim() || opt.label,
      notes: input.notes?.trim() || undefined,
      items: state.cart.map((ci) => {
        const prod = state.products.find((p) => p.id === ci.productId)!;
        const variant = prod.variants.find((v) => v.id === ci.variantId)!;
        const best = getBestDirectOfferForProduct(prod, variant, state.directOffers);
        return {
          id: uid('oi'),
          productId: prod.id,
          variantId: variant.id,
          productName: prod.name,
          variantLabel: variant.label,
          image: prod.images[0] ?? '',
          qty: ci.qty,
          unitPriceSAR: best.finalPriceSAR,
          originalUnitPriceSAR: variant.priceSAR,
          directDiscountPerUnitSAR: best.discountSAR,
        };
      }),
      currency: state.selectedCurrency,
      exchangeRateSnapshot: rate,
      subtotalSAR: pricing.subtotalSAR,
      directDiscountSAR: pricing.directDiscountSAR,
      couponCode: pricing.appliedCoupon?.code,
      couponDiscountSAR: pricing.couponDiscountSAR,
      shippingFeeSAR,
      freeShippingApplied: freeShip.free,
      totalSAR,
      requestedPaymentAccountId: input.requestedPaymentAccountId,
      transferRef: input.transferRef?.trim() || undefined,
      senderName: input.senderName?.trim() || undefined,
      receiptImageUrl: input.receiptImageUrl,
      paymentStatus: 'pending',
      status: 'new_pending_payment',
      timeline: [
        {
          status: 'new_pending_payment',
          title: 'تم استلام الطلب وإرفاق إيصال التحويل (المخزون لم يُخصم بعد)',
          by: 'العميل (ضيف)',
          at: new Date().toISOString(),
        },
      ],
      createdAt: new Date().toISOString(),
    };

    // NOTE: Inventory is deliberately NOT deducted here!
    setState((prev) => ({
      ...prev,
      orders: [order, ...prev.orders],
      coupons: pricing.appliedCoupon
        ? prev.coupons.map((c) =>
            c.id === pricing.appliedCoupon!.id ? { ...c, usedCount: c.usedCount + 1 } : c
          )
        : prev.coupons,
      cart: [],
      auditLog: addAudit(
        prev,
        'طلب جديد كضيف',
        order.ref,
        `إجمالي ${order.totalSAR} ر.س — بانتظار تأكيد التحويل (بدون خصم مخزون)`
      ),
    }));

    return { ok: true, order };
  };

  /**
   * CRITICAL BUSINESS RULE:
   * Only when payment is verified AND order moves to 'preparing' do we deduct BOM atomically (idempotent).
   */
  const verifyTransferAndStartPreparing: AppContextValue['verifyTransferAndStartPreparing'] = (
    orderId,
    actualPaymentAccountId
  ) => {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return { ok: false, message: 'الطلب غير موجود' };
    if (order.inventoryDeductedAt) {
      return { ok: false, message: 'تم تأكيد هذا الطلب وخصم مخزونه مسبقاً' };
    }
    const acc = state.paymentAccounts.find((a) => a.id === actualPaymentAccountId);
    if (!acc) return { ok: false, message: 'يرجى تحديد الحساب الفعلي الذي دخل إليه المبلغ' };

    const nowISO = new Date().toISOString();
    const staffName = activeUser?.name ?? 'الإدارة';

    setState((prev) => {
      const nextInv = prev.inventoryItems.map((i) => ({ ...i }));
      const newMovements: StockMovement[] = [];
      const nextItems = order.items.map((oi) => {
        const prod = prev.products.find((p) => p.id === oi.productId);
        const variant = prod?.variants.find((v) => v.id === oi.variantId);
        const bomSnapshot: Array<{ inventoryItemId: string; qtyInBaseUnit: number }> = [];
        let cogsPerUnit = 0;

        if (variant) {
          for (const bl of variant.bom) {
            const invIdx = nextInv.findIndex((i) => i.id === bl.inventoryItemId);
            if (invIdx === -1) continue;
            const inv = nextInv[invIdx];
            const perUnitBase = toBaseQuantity(bl.qty, bl.unitId, prev.units);
            const totalBaseDeduct = perUnitBase * oi.qty;
            const unitCostSAR = getItemUnitCostSAR(inv, prev.settings.costingMethod);
            cogsPerUnit += perUnitBase * unitCostSAR;
            bomSnapshot.push({ inventoryItemId: inv.id, qtyInBaseUnit: totalBaseDeduct });

            const newBalance = Math.round((inv.stockQty - totalBaseDeduct) * 1000) / 1000;
            nextInv[invIdx] = { ...inv, stockQty: newBalance };
            newMovements.push({
              id: uid('mv'),
              inventoryItemId: inv.id,
              type: 'order_deduction',
              qtyDelta: -totalBaseDeduct,
              balanceAfter: newBalance,
              unitCostSAR,
              reason: `خصم وصفة الطلب ${order.ref} (${oi.productName} — ${oi.variantLabel} × ${oi.qty})`,
              refType: 'order',
              refId: order.id,
              createdBy: staffName,
              createdAt: nowISO,
            });
          }
        }

        return {
          ...oi,
          cogsUnitSnapshotSAR: Math.round(cogsPerUnit * 100) / 100,
          bomSnapshot,
        };
      });

      return {
        ...prev,
        inventoryItems: nextInv,
        stockMovements: [...newMovements, ...prev.stockMovements],
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                items: nextItems,
                paymentStatus: 'verified',
                verifiedPaymentAccountId: actualPaymentAccountId,
                status: 'preparing',
                inventoryDeductedAt: nowISO,
                timeline: [
                  ...o.timeline,
                  {
                    status: 'preparing',
                    title: 'تم تأكيد التحويل وخصم المخزون تلقائياً وفق الوصفة',
                    note: `الحساب المستقبل: ${acc.name}`,
                    by: staffName,
                    at: nowISO,
                  },
                ],
              }
            : o
        ),
        auditLog: addAudit(
          prev,
          'تأكيد تحويل وخصم مخزون',
          order.ref,
          `دخل المبلغ إلى: ${acc.name} — وتم خصم مكونات الوصفة (BOM) وتثبيت لقطة التكلفة`
        ),
      };
    });

    notify(`تم تأكيد التحويل ونقل ${order.ref} إلى «قيد التجهيز» وخصم المخزون`);
    return { ok: true, message: 'تم التأكيد وخصم المخزون' };
  };

  const rejectOrderPayment = (orderId: string, reason: string) => {
    const nowISO = new Date().toISOString();
    const staffName = activeUser?.name ?? 'الإدارة';
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              paymentStatus: 'rejected',
              status: 'cancelled',
              cancelReason: reason,
              timeline: [
                ...o.timeline,
                {
                  status: 'payment_rejected',
                  title: 'تم رفض إيصال التحويل وإلغاء الطلب (لم يُخصم مخزون)',
                  note: reason,
                  by: staffName,
                  at: nowISO,
                },
              ],
            }
          : o
      ),
      auditLog: addAudit(prev, 'رفض إيصال تحويل', orderId, reason),
    }));
    notify('تم رفض التحويل وإلغاء الطلب دون التأثير على المخزون', 'info');
  };

  const advanceOrderStatus: AppContextValue['advanceOrderStatus'] = (orderId, nextStatus) => {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return { ok: false, message: 'الطلب غير موجود' };
    if (nextStatus === 'preparing' && !order.inventoryDeductedAt) {
      return { ok: false, message: 'يجب تأكيد التحويل وتحديد الحساب المستقبل أولاً لخصم المخزون' };
    }
    const nowISO = new Date().toISOString();
    const staffName = activeUser?.name ?? 'الإدارة';
    const labelMap: Record<OrderStatus, string> = {
      new_pending_payment: 'إعادة إلى جديد',
      preparing: 'نقل إلى قيد التجهيز',
      ready_shipped: 'تم تجهيز وشحن الطلب',
      completed: 'تم تسليم الطلب وإكماله',
      cancelled: 'إلغاء الطلب',
      refunded: 'استرداد الطلب',
    };

    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: nextStatus,
              timeline: [
                ...o.timeline,
                { status: nextStatus, title: labelMap[nextStatus], by: staffName, at: nowISO },
              ],
            }
          : o
      ),
      auditLog: addAudit(prev, 'تحديث حالة طلب', order.ref, labelMap[nextStatus]),
    }));
    notify(`تم تحديث حالة ${order.ref}`);
    return { ok: true, message: 'تم التحديث' };
  };

  const cancelOrder = (orderId: string, reason: string, restock: boolean) => {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;
    const nowISO = new Date().toISOString();
    const staffName = activeUser?.name ?? 'الإدارة';

    setState((prev) => {
      const nextInv = prev.inventoryItems.map((i) => ({ ...i }));
      const newMovements: StockMovement[] = [];

      if (order.inventoryDeductedAt && restock && !order.cancelledRestocked) {
        for (const oi of order.items) {
          for (const b of oi.bomSnapshot ?? []) {
            const idx = nextInv.findIndex((i) => i.id === b.inventoryItemId);
            if (idx === -1) continue;
            const inv = nextInv[idx];
            const newBal = Math.round((inv.stockQty + b.qtyInBaseUnit) * 1000) / 1000;
            nextInv[idx] = { ...inv, stockQty: newBal };
            newMovements.push({
              id: uid('mv'),
              inventoryItemId: inv.id,
              type: 'order_restock',
              qtyDelta: b.qtyInBaseUnit,
              balanceAfter: newBal,
              unitCostSAR: getItemUnitCostSAR(inv, prev.settings.costingMethod),
              reason: `إرجاع كميات بعد إلغاء الطلب ${order.ref}: ${reason}`,
              refType: 'order',
              refId: order.id,
              createdBy: staffName,
              createdAt: nowISO,
            });
          }
        }
      }

      return {
        ...prev,
        inventoryItems: nextInv,
        stockMovements: [...newMovements, ...prev.stockMovements],
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: 'cancelled',
                cancelReason: reason,
                cancelledRestocked: o.inventoryDeductedAt ? restock : undefined,
                timeline: [
                  ...o.timeline,
                  {
                    status: 'cancelled',
                    title: o.inventoryDeductedAt
                      ? restock
                        ? 'تم إلغاء الطلب وإرجاع الكميات للمخزون'
                        : 'تم إلغاء الطلب دون إرجاع الكميات للمخزون'
                      : 'تم إلغاء الطلب (لم يكن قد خُصم من المخزون)',
                    note: reason,
                    by: staffName,
                    at: nowISO,
                  },
                ],
              }
            : o
        ),
        auditLog: addAudit(
          prev,
          'إلغاء طلب',
          order.ref,
          `${reason}${order.inventoryDeductedAt ? (restock ? ' — تم إرجاع المخزون' : ' — بدون إرجاع للمخزون') : ''}`
        ),
      };
    });
    notify(`تم إلغاء الطلب ${order.ref}`, 'info');
  };

  const issueRefund: AppContextValue['issueRefund'] = (input) => {
    const order = state.orders.find((o) => o.id === input.orderId);
    if (!order) return { ok: false, message: 'الطلب غير موجود' };
    if (order.paymentStatus !== 'verified' && order.paymentStatus !== 'refunded') {
      return { ok: false, message: 'لا يمكن استرداد طلب لم يتم تأكيد دفعه' };
    }
    const rate = getRate(state, input.currency);
    const amountSAR = convertToSAR(input.amountInCurrency, rate);
    const acc = state.paymentAccounts.find((a) => a.id === input.paymentAccountId);
    const nowISO = new Date().toISOString();
    const staffName = activeUser?.name ?? 'الإدارة';

    setState((prev) => ({
      ...prev,
      refunds: [
        {
          id: uid('ref'),
          orderId: order.id,
          orderRef: order.ref,
          paymentAccountId: input.paymentAccountId,
          amountInCurrency: input.amountInCurrency,
          currency: input.currency,
          exchangeRateSnapshot: rate,
          amountSAR,
          reason: input.reason,
          createdBy: staffName,
          createdAt: nowISO,
        },
        ...prev.refunds,
      ],
      orders: prev.orders.map((o) =>
        o.id === order.id
          ? {
              ...o,
              paymentStatus: 'refunded',
              status: 'refunded',
              timeline: [
                ...o.timeline,
                {
                  status: 'refund_issued',
                  title: `تم تسجيل استرداد (${amountSAR.toFixed(2)} ر.س) من ${acc?.name ?? ''}`,
                  note: input.reason,
                  by: staffName,
                  at: nowISO,
                },
              ],
            }
          : o
      ),
      auditLog: addAudit(
        prev,
        'استرداد مبلغ',
        order.ref,
        `${input.amountInCurrency} ${input.currency} من حساب ${acc?.name ?? ''} — ${input.reason}`
      ),
    }));
    notify('تم توثيق عملية الاسترداد وتحديث كشف الحساب');
    return { ok: true, message: 'تم الاسترداد' };
  };

  const saveUnit: AppContextValue['saveUnit'] = (unit) => {
    setState((prev) => {
      if (unit.id) {
        return {
          ...prev,
          units: prev.units.map((u) => (u.id === unit.id ? { ...u, ...unit, id: unit.id! } : u)),
          auditLog: addAudit(prev, 'تعديل وحدة قياس', unit.name, `معامل التحويل: ${unit.toBaseFactor}`),
        };
      }
      return {
        ...prev,
        units: [...prev.units, { ...unit, id: uid('u') }],
        auditLog: addAudit(prev, 'إضافة وحدة قياس', unit.name, `معامل التحويل: ${unit.toBaseFactor}`),
      };
    });
    notify('تم حفظ الوحدة');
  };

  const toggleUnitActive: AppContextValue['toggleUnitActive'] = (unitId) => {
    setState((prev) => ({
      ...prev,
      units: prev.units.map((u) => (u.id === unitId ? { ...u, active: !u.active } : u)),
    }));
    notify('تم تحديث حالة الوحدة (أرشفة/تفعيل آمنة)');
    return { ok: true, message: 'تم' };
  };

  const saveInventoryItem: AppContextValue['saveInventoryItem'] = (item) => {
    setState((prev) => {
      if (item.id) {
        return {
          ...prev,
          inventoryItems: prev.inventoryItems.map((i) =>
            i.id === item.id ? { ...i, ...item, id: item.id! } : i
          ),
        };
      }
      return {
        ...prev,
        inventoryItems: [{ ...item, id: uid('inv') }, ...prev.inventoryItems],
        auditLog: addAudit(prev, 'إضافة صنف مخزون', item.name, `الرصيد الافتتاحي: ${item.stockQty}`),
      };
    });
    notify('تم حفظ صنف المخزون');
  };

  const toggleInventoryActive = (itemId: string) => {
    setState((prev) => ({
      ...prev,
      inventoryItems: prev.inventoryItems.map((i) =>
        i.id === itemId ? { ...i, active: !i.active } : i
      ),
    }));
    notify('تم تحديث حالة الصنف');
  };

  const recordStockAdjustment: AppContextValue['recordStockAdjustment'] = (input) => {
    if (!input.reason.trim()) return { ok: false, message: 'يرجى إدخال سبب التسوية' };
    const inv = state.inventoryItems.find((i) => i.id === input.inventoryItemId);
    if (!inv) return { ok: false, message: 'الصنف غير موجود' };
    const deltaBase =
      toBaseQuantity(input.qty, input.unitId, state.units) * (input.direction === 'in' ? 1 : -1);
    const nowISO = new Date().toISOString();
    const staffName = activeUser?.name ?? 'الإدارة';

    setState((prev) => {
      const nextBalance = Math.round((inv.stockQty + deltaBase) * 1000) / 1000;
      const mv: StockMovement = {
        id: uid('mv'),
        inventoryItemId: inv.id,
        type: input.direction === 'in' ? 'adjustment_in' : 'adjustment_out',
        qtyDelta: deltaBase,
        balanceAfter: nextBalance,
        unitCostSAR: getItemUnitCostSAR(inv, prev.settings.costingMethod),
        reason: input.reason.trim(),
        refType: 'adjustment',
        createdBy: staffName,
        createdAt: nowISO,
      };
      return {
        ...prev,
        inventoryItems: prev.inventoryItems.map((i) =>
          i.id === inv.id ? { ...i, stockQty: nextBalance } : i
        ),
        stockMovements: [mv, ...prev.stockMovements],
        auditLog: addAudit(
          prev,
          'تسوية مخزون',
          inv.name,
          `${deltaBase > 0 ? '+' : ''}${deltaBase} — ${input.reason}`
        ),
      };
    });
    notify('تم تسجيل تسوية المخزون بنجاح');
    return { ok: true, message: 'تم' };
  };

  const createPurchaseInvoice: AppContextValue['createPurchaseInvoice'] = (input) => {
    if (input.lines.length === 0) return { ok: false, message: 'أضف صنفاً واحداً على الأقل' };
    const rate = getRate(state, input.currency);
    const totalInCurrency = input.lines.reduce(
      (s, l) => s + l.qty * l.unitCostInCurrency,
      0
    );
    const totalSAR = convertToSAR(totalInCurrency, rate);
    const paidSAR = Math.min(totalSAR, convertToSAR(input.paidInCurrency, rate));
    const nowISO = new Date().toISOString();
    const staffName = activeUser?.name ?? 'الإدارة';
    const invNo = `INV-26-${String(state.purchaseInvoices.length + 1).padStart(3, '0')}`;
    const invId = uid('pinv');

    setState((prev) => {
      const nextInv = prev.inventoryItems.map((i) => ({ ...i }));
      const newMovements: StockMovement[] = [];

      for (const l of input.lines) {
        const idx = nextInv.findIndex((i) => i.id === l.inventoryItemId);
        if (idx === -1) continue;
        const item = nextInv[idx];
        const addedBase = toBaseQuantity(l.qty, l.unitId, prev.units);
        const lineTotalSAR = convertToSAR(l.qty * l.unitCostInCurrency, rate);
        const unitCostBaseSAR = addedBase > 0 ? lineTotalSAR / addedBase : 0;

        const oldQty = Math.max(0, item.stockQty);
        const newQty = Math.round((oldQty + addedBase) * 1000) / 1000;
        const newWeighted =
          newQty > 0
            ? (oldQty * item.weightedAvgCostSAR + addedBase * unitCostBaseSAR) / newQty
            : unitCostBaseSAR;

        nextInv[idx] = {
          ...item,
          stockQty: newQty,
          weightedAvgCostSAR: Math.round(newWeighted * 10000) / 10000,
          lastPurchaseCostSAR: Math.round(unitCostBaseSAR * 10000) / 10000,
        };

        newMovements.push({
          id: uid('mv'),
          inventoryItemId: item.id,
          type: 'purchase',
          qtyDelta: addedBase,
          balanceAfter: newQty,
          unitCostSAR: Math.round(unitCostBaseSAR * 10000) / 10000,
          reason: `فاتورة شراء ${invNo}`,
          refType: 'purchase',
          refId: invId,
          createdBy: staffName,
          createdAt: nowISO,
        });
      }

      const invoice: PurchaseInvoice = {
        id: invId,
        invoiceNo: invNo,
        supplierId: input.supplierId,
        currency: input.currency,
        exchangeRateSnapshot: rate,
        lines: input.lines.map((l) => ({ ...l, id: uid('pl') })),
        totalInCurrency,
        totalSAR,
        paidSAR,
        paymentAccountId: input.paidInCurrency > 0 ? input.paymentAccountId : undefined,
        notes: input.notes,
        createdBy: staffName,
        createdAt: nowISO,
      };

      return {
        ...prev,
        inventoryItems: nextInv,
        stockMovements: [...newMovements, ...prev.stockMovements],
        purchaseInvoices: [invoice, ...prev.purchaseInvoices],
        auditLog: addAudit(
          prev,
          'فاتورة شراء جديدة',
          invNo,
          `الإجمالي: ${totalSAR.toFixed(2)} ر.س — المدفوع: ${paidSAR.toFixed(2)} ر.س`
        ),
      };
    });

    notify(`تم حفظ فاتورة الشراء ${invNo} وتحديث رصيد وتكلفة المخزون`);
    return { ok: true, message: 'تم' };
  };

  const saveCategory: AppContextValue['saveCategory'] = (cat) => {
    setState((prev) => ({
      ...prev,
      categories: cat.id
        ? prev.categories.map((c) => (c.id === cat.id ? { ...c, ...cat, id: cat.id! } : c))
        : [...prev.categories, { ...cat, id: uid('cat') }],
    }));
    notify('تم حفظ الفئة');
  };

  const archiveCategory = (catId: string) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((c) =>
        c.id === catId ? { ...c, active: !c.active } : c
      ),
    }));
    notify('تم تحديث حالة الفئة (أرشفة آمنة بدون حذف السجلات)');
  };

  const saveProduct: AppContextValue['saveProduct'] = (prod) => {
    setState((prev) => ({
      ...prev,
      products: prod.id
        ? prev.products.map((p) =>
            p.id === prod.id ? { ...p, ...prod, id: prod.id!, createdAt: p.createdAt } : p
          )
        : [{ ...prod, id: uid('prod'), createdAt: new Date().toISOString() }, ...prev.products],
    }));
    notify('تم حفظ المنتج / البكج ووصفة الـ BOM');
  };

  const archiveProduct = (prodId: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === prodId ? { ...p, active: !p.active } : p
      ),
    }));
    notify('تم تحديث حالة المنتج (مؤرشف / نشط)');
  };

  const saveDirectOffer: AppContextValue['saveDirectOffer'] = (offer) => {
    setState((prev) => ({
      ...prev,
      directOffers: offer.id
        ? prev.directOffers.map((o) => (o.id === offer.id ? { ...o, ...offer, id: offer.id! } : o))
        : [{ ...offer, id: uid('off') }, ...prev.directOffers],
    }));
    notify('تم حفظ العرض المباشر');
  };

  const deleteDirectOffer = (offerId: string) => {
    setState((prev) => ({
      ...prev,
      directOffers: prev.directOffers.filter((o) => o.id !== offerId),
    }));
    notify('تم حذف العرض المباشر', 'info');
  };

  const saveCoupon: AppContextValue['saveCoupon'] = (coupon) => {
    setState((prev) => ({
      ...prev,
      coupons: coupon.id
        ? prev.coupons.map((c) => (c.id === coupon.id ? { ...c, ...coupon, id: coupon.id! } : c))
        : [{ ...coupon, id: uid('cpn'), usedCount: 0 }, ...prev.coupons],
    }));
    notify('تم حفظ كود الخصم');
  };

  const toggleCouponActive = (couponId: string) => {
    setState((prev) => ({
      ...prev,
      coupons: prev.coupons.map((c) =>
        c.id === couponId ? { ...c, active: !c.active } : c
      ),
    }));
  };

  const saveSupplier: AppContextValue['saveSupplier'] = (sup) => {
    setState((prev) => ({
      ...prev,
      suppliers: sup.id
        ? prev.suppliers.map((s) => (s.id === sup.id ? { ...s, ...sup, id: sup.id! } : s))
        : [{ ...sup, id: uid('sup') }, ...prev.suppliers],
    }));
    notify('تم حفظ بيانات المورد');
  };

  const recordSupplierPayment: AppContextValue['recordSupplierPayment'] = (input) => {
    const rate = getRate(state, input.currency);
    const amountSAR = convertToSAR(input.amountInCurrency, rate);
    const staffName = activeUser?.name ?? 'الإدارة';
    setState((prev) => ({
      ...prev,
      supplierPayments: [
        {
          id: uid('sp'),
          supplierId: input.supplierId,
          paymentAccountId: input.paymentAccountId,
          amountInCurrency: input.amountInCurrency,
          currency: input.currency,
          exchangeRateSnapshot: rate,
          amountSAR,
          note: input.note,
          createdBy: staffName,
          createdAt: new Date().toISOString(),
        },
        ...prev.supplierPayments,
      ],
      auditLog: addAudit(
        prev,
        'دفعة مورد',
        prev.suppliers.find((s) => s.id === input.supplierId)?.name ?? input.supplierId,
        `${input.amountInCurrency} ${input.currency} (${amountSAR.toFixed(2)} ر.س)`
      ),
    }));
    notify('تم تسجيل دفعة المورد وتحديث كشف الحساب');
  };

  const addExpenseCategory = (name: string) => {
    setState((prev) => ({
      ...prev,
      expenseCategories: [...prev.expenseCategories, { id: uid('expc'), name, active: true }],
    }));
    notify('تم إضافة تصنيف مصروف');
  };

  const recordExpense: AppContextValue['recordExpense'] = (exp) => {
    const rate = getRate(state, exp.currency);
    const amountSAR = convertToSAR(exp.amountInCurrency, rate);
    const staffName = activeUser?.name ?? 'الإدارة';
    setState((prev) => ({
      ...prev,
      expenses: [
        {
          ...exp,
          id: uid('exp'),
          exchangeRateSnapshot: rate,
          amountSAR,
          createdBy: staffName,
          createdAt: new Date().toISOString(),
        },
        ...prev.expenses,
      ],
      auditLog: addAudit(prev, 'مصروف تشغيلي', exp.title, `${amountSAR.toFixed(2)} ر.س`),
    }));
    notify('تم تسجيل المصروف التشغيلي');
  };

  const updateAnnouncement = (announcement: AnnouncementBar) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, announcement } }));
    notify('تم تحديث شريط الإعلانات العلوي');
  };

  const updateHomeSections = (homeSections: HomeSection[]) => {
    setState((prev) => ({ ...prev, homeSections }));
    notify('تم حفظ ترتيب وإظهار أقسام الرئيسية');
  };

  const saveBanner: AppContextValue['saveBanner'] = (banner) => {
    setState((prev) => ({
      ...prev,
      banners: banner.id
        ? prev.banners.map((b) => (b.id === banner.id ? { ...b, ...banner, id: banner.id! } : b))
        : [...prev.banners, { ...banner, id: uid('bnr') }],
    }));
    notify('تم حفظ البنر');
  };

  const deleteBanner = (bannerId: string) => {
    setState((prev) => ({ ...prev, banners: prev.banners.filter((b) => b.id !== bannerId) }));
    notify('تم حذف البنر', 'info');
  };

  const saveCmsPage: AppContextValue['saveCmsPage'] = (page) => {
    const nowISO = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      cmsPages: page.id
        ? prev.cmsPages.map((p) =>
            p.id === page.id ? { ...p, ...page, id: page.id!, updatedAt: nowISO } : p
          )
        : [{ ...page, id: uid('pg'), updatedAt: nowISO }, ...prev.cmsPages],
    }));
    notify('تم حفظ الصفحة');
  };

  const deleteCmsPage = (pageId: string) => {
    setState((prev) => ({ ...prev, cmsPages: prev.cmsPages.filter((p) => p.id !== pageId) }));
    notify('تم حذف الصفحة', 'info');
  };

  const saveRecipeCategory: AppContextValue['saveRecipeCategory'] = (cat) => {
    setState((prev) => ({
      ...prev,
      recipeCategories: cat.id
        ? prev.recipeCategories.map((c) => (c.id === cat.id ? { ...c, ...cat, id: cat.id! } : c))
        : [...prev.recipeCategories, { ...cat, id: uid('rcat') }],
    }));
    notify('تم حفظ تصنيف الوصفات');
  };

  const saveRecipe: AppContextValue['saveRecipe'] = (rec) => {
    setState((prev) => ({
      ...prev,
      recipes: rec.id
        ? prev.recipes.map((r) =>
            r.id === rec.id ? { ...r, ...rec, id: rec.id!, createdAt: r.createdAt } : r
          )
        : [{ ...rec, id: uid('rec'), createdAt: new Date().toISOString() }, ...prev.recipes],
    }));
    notify('تم حفظ الوصفة');
  };

  const submitGuestRecipe: AppContextValue['submitGuestRecipe'] = (input) => {
    const rec: Recipe = {
      id: uid('rec'),
      slug: `guest-${Date.now().toString(36)}`,
      title: input.title,
      source: 'guest',
      status: 'pending_review',
      categoryId: input.categoryId,
      authorName: input.authorName,
      prepTime: input.prepTime || '5 دقائق',
      image: input.image || './images/recipe-v60.svg',
      ingredients: input.ingredients,
      tools: input.tools,
      steps: input.steps,
      notes: input.notes,
      linkedProductIds: input.linkedProductIds,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, recipes: [rec, ...prev.recipes] }));
    notify('شكراً لمشاركتك! أُرسلت وصفتك وستظهر بعد مراجعة فريق أفلابن');
  };

  const moderateGuestRecipe = (recipeId: string, decision: 'published' | 'rejected') => {
    setState((prev) => ({
      ...prev,
      recipes: prev.recipes.map((r) => (r.id === recipeId ? { ...r, status: decision } : r)),
      auditLog: addAudit(
        prev,
        decision === 'published' ? 'اعتماد وصفة زائر' : 'رفض وصفة زائر',
        prev.recipes.find((r) => r.id === recipeId)?.title ?? recipeId,
        decision === 'published' ? 'تم نشر الوصفة في قسم المجتمع' : 'تم رفض الوصفة'
      ),
    }));
    notify(decision === 'published' ? 'تم نشر وصفة الزائر' : 'تم رفض وصفة الزائر', 'info');
  };

  const updateSettings = (patch: Partial<AppState['settings']>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
    notify('تم حفظ الإعدادات');
  };

  const updateFreeShipping = (freeShipping: FreeShippingSettings) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, freeShipping } }));
    notify('تم تحديث قواعد الشحن المجاني');
  };

  const updateCurrencies = (currencies: CurrencyConfig[]) => {
    setState((prev) => ({ ...prev, currencies }));
    notify('تم تحديث العملات وأسعار الصرف (التقارير السابقة محفوظة بلقطة الصرف)');
  };

  const savePaymentAccount: AppContextValue['savePaymentAccount'] = (acc) => {
    setState((prev) => ({
      ...prev,
      paymentAccounts: acc.id
        ? prev.paymentAccounts.map((a) => (a.id === acc.id ? { ...a, ...acc, id: acc.id! } : a))
        : [...prev.paymentAccounts, { ...acc, id: uid('pay') }],
    }));
    notify('تم حفظ حساب الدفع');
  };

  const togglePaymentAccountActive = (id: string) => {
    setState((prev) => ({
      ...prev,
      paymentAccounts: prev.paymentAccounts.map((a) =>
        a.id === id ? { ...a, active: !a.active } : a
      ),
    }));
  };

  const saveShippingCity: AppContextValue['saveShippingCity'] = (city) => {
    setState((prev) => ({
      ...prev,
      shippingCities: city.id
        ? prev.shippingCities.map((c) => (c.id === city.id ? { ...c, ...city, id: city.id! } : c))
        : [...prev.shippingCities, { ...city, id: uid('city') }],
    }));
    notify('تم حفظ بيانات المنطقة والشحن');
  };

  const toggleShippingCityActive = (id: string) => {
    setState((prev) => ({
      ...prev,
      shippingCities: prev.shippingCities.map((c) =>
        c.id === id ? { ...c, active: !c.active } : c
      ),
    }));
  };

  const saveUser: AppContextValue['saveUser'] = (user) => {
    setState((prev) => ({
      ...prev,
      users: user.id
        ? prev.users.map((u) => (u.id === user.id ? { ...u, ...user, id: user.id! } : u))
        : [...prev.users, { ...user, id: uid('usr') }],
    }));
    notify('تم حفظ بيانات وصلاحيات المستخدم');
  };

  const setActiveUser = (userId: string) => {
    setState((prev) => ({ ...prev, activeUserId: userId }));
    const u = state.users.find((x) => x.id === userId);
    if (u) notify(`تم التبديل للمستخدم التجريبي: ${u.name} (${u.roleTitle})`, 'info');
  };

  const setCostingMethod = (costingMethod: CostingMethod) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, costingMethod } }));
    notify(
      costingMethod === 'weighted_avg'
        ? 'تم التبديل إلى المتوسط المرجح (يسري على العمليات الجديدة)'
        : 'تم التبديل إلى آخر سعر شراء (يسري على العمليات الجديدة)'
    );
  };

  const getPaymentAccountBalanceSAR = (accountId: string): number => {
    const acc = state.paymentAccounts.find((a) => a.id === accountId);
    if (!acc) return 0;
    const inflows = state.orders
      .filter((o) => o.verifiedPaymentAccountId === accountId && (o.paymentStatus === 'verified' || o.paymentStatus === 'refunded'))
      .reduce((s, o) => s + o.totalSAR, 0);
    const refundsOut = state.refunds
      .filter((r) => r.paymentAccountId === accountId)
      .reduce((s, r) => s + r.amountSAR, 0);
    const purchasesPaid = state.purchaseInvoices
      .filter((p) => p.paymentAccountId === accountId)
      .reduce((s, p) => s + p.paidSAR, 0);
    const supplierPays = state.supplierPayments
      .filter((p) => p.paymentAccountId === accountId)
      .reduce((s, p) => s + p.amountSAR, 0);
    const expensesOut = state.expenses
      .filter((e) => e.paymentAccountId === accountId)
      .reduce((s, e) => s + e.amountSAR, 0);
    return Math.round((acc.openingBalanceSAR + inflows - refundsOut - purchasesPaid - supplierPays - expensesOut) * 100) / 100;
  };

  const getSupplierBalanceSAR = (supplierId: string): number => {
    const sup = state.suppliers.find((s) => s.id === supplierId);
    if (!sup) return 0;
    const invDue = state.purchaseInvoices
      .filter((p) => p.supplierId === supplierId)
      .reduce((s, p) => s + (p.totalSAR - p.paidSAR), 0);
    const paid = state.supplierPayments
      .filter((p) => p.supplierId === supplierId)
      .reduce((s, p) => s + p.amountSAR, 0);
    return Math.round((sup.openingBalanceSAR + invDue - paid) * 100) / 100;
  };

  const resetDemoData = () => {
    const fresh = createSeedState();
    setState(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    notify('تمت إعادة تعيين البيانات التجريبية بنجاح', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        state,
        activeUser,
        hasPermission,
        toasts,
        notify,
        dismissToast,
        cartOpen,
        setCartOpen,
        cartPulse,
        setSelectedCurrency,
        setFontPreset,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartCount,
        placeGuestOrder,
        verifyTransferAndStartPreparing,
        rejectOrderPayment,
        advanceOrderStatus,
        cancelOrder,
        issueRefund,
        saveUnit,
        toggleUnitActive,
        saveInventoryItem,
        toggleInventoryActive,
        recordStockAdjustment,
        createPurchaseInvoice,
        saveCategory,
        archiveCategory,
        saveProduct,
        archiveProduct,
        saveDirectOffer,
        deleteDirectOffer,
        saveCoupon,
        toggleCouponActive,
        saveSupplier,
        recordSupplierPayment,
        addExpenseCategory,
        recordExpense,
        updateAnnouncement,
        updateHomeSections,
        saveBanner,
        deleteBanner,
        saveCmsPage,
        deleteCmsPage,
        saveRecipeCategory,
        saveRecipe,
        submitGuestRecipe,
        moderateGuestRecipe,
        updateSettings,
        updateFreeShipping,
        updateCurrencies,
        savePaymentAccount,
        togglePaymentAccountActive,
        saveShippingCity,
        toggleShippingCityActive,
        saveUser,
        setActiveUser,
        setCostingMethod,
        getPaymentAccountBalanceSAR,
        getSupplierBalanceSAR,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useAppStore(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppStore must be used inside AppProvider');
  return ctx;
}

export { todayISO };
