import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  ChevronLeft,
  Home,
  LayoutDashboard,
  ShoppingBag,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { CartDrawer } from './CartDrawer';
import { ToastStack } from '../ui/Primitives';

export const StoreLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    state,
    cartCount,
    cartPulse,
    setCartOpen,
    setSelectedCurrency,
    toasts,
    dismissToast,
  } = useAppStore();
  const location = useLocation();
  const [showAddedBubble, setShowAddedBubble] = useState(false);

  useEffect(() => {
    if (cartPulse === 0) return;
    setShowAddedBubble(true);
    const t = setTimeout(() => setShowAddedBubble(false), 1200);
    return () => clearTimeout(t);
  }, [cartPulse]);

  const enabledCurrencies = state.currencies.filter((c) => c.enabled);
  const { announcement, recipesSectionEnabled } = state.settings;
  const footerPages = state.cmsPages.filter((p) => p.active && p.showInFooter);

  const isHomeActive =
    location.pathname === '/' ||
    location.pathname.startsWith('/shop') ||
    location.pathname.startsWith('/category') ||
    location.pathname.startsWith('/offers') ||
    location.pathname.startsWith('/product');
  const isRecipesActive = location.pathname.startsWith('/recipes');

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F2] text-[#0F2749] pb-28">
      {/* Announcement Bar (clean solid navy — zero pattern) */}
      {announcement.enabled && announcement.text && (
        <div className="bg-[#0F2749] text-white text-xs sm:text-[13px] py-2 px-4 text-center">
          {announcement.linkUrl ? (
            <Link
              to={announcement.linkUrl}
              className="inline-flex items-center justify-center gap-1.5 hover:text-[#E0EBF1] transition font-medium"
            >
              <span>{announcement.text}</span>
              <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
            </Link>
          ) : (
            <span className="font-medium">{announcement.text}</span>
          )}
        </div>
      )}

      {/* Minimal Top Bar — NO cart button here (cart moved beside Home in floating pill) */}
      <header className="sticky top-0 z-40 bg-[#FAF8F2]/92 backdrop-blur-md border-b border-[#0F2749]/6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-[70px] flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-3 shrink-0" aria-label="أفلابن">
            <img
              src="./brand/logo-navy.png"
              alt="أفلابن"
              className="h-7 sm:h-8 w-auto object-contain"
            />
          </Link>

          <div className="flex items-center gap-2 shrink-0">
            {enabledCurrencies.length > 1 && (
              <div className="flex items-center bg-white shadow-[0_2px_10px_rgba(15,39,73,0.04)] border border-[#0F2749]/8 rounded-full p-0.5 text-[11px] font-bold">
                {enabledCurrencies.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => setSelectedCurrency(c.code)}
                    className={`px-2.5 py-1 rounded-full transition cursor-pointer ${
                      state.selectedCurrency === c.code
                        ? 'bg-[#0F2749] text-white'
                        : 'text-[#0F2749]/55 hover:text-[#0F2749]'
                    }`}
                  >
                    {c.code}
                  </button>
                ))}
              </div>
            )}

            <Link
              to="/admin"
              className="hidden sm:inline-flex h-10 px-4 rounded-full bg-white shadow-[0_2px_10px_rgba(15,39,73,0.05)] border border-[#0F2749]/8 text-[#0F2749] text-xs font-bold items-center gap-1.5 hover:bg-[#0F2749] hover:text-white transition"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>الإدارة</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Clean Solid Navy Footer — zero pattern, no font credit */}
      <footer className="mt-20 bg-[#0F2749] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-14 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-4">
            <img
              src="./brand/logo-white.png"
              alt="أفلابن"
              className="h-9 w-auto object-contain"
            />
            <p className="text-sm text-[#E0EBF1]/85 max-w-md leading-relaxed">
              {state.settings.tagline} — محاصيل قهوة مختصة تُباع حبوباً كاملة طازجة، ماتشا يابانية،
              مجات وأدوات تحضير منزلية، وبكجات مختارة تصلك في حضرموت وعدن.
            </p>
            <p className="text-xs text-[#E0EBF1]/60">{state.settings.addressText}</p>
          </div>

          <div>
            <h4 className="text-sm font-bold mb-3 text-[#E0EBF1]">روابط سريعة</h4>
            <ul className="space-y-2 text-sm text-white/80">
              <li><Link to="/" className="hover:text-white transition">الرئيسية</Link></li>
              {recipesSectionEnabled && (
                <li><Link to="/recipes" className="hover:text-white transition">وصفات أفلابن</Link></li>
              )}
              <li><Link to="/admin" className="hover:text-white transition">لوحة الإدارة</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold mb-3 text-[#E0EBF1]">معلومات أفلابن</h4>
            <ul className="space-y-2 text-sm text-white/80">
              {footerPages.map((p) => (
                <li key={p.id}>
                  <Link to={`/p/${p.slug}`} className="hover:text-white transition">
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 px-4 text-center text-xs text-[#E0EBF1]/65">
          © {new Date().getFullYear()} {state.settings.storeName} — جميع الحقوق محفوظة
        </div>
      </footer>

      {/* Signature Dark Navy Floating Pill Bottom Nav — Interactive Cart Right Beside Home */}
      <nav
        aria-label="التنقل السريع"
        className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40"
      >
        <div className="bg-[#0F2749] rounded-full p-1.5 shadow-[0_14px_34px_rgba(15,39,73,0.34)] flex items-center gap-1.5 border border-white/10">
          {/* Home */}
          <Link
            to="/"
            className={`relative isolate h-11 rounded-full flex items-center justify-center gap-2 transition cursor-pointer ${
              isHomeActive
                ? 'text-[#0F2749] px-5 font-bold text-sm'
                : 'w-11 text-white/80 hover:text-white hover:bg-white/10'
            }`}
            aria-label="الرئيسية"
          >
            {isHomeActive && (
              <motion.span
                layoutId="bottom-pill-active"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                className="absolute inset-0 bg-white rounded-full z-0"
              />
            )}
            <Home className="relative z-10 w-[18px] h-[18px] shrink-0" strokeWidth={2} />
            {isHomeActive && <span className="relative z-10">الرئيسية</span>}
          </Link>

          {/* Interactive Cart Right Beside Home */}
          <motion.button
            key={`cart-${cartPulse}`}
            type="button"
            onClick={() => setCartOpen(true)}
            initial={cartPulse > 0 ? { scale: 1.24 } : false}
            animate={{ scale: 1 }}
            whileTap={{ scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 520, damping: 18 }}
            className={`relative h-11 rounded-full flex items-center justify-center gap-1.5 transition cursor-pointer ${
              cartCount > 0
                ? 'bg-[#E0EBF1] text-[#0F2749] px-4 font-bold text-xs shadow-sm'
                : 'w-11 text-white/85 hover:text-white hover:bg-white/10'
            }`}
            aria-label="السلة"
          >
            {/* Floating +1 micro-pop bubble on item add */}
            <AnimatePresence>
              {showAddedBubble && (
                <motion.span
                  initial={{ opacity: 0, y: 6, scale: 0.6 }}
                  animate={{ opacity: 1, y: -34, scale: 1 }}
                  exit={{ opacity: 0, y: -48, scale: 0.85 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                  className="pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#0F2749] text-white text-[11px] font-bold px-2.5 py-0.5 shadow-lg border border-white/20"
                >
                  تمت الإضافة
                </motion.span>
              )}
            </AnimatePresence>

            {/* Pulse ring */}
            <AnimatePresence>
              {showAddedBubble && (
                <motion.span
                  initial={{ opacity: 0.7, scale: 0.9 }}
                  animate={{ opacity: 0, scale: 1.75 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6 }}
                  className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#E0EBF1]"
                />
              )}
            </AnimatePresence>

            <ShoppingBag className="w-[18px] h-[18px] shrink-0" strokeWidth={2} />
            {cartCount > 0 && (
              <motion.span
                key={cartCount}
                initial={{ scale: 0.5 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                className="tabular-nums font-black text-xs"
              >
                {cartCount}
              </motion.span>
            )}
          </motion.button>

          {/* Recipes */}
          {recipesSectionEnabled && (
            <Link
              to="/recipes"
              className={`relative isolate h-11 rounded-full flex items-center justify-center gap-2 transition ${
                isRecipesActive
                  ? 'text-[#0F2749] px-5 font-bold text-sm'
                  : 'w-11 text-white/80 hover:text-white hover:bg-white/10'
              }`}
              aria-label="وصفات أفلابن"
            >
              {isRecipesActive && (
                <motion.span
                  layoutId="bottom-pill-active"
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  className="absolute inset-0 bg-white rounded-full z-0"
                />
              )}
              <BookOpen className="relative z-10 w-[18px] h-[18px] shrink-0" strokeWidth={1.9} />
              {isRecipesActive && <span className="relative z-10">الوصفات</span>}
            </Link>
          )}

          {/* Admin */}
          <Link
            to="/admin"
            className="w-11 h-11 rounded-full text-white/80 hover:text-white hover:bg-white/10 flex items-center justify-center transition"
            aria-label="لوحة الإدارة"
            title="لوحة الإدارة"
          >
            <LayoutDashboard className="w-[18px] h-[18px]" strokeWidth={1.9} />
          </Link>
        </div>
      </nav>

      <CartDrawer />
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};
