import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  BarChart3,
  BookOpenCheck,
  Boxes,
  CreditCard,
  LayoutDashboard,
  Package,
  Settings,
  ShoppingBag,
  Store,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { ToastStack } from '../ui/Primitives';
import type { PermissionKey } from '../../types';

const NAV_ITEMS: Array<{
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  permission?: PermissionKey;
  end?: boolean;
}> = [
  { to: '/admin', label: 'لوحة التشغيل', icon: LayoutDashboard, end: true, permission: 'dashboard.view' },
  { to: '/admin/orders', label: 'الطلبات', icon: ShoppingBag, permission: 'orders.view' },
  { to: '/admin/payments', label: 'المدفوعات والاسترداد', icon: CreditCard, permission: 'payments.verify' },
  { to: '/admin/inventory', label: 'المخزون والوحدات', icon: Boxes, permission: 'inventory.view' },
  { to: '/admin/products', label: 'المنتجات والبكجات والـ BOM', icon: Package, permission: 'products.manage' },
  { to: '/admin/suppliers', label: 'الموردون والمصاريف', icon: Wallet, permission: 'suppliers.manage' },
  { to: '/admin/content', label: 'المحتوى والوصفات', icon: BookOpenCheck, permission: 'content.manage' },
  { to: '/admin/reports', label: 'التقارير والمالية', icon: BarChart3, permission: 'reports.view' },
  { to: '/admin/settings', label: 'الإعدادات والصلاحيات', icon: Settings, permission: 'settings.manage' },
];

