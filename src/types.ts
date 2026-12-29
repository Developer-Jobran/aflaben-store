export type CurrencyCode = 'SAR' | 'YER' | 'USD';

export interface CurrencyConfig {
  code: CurrencyCode;
  name: string;
  symbol: string;
  decimals: number;
  /** How many units of this currency equal 1 SAR (base currency = 1) */
  ratePerSAR: number;
  enabled: boolean;
  isBase: boolean;
}

export type CostingMethod = 'weighted_avg' | 'last_purchase';

export type FontPresetId = 'ibm' | 'readex' | 'alexandria-ibm' | 'zain-ibm';

export type UnitFamily = 'weight' | 'volume' | 'count';

export interface Unit {
  id: string;
  name: string;
  shortName: string;
  family: UnitFamily;
  /** Multiplier to convert 1 of this unit into the family's base unit (g / ml / piece) */
  toBaseFactor: number;
  isBase: boolean;
  active: boolean;
}

export type InventoryItemKind = 'raw' | 'finished' | 'packaging';

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  kind: InventoryItemKind;
  baseUnitId: string;
  purchaseUnitId: string;
  /** Current stock expressed in baseUnitId */
  stockQty: number;
  /** Alert threshold in baseUnitId */
  lowStockThreshold: number;
  /** Cost per 1 baseUnit in SAR */
  weightedAvgCostSAR: number;
  lastPurchaseCostSAR: number;
  active: boolean;
  notes?: string;
}

export type StockMovementType =
  | 'purchase'
  | 'order_deduction'
  | 'order_restock'
  | 'adjustment_in'
  | 'adjustment_out';

export interface StockMovement {
  id: string;
  inventoryItemId: string;
  type: StockMovementType;
  /** Signed quantity in item's base unit */
  qtyDelta: number;
  /** Balance after movement in base unit */
  balanceAfter: number;
  /** Unit cost in SAR at movement time */
  unitCostSAR: number;
  reason: string;
  refType?: 'order' | 'purchase' | 'adjustment';
  refId?: string;
  createdBy: string;
  createdAt: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  sortOrder: number;
  active: boolean;
}

export interface BomLine {
  id: string;
  inventoryItemId: string;
  qty: number;
  unitId: string;
}

export interface ProductVariant {
  id: string;
  label: string; // e.g. "250 جرام" or "كحلي" or "قياسي"
  optionType: 'الوزن' | 'اللون' | 'المقاس' | 'النسخة';
  priceSAR: number;
  compareAtPriceSAR?: number;
  sku: string;
  active: boolean;
  bom: BomLine[];
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  categoryId: string;
  isBundle: boolean;
  /** Optional highlights for whole beans / matcha / tools */
  metaTags: string[];
  bundleContents?: string[];
  images: string[];
  featured: boolean;
  bestSeller: boolean;
  active: boolean;
  variants: ProductVariant[];
  createdAt: string;
}

export interface DirectOffer {
  id: string;
  title: string;
  description: string;
  scope: 'all' | 'category';
  categoryId?: string;
  discountType: 'percent' | 'fixed_sar';
  value: number;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  bannerImage?: string;
  active: boolean;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: 'percent' | 'fixed_sar';
  value: number;
  minOrderSAR: number;
  usageLimit: number;
  usedCount: number;
  startDate: string;
  endDate: string;
  active: boolean;
}

export type PaymentAccountKind = 'bank' | 'wallet' | 'exchange';

export interface PaymentAccount {
  id: string;
  name: string;
  kind: PaymentAccountKind;
  accountNumber: string;
  accountHolder: string;
  instructions?: string;
  openingBalanceSAR: number;
  active: boolean;
}

export interface ShippingOption {
  id: string;
  label: string; // e.g. "استلام من المكتب" | "توصيل للمنزل"
  priceSAR: number;
  etaText: string;
  active: boolean;
}

