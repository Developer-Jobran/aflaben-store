import type {
  InventoryItemKind,
  Order,
  OrderStatus,
  PaymentAccountKind,
  PermissionKey,
} from '../types';

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; bg: string; text: string; dot: string }
> = {
  new_pending_payment: {
    label: 'جديد — بانتظار تأكيد التحويل',
    bg: 'bg-[#E0EBF1]',
    text: 'text-[#0F2749]',
    dot: 'bg-[#0F2749]',
  },
  preparing: {
    label: 'مؤكد الدفع — قيد التجهيز',
    bg: 'bg-[#F2EEE2]',
    text: 'text-[#6A4733]',
    dot: 'bg-[#6A4733]',
  },
  ready_shipped: {
    label: 'جاهز / تم الشحن',
    bg: 'bg-[#E8F1EC]',
    text: 'text-[#1F5137]',
    dot: 'bg-[#1F5137]',
  },
  completed: {
    label: 'مكتمل',
    bg: 'bg-[#0F2749]',
    text: 'text-white',
    dot: 'bg-white',
  },
  cancelled: {
    label: 'ملغي',
    bg: 'bg-[#F7EAE9]',
    text: 'text-[#530600]',
    dot: 'bg-[#530600]',
  },
  refunded: {
    label: 'مسترد',
    bg: 'bg-[#F7EAE9]',
    text: 'text-[#530600]',
    dot: 'bg-[#530600]',
  },
};

export const PAYMENT_KIND_LABELS: Record<PaymentAccountKind, string> = {
  bank: 'حساب بنكي',
  wallet: 'محفظة إلكترونية',
  exchange: 'شركة صرافة',
};

export const INVENTORY_KIND_LABELS: Record<InventoryItemKind, string> = {
  raw: 'مادة خام',
  finished: 'منتج جاهز',
  packaging: 'مادة تغليف',
};

export const ALL_PERMISSIONS: Array<{
  key: PermissionKey;
  group: string;
  label: string;
}> = [
  { key: 'dashboard.view', group: 'الرئيسية', label: 'عرض لوحة التشغيل' },
  { key: 'orders.view', group: 'الطلبات', label: 'عرض الطلبات والبحث' },
  { key: 'orders.manage', group: 'الطلبات', label: 'تغيير حالة الطلبات والإلغاء' },
  { key: 'orders.whatsapp', group: 'الطلبات', label: 'إرسال رسائل واتساب للعميل' },
  { key: 'payments.verify', group: 'المدفوعات', label: 'تأكيد أو رفض إيصالات التحويل' },
  { key: 'payments.refund', group: 'المدفوعات', label: 'تنفيذ عمليات الاسترداد' },
  { key: 'inventory.view', group: 'المخزون', label: 'عرض أصناف وحركات المخزون' },
  { key: 'inventory.manage', group: 'المخزون', label: 'فواتير الشراء والتسويات والوحدات' },
  { key: 'products.manage', group: 'المنتجات', label: 'إدارة المنتجات والبكجات والفئات والعروض' },
  { key: 'products.costs_view', group: 'المنتجات', label: 'رؤية تكلفة الوصفة (BOM) وهامش الربح' },
  { key: 'suppliers.manage', group: 'الموردون', label: 'إدارة الموردين ودفعاتهم' },
  { key: 'expenses.manage', group: 'المصاريف', label: 'تسجيل وإدارة المصاريف التشغيلية' },
  { key: 'content.manage', group: 'المحتوى', label: 'إدارة الرئيسية والبنرات والصفحات' },
  { key: 'recipes.manage', group: 'الوصفات', label: 'إدارة وصفات أفلابن ومراجعة الزوار' },
  { key: 'reports.view', group: 'المالية', label: 'عرض صفحة التقارير والمالية والأرباح' },
  { key: 'users.manage', group: 'الإعدادات', label: 'إدارة المستخدمين والصلاحيات' },
  { key: 'settings.manage', group: 'الإعدادات', label: 'تعديل الإعدادات العامة والشحن والدفع' },
];

export type WhatsAppTemplateKey =
  | 'received'
  | 'verified_preparing'
  | 'ready_shipped'
  | 'cancelled';

export const WHATSAPP_TEMPLATES: Array<{
  key: WhatsAppTemplateKey;
  label: string;
}> = [
  { key: 'received', label: 'تأكيد استلام الطلب' },
  { key: 'verified_preparing', label: 'تأكيد التحويل وقيد التجهيز' },
  { key: 'ready_shipped', label: 'جاهز للاستلام / تم الشحن' },
  { key: 'cancelled', label: 'إشعار إلغاء الطلب' },
];

export function buildWhatsAppMessage(order: Order, template: WhatsAppTemplateKey): string {
  const name = order.customerName;
  const ref = order.ref;
  switch (template) {
    case 'received':
      return `أهلاً ${name}،\nشكراً لطلبك من متجر أفلابن.\nتم استلام طلبك رقم: ${ref}\nوجارٍ الآن مراجعة إيصال التحويل وإبلاغك فور التأكيد.\nالمكان: ${order.cityName} — ${order.deliveryOptionLabel}`;
    case 'verified_preparing':
      return `أهلاً ${name}،\nتم تأكيد التحويل لطلبك رقم: ${ref} بنجاح.\nطلبك الآن «قيد التجهيز» بكل عناية، وسنبلغك فور جاهزيته للشحن أو الاستلام.\nفريق أفلابن — البن على أصوله.`;
    case 'ready_shipped':
      return `أهلاً ${name}،\nيسعدنا إبلاغك أن طلبك رقم: ${ref} أصبح «جاهزاً / تم شحنه».\nخيار التسليم: ${order.cityName} — ${order.deliveryOptionLabel}.\nنتمنى لك تجربة قهوة مميزة مع أفلابن.`;
    case 'cancelled':
      return `أهلاً ${name}،\nنحيطك علماً بأنه تم إلغاء الطلب رقم: ${ref}${order.cancelReason ? `، السبب: ${order.cancelReason}` : ''}.\nإذا كان لديك أي استفسار يسعدنا تواصلك معنا.`;
  }
}

export function buildWhatsAppUrl(phone: string, text: string): string {
  const cleaned = phone.replace(/[^\d]/g, '');
  const intl = cleaned.startsWith('0')
    ? `967${cleaned.slice(1)}`
    : cleaned.startsWith('967') || cleaned.startsWith('966')
      ? cleaned
      : `967${cleaned}`;
  return `https://wa.me/${intl}?text=${encodeURIComponent(text)}`;
}