export const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { state, activeUser, hasPermission, setActiveUser, toasts, dismissToast } = useAppStore();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const location = useLocation();

  const visibleNav = NAV_ITEMS.filter((item) => {
    if (!item.permission) return true;
    if (item.to === '/admin/content') {
      return hasPermission('content.manage') || hasPermission('recipes.manage');
    }
    if (item.to === '/admin/suppliers') {
      return hasPermission('suppliers.manage') || hasPermission('expenses.manage');
    }
    if (item.to === '/admin/settings') {
      return hasPermission('settings.manage') || hasPermission('users.manage');
    }
    return hasPermission(item.permission);
  });

  const pendingOrdersCount = state.orders.filter((o) => o.status === 'new_pending_payment').length;
  const pendingRecipesCount = state.recipes.filter((r) => r.status === 'pending_review').length;
  const userInitial = activeUser.name.trim().charAt(0) || 'أ';

  const getBadge = (to: string) =>
    to === '/admin/orders' && pendingOrdersCount > 0
      ? pendingOrdersCount
      : to === '/admin/content' && pendingRecipesCount > 0
        ? pendingRecipesCount
        : 0;

  return (
    <div className="min-h-screen bg-[#ECEEE9] text-[#0F2749] flex pb-24 lg:pb-0">
      {/* Desktop: Approved Circular Icon Rail ONLY (Zero wide drawer!) */}
      <aside className="hidden lg:flex flex-col items-center justify-between py-6 px-4 shrink-0 sticky top-0 h-screen z-30">
        <Link
          to="/admin"
          title="أفلابن — لوحة التشغيل"
          className="w-11 h-11 rounded-full bg-[#0F2749] shadow-[0_6px_18px_rgba(15,39,73,0.22)] flex items-center justify-center hover:scale-105 transition"
        >
          <span className="text-white font-black text-base leading-none">أ</span>
        </Link>

        <nav className="flex flex-col items-center gap-2.5 my-auto" aria-label="قائمة الإدارة">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = item.end
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to);
            const badge = getBadge(item.to);
            return (
              <div key={item.to} className="relative group">
                <NavLink
                  to={item.to}
                  className={`relative w-11 h-11 rounded-full flex items-center justify-center transition ${
                    active
                      ? 'bg-[#0F2749] text-white shadow-[0_8px_20px_rgba(15,39,73,0.26)]'
                      : 'bg-white text-[#0F2749]/72 shadow-[0_2px_10px_rgba(15,39,73,0.055)] hover:text-[#0F2749] hover:scale-105'
                  }`}
                  aria-label={item.label}
                >
                  <Icon className="w-[18px] h-[18px]" strokeWidth={1.85} />
                  {badge > 0 && (
                    <span className="absolute -top-0.5 -left-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#530600] text-white text-[9.5px] font-bold flex items-center justify-center tabular-nums ring-2 ring-[#ECEEE9]">
                      {badge}
                    </span>
                  )}
                </NavLink>
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 translate-x-1 group-hover:translate-x-0 transition absolute right-14 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-[#0F2749] text-white text-xs font-semibold px-3 py-1.5 shadow-lg z-40">
                  {item.label}
                </span>
              </div>
            );
          })}
        </nav>

        <div className="flex flex-col items-center gap-2.5 relative">
          <div className="relative group">
            <Link
              to="/"
              className="w-10 h-10 rounded-full bg-white text-[#0F2749]/75 shadow-[0_2px_10px_rgba(15,39,73,0.05)] hover:text-[#0F2749] flex items-center justify-center transition"
              aria-label="واجهة المتجر"
            >
              <Store className="w-4 h-4" />
            </Link>
            <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition absolute right-13 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-[#0F2749] text-white text-xs font-semibold px-3 py-1.5 shadow-lg z-40">
              عرض المتجر
            </span>
          </div>

          <button
            type="button"
            onClick={() => setUserMenuOpen((v) => !v)}
            className="w-11 h-11 rounded-full bg-[#E0EBF1] border-2 border-white shadow-md text-[#0F2749] font-bold text-sm flex items-center justify-center hover:ring-2 hover:ring-[#0F2749]/25 transition cursor-pointer"
            title={`${activeUser.name} — ${activeUser.roleTitle}`}
          >
            {userInitial}
          </button>

          <AnimatePresence>
            {userMenuOpen && (
              <motion.div
                initial={{ opacity: 0, x: 8, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 8, scale: 0.96 }}
                className="absolute right-14 bottom-0 w-64 bg-white rounded-3xl shadow-2xl border border-[#0F2749]/10 p-3.5 z-50 space-y-2.5"
              >
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#0F2749]/55 px-1">
                  <UserCheck className="w-3.5 h-3.5" />
                  تبديل المستخدم (تجربة الصلاحيات)
                </div>
                {state.users.map((u) => {
                  const picked = u.id === activeUser.id;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        setActiveUser(u.id);
                        setUserMenuOpen(false);
                      }}
                      className={`w-full text-right rounded-2xl px-3 py-2.5 transition cursor-pointer ${
                        picked
                          ? 'bg-[#0F2749] text-white'
                          : 'bg-[#FAF8F2] text-[#0F2749] hover:bg-[#E0EBF1]/60'
                      }`}
                    >
                      <div className="text-xs font-bold">{u.name}</div>
                      <div className={`text-[10.5px] mt-0.5 ${picked ? 'text-[#E0EBF1]' : 'text-[#0F2749]/55'}`}>
                        {u.roleTitle}
                      </div>
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Minimal Top Bar (Matches circular icon rail identity!) */}
        <header className="lg:hidden sticky top-0 z-30 bg-[#ECEEE9]/92 backdrop-blur border-b border-[#0F2749]/8 px-4 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Link
              to="/admin"
              className="w-9 h-9 rounded-full bg-[#0F2749] text-white font-black text-sm flex items-center justify-center shadow-sm"
              aria-label="لوحة التشغيل"
            >
              أ
            </Link>
            <img src="./brand/logo-navy.png" alt="أفلابن" className="h-6 w-auto object-contain" />
          </div>

          <div className="flex items-center gap-2 relative">
            <Link
              to="/"
              className="w-9 h-9 rounded-full bg-white text-[#0F2749] shadow-sm flex items-center justify-center"
              aria-label="واجهة المتجر"
            >
              <Store className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => setUserMenuOpen((v) => !v)}
              className="w-9 h-9 rounded-full bg-[#E0EBF1] border-2 border-white shadow-sm text-[#0F2749] font-bold text-xs flex items-center justify-center cursor-pointer"
              aria-label="تبديل المستخدم"
            >
              {userInitial}
            </button>

            <AnimatePresence>
              {userMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  className="absolute left-0 top-12 w-60 bg-white rounded-3xl shadow-2xl border border-[#0F2749]/10 p-3 z-50 space-y-2"
                >
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#0F2749]/55 px-1">
                    <UserCheck className="w-3.5 h-3.5" />
                    تبديل المستخدم
                  </div>
                  {state.users.map((u) => {
                    const picked = u.id === activeUser.id;
                    return (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => {
                          setActiveUser(u.id);
                          setUserMenuOpen(false);
                        }}
                        className={`w-full text-right rounded-2xl px-3 py-2 transition cursor-pointer ${
                          picked
                            ? 'bg-[#0F2749] text-white'
                            : 'bg-[#FAF8F2] text-[#0F2749]'
                        }`}
                      >
                        <div className="text-xs font-bold">{u.name}</div>
                        <div className={`text-[10.5px] ${picked ? 'text-[#E0EBF1]' : 'text-[#0F2749]/55'}`}>
                          {u.roleTitle}
                        </div>
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-7 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile: Matching Floating Horizontal Circular Icon Bar! */}
      <nav
        aria-label="تنقل الإدارة للجوال"
        className="lg:hidden fixed bottom-4 inset-x-3 z-40 flex justify-center"
      >
        <div className="max-w-full overflow-x-auto no-scrollbar bg-white/92 backdrop-blur-md border border-[#0F2749]/10 shadow-[0_12px_30px_rgba(15,39,73,0.16)] rounded-full p-1.5 flex items-center gap-1.5">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = item.end
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to);
            const badge = getBadge(item.to);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                aria-label={item.label}
                title={item.label}
                className={`relative shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition ${
                  active
                    ? 'bg-[#0F2749] text-white shadow-md scale-105'
                    : 'bg-[#FAF8F2] text-[#0F2749]/72 hover:text-[#0F2749]'
                }`}
              >
                <Icon className="w-[18px] h-[18px]" strokeWidth={1.85} />
                {badge > 0 && (
                  <span className="absolute -top-0.5 -left-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#530600] text-white text-[9px] font-bold flex items-center justify-center tabular-nums ring-2 ring-white">
                    {badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};