export interface ShippingCity {
  id: string;
  regionName: string; // "وادي حضرموت" | "ساحل حضرموت" | "عدن"
  cityName: string;   // "سيئون", "تريم", ...
  active: boolean;
  options: ShippingOption[];
}

export type OrderStatus =
  | 'new_pending_payment'
  | 'preparing'
  | 'ready_shipped'
  | 'completed'
  | 'cancelled'
  | 'refunded';

export interface OrderItem {
  id: string;
  productId: string;
  variantId: string;
  productName: string;
  variantLabel: string;
  image: string;
  qty: number;
  unitPriceSAR: number;
  /** Original price before direct offer */
  originalUnitPriceSAR: number;
  directDiscountPerUnitSAR: number;
  /** Locked snapshot of BOM cost per unit in SAR once deducted */
  cogsUnitSnapshotSAR?: number;
  /** Snapshot of BOM lines used for deduction/restock safety */
  bomSnapshot?: Array<{
    inventoryItemId: string;
    qtyInBaseUnit: number;
  }>;
}

export interface OrderTimelineEntry {
  status: OrderStatus | 'payment_verified' | 'payment_rejected' | 'refund_issued' | 'note';
  title: string;
  note?: string;
  by: string;
  at: string;
}

export interface Order {
  id: string;
  ref: string; // e.g. AFB-26-1042
  customerName: string;
  customerPhone: string;
  regionName: string;
  cityName: string;
  deliveryOptionId: string;
  deliveryOptionLabel: string;
  address: string;
  notes?: string;
  items: OrderItem[];
  currency: CurrencyCode;
  /** Immutable FX snapshot at order creation: currency units per 1 SAR */
  exchangeRateSnapshot: number;
  subtotalSAR: number;
  directDiscountSAR: number;
  couponCode?: string;
  couponDiscountSAR: number;
  shippingFeeSAR: number;
  freeShippingApplied: boolean;
  totalSAR: number;
  /** Intended payment account selected by guest */
  requestedPaymentAccountId: string;
  /** Actual payment account confirmed by staff */
  verifiedPaymentAccountId?: string;
  transferRef?: string;
  senderName?: string;
  receiptImageUrl: string;
  paymentStatus: 'pending' | 'verified' | 'rejected' | 'refunded';
  status: OrderStatus;
  /** Idempotency flag: set strictly when moved to preparing and BOM deducted */
  inventoryDeductedAt?: string;
  cancelledRestocked?: boolean;
  cancelReason?: string;
  timeline: OrderTimelineEntry[];
  createdAt: string;
}

export interface RefundRecord {
  id: string;
  orderId: string;
  orderRef: string;
  paymentAccountId: string;
  amountInCurrency: number;
  currency: CurrencyCode;
  exchangeRateSnapshot: number;
  amountSAR: number;
  reason: string;
  createdBy: string;
  createdAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  city: string;
  notes?: string;
  openingBalanceSAR: number;
  active: boolean;
}

export interface PurchaseInvoiceLine {
  id: string;
  inventoryItemId: string;
  qty: number;
  unitId: string;
  unitCostInCurrency: number;
}

export interface PurchaseInvoice {
  id: string;
  invoiceNo: string;
  supplierId: string;
  currency: CurrencyCode;
  exchangeRateSnapshot: number;
  lines: PurchaseInvoiceLine[];
  totalInCurrency: number;
  totalSAR: number;
  paidSAR: number;
  paymentAccountId?: string;
  notes?: string;
  createdBy: string;
  createdAt: string;
}

export interface SupplierPayment {
  id: string;
  supplierId: string;
  paymentAccountId: string;
  amountInCurrency: number;
  currency: CurrencyCode;
  exchangeRateSnapshot: number;
  amountSAR: number;
  note?: string;
  createdBy: string;
  createdAt: string;
}

export interface ExpenseCategory {
  id: string;
  name: string;
  active: boolean;
}

export interface Expense {
  id: string;
  categoryId: string;
  title: string;
  paymentAccountId: string;
  amountInCurrency: number;
  currency: CurrencyCode;
  exchangeRateSnapshot: number;
  amountSAR: number;
  date: string;
  notes?: string;
  receiptImageUrl?: string;
  createdBy: string;
  createdAt: string;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  badgeText?: string;
  image: string;
  /** Optional product link; if undefined/empty, banner is strictly non-clickable */
  linkedProductId?: string;
  ctaLabel?: string;
  startDate: string;
  endDate: string;
  sortOrder: number;
  active: boolean;
}

export interface HomeSection {
  id: 'hero' | 'categories' | 'offers' | 'bundles' | 'bestsellers' | 'recipes' | 'story';
  title: string;
  subtitle?: string;
  visible: boolean;
  sortOrder: number;
}

export interface AnnouncementBar {
  enabled: boolean;
  text: string;
  linkUrl?: string;
}

export interface CmsPage {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  showInFooter: boolean;
  active: boolean;
  updatedAt: string;
}

export interface RecipeCategory {
  id: string;
  name: string;
  slug: string;
  active: boolean;
}

export interface Recipe {
  id: string;
  slug: string;
  title: string;
  source: 'official' | 'guest';
  status: 'published' | 'pending_review' | 'rejected';
  categoryId: string;
  authorName: string;
  prepTime: string;
  image: string;
  ingredients: string[];
  tools: string[];
  steps: string[];
  notes?: string;
  linkedProductIds: string[];
  createdAt: string;
}

export type PermissionKey =
  | 'dashboard.view'
  | 'orders.view'
  | 'orders.manage'
  | 'orders.whatsapp'
  | 'payments.verify'
  | 'payments.refund'
  | 'inventory.view'
  | 'inventory.manage'
  | 'products.manage'
  | 'products.costs_view'
  | 'suppliers.manage'
  | 'expenses.manage'
  | 'content.manage'
  | 'recipes.manage'
  | 'reports.view'
  | 'users.manage'
  | 'settings.manage';

export interface AdminUser {
  id: string;
  name: string;
  roleTitle: string;
  email: string;
  active: boolean;
  permissions: PermissionKey[];
}

export interface FreeShippingSettings {
  campaignEnabled: boolean;
  campaignStart: string;
  campaignEnd: string;
  campaignLabel: string;
  minOrderEnabled: boolean;
  minOrderSAR: number;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  whatsappPhone: string;
  contactEmail: string;
  addressText: string;
  costingMethod: CostingMethod;
  allowDiscountStacking: boolean;
  recipesSectionEnabled: boolean;
  guestRecipesEnabled: boolean;
  freeShipping: FreeShippingSettings;
  fontPreset: FontPresetId;
  announcement: AnnouncementBar;
}

export interface CartItem {
  productId: string;
  variantId: string;
  qty: number;
}

export interface AuditEntry {
  id: string;
  action: string;
  entity: string;
  detail: string;
  by: string;
  at: string;
}

export interface AppState {
  currencies: CurrencyConfig[];
  selectedCurrency: CurrencyCode;
  units: Unit[];
  inventoryItems: InventoryItem[];
  stockMovements: StockMovement[];
  categories: Category[];
  products: Product[];
  directOffers: DirectOffer[];
  coupons: Coupon[];
  paymentAccounts: PaymentAccount[];
  shippingCities: ShippingCity[];
  orders: Order[];
  refunds: RefundRecord[];
  suppliers: Supplier[];
  purchaseInvoices: PurchaseInvoice[];
  supplierPayments: SupplierPayment[];
  expenseCategories: ExpenseCategory[];
  expenses: Expense[];
  banners: Banner[];
  homeSections: HomeSection[];
  cmsPages: CmsPage[];
  recipeCategories: RecipeCategory[];
  recipes: Recipe[];
  users: AdminUser[];
  activeUserId: string;
  settings: StoreSettings;
  cart: CartItem[];
  auditLog: AuditEntry[];
}
