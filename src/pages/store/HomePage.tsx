import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Clock,
  LayoutGrid,
  Percent,
  Search,
  SlidersHorizontal,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { formatSARAs, isDateInRange, todayISO } from '../../lib/money';
import { getActiveDirectOffers, getBestDirectOfferForProduct } from '../../lib/discounts';
import { getVariantAvailableUnits } from '../../lib/bom';
import { ProductCard } from '../../components/store/ProductCard';
import { EmptyState } from '../../components/ui/Primitives';
import type { Banner } from '../../types';

const HeroCarousel: React.FC = () => {
  const { state } = useAppStore();
  const today = todayISO();
  const activeBanners = [...state.banners]
    .filter((b) => b.active && isDateInRange(today, b.startDate, b.endDate))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (activeBanners.length <= 1 || paused) return;
    const t = setInterval(() => {
      setIndex((i) => (i + 1) % activeBanners.length);
    }, 5500);
    return () => clearInterval(t);
  }, [activeBanners.length, paused]);

  if (activeBanners.length === 0) return null;
  const current = activeBanners[index % activeBanners.length];
  const linkedProduct = current.linkedProductId
    ? state.products.find((p) => p.id === current.linkedProductId && p.active)
    : undefined;

  const isLightBanner = current.image.includes('matcha') || current.image.includes('shipping');

  const slideInner = (banner: Banner) => (
    <div
      className={`relative w-full aspect-[18/7] rounded-[24px] sm:rounded-[28px] overflow-hidden border border-[#0F2749]/8 shadow-[0_8px_28px_rgba(15,39,73,0.06)] ${
        linkedProduct ? 'cursor-pointer group' : 'cursor-default select-none'
      }`}
    >
      <motion.img
        key={banner.id}
        src={banner.image}
        alt={banner.title}
        initial={{ scale: 1.04 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className={`w-full h-full object-cover object-center transition duration-500 ${
          linkedProduct ? 'group-hover:scale-[1.02]' : ''
        }`}
      />
      <div className="absolute inset-0 flex items-center">
        <div className="w-full sm:w-[60%] lg:w-[54%] px-6 sm:px-10 lg:px-14 py-6 text-right">
          {banner.badgeText && (
            <motion.span
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 }}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold mb-2.5 ${
                isLightBanner
                  ? 'bg-[#0F2749] text-white'
                  : 'bg-[#E0EBF1]/95 text-[#0F2749]'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              {banner.badgeText}
            </motion.span>
          )}
          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className={`text-lg sm:text-2xl lg:text-3xl font-bold leading-snug ${
              isLightBanner ? 'text-[#0F2749]' : 'text-white'
            }`}
          >
            {banner.title}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className={`text-xs sm:text-sm mt-2 leading-relaxed max-w-md line-clamp-2 ${
              isLightBanner ? 'text-[#0F2749]/80' : 'text-[#E0EBF1]/90'
            }`}
          >
            {banner.subtitle}
          </motion.p>
          {linkedProduct && (
            <motion.span
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.26 }}
              className={`mt-4 inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs sm:text-sm font-bold shadow-sm transition ${
                isLightBanner
                  ? 'bg-[#0F2749] text-white group-hover:bg-[#1C3B67]'
                  : 'bg-white text-[#0F2749] group-hover:bg-[#E0EBF1]'
              }`}
            >
              <span>{banner.ctaLabel || 'تسوّق المنتج الآن'}</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </motion.span>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
        >
          {linkedProduct ? (
            <Link to={`/product/${linkedProduct.slug}`} className="block">
              {slideInner(current)}
            </Link>
          ) : (
            <div>{slideInner(current)}</div>
          )}
        </motion.div>
      </AnimatePresence>

      {activeBanners.length > 1 && (
        <>
          <button
            type="button"
            onClick={() =>
              setIndex((i) => (i - 1 + activeBanners.length) % activeBanners.length)
            }
            className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 backdrop-blur border border-[#0F2749]/10 items-center justify-center text-[#0F2749] hover:bg-white shadow cursor-pointer transition hover:scale-105 active:scale-95"
            aria-label="البنر السابق"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIndex((i) => (i + 1) % activeBanners.length)}
            className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 backdrop-blur border border-[#0F2749]/10 items-center justify-center text-[#0F2749] hover:bg-white shadow cursor-pointer transition hover:scale-105 active:scale-95"
            aria-label="البنر التالي"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center justify-center gap-1.5 mt-3">
            {activeBanners.map((b, i) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setIndex(i)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  i === index % activeBanners.length
                    ? 'w-7 bg-[#0F2749]'
                    : 'w-1.5 bg-[#0F2749]/20 hover:bg-[#0F2749]/40'
                }`}
                aria-label={`عرض البنر ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export const HomePage: React.FC = () => {
  const { state } = useAppStore();
  const [selectedTab, setSelectedTab] = useState<string>('all'); // 'all' | 'offers' | categoryId
  const [query, setQuery] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [onlyOffers, setOnlyOffers] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc'>('featured');

  const today = todayISO();
  const visibleSections = [...state.homeSections]
    .filter((s) => s.visible && s.id !== 'categories' && s.id !== 'story')
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const activeCategories = [...state.categories]
    .filter((c) => c.active)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const activeOffers = getActiveDirectOffers(state.directOffers, today);
  const activeProducts = state.products.filter((p) => p.active);

  const isDiscounted = (p: (typeof activeProducts)[number]) =>
    p.variants.some((v) => {
      const { discountSAR } = getBestDirectOfferForProduct(p, v, activeOffers, today);
      return discountSAR > 0 || (v.compareAtPriceSAR && v.compareAtPriceSAR > v.priceSAR);
    });

  const discountedProducts = activeProducts.filter(isDiscounted);
  const bestSellers = activeProducts.filter((p) => p.bestSeller);
  const bundles = activeProducts.filter((p) => p.isBundle);
  const latestRecipes = state.recipes.filter((r) => r.status === 'published').slice(0, 3);

  const isFiltering =
    selectedTab !== 'all' || query.trim() !== '' || onlyInStock || onlyOffers || sortBy !== 'featured';

  const focusTab = (tab: string) => {
    setSelectedTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = activeProducts;

    if (selectedTab === 'offers') {
      list = list.filter(isDiscounted);
    } else if (selectedTab !== 'all') {
      list = list.filter((p) => p.categoryId === selectedTab);
    }

    if (onlyOffers) list = list.filter(isDiscounted);
    if (onlyInStock) {
      list = list.filter((p) =>
        p.variants.some((v) => getVariantAvailableUnits(v, state.inventoryItems, state.units) > 0)
      );
    }
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.metaTags.some((t) => t.toLowerCase().includes(q))
      );
    }

    if (sortBy === 'price_asc') {
      list = [...list].sort(
        (a, b) => (a.variants[0]?.priceSAR ?? 0) - (b.variants[0]?.priceSAR ?? 0)
      );
    } else if (sortBy === 'price_desc') {
      list = [...list].sort(
        (a, b) => (b.variants[0]?.priceSAR ?? 0) - (a.variants[0]?.priceSAR ?? 0)
      );
    }
    return list;
  }, [activeProducts, selectedTab, onlyOffers, onlyInStock, query, sortBy, state.inventoryItems, state.units, activeOffers]);

  const activeCategoryObj = activeCategories.find((c) => c.id === selectedTab);
  const fs = state.settings.freeShipping;
  const campaignActive = fs.campaignEnabled && isDateInRange(today, fs.campaignStart, fs.campaignEnd);

  const renderSection = (sectionId: string, title: string, subtitle?: string) => {
    switch (sectionId) {
      case 'hero':
        return (
          <motion.section
            key={sectionId}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="max-w-7xl mx-auto px-4 sm:px-6 mt-2"
          >
            <HeroCarousel />
          </motion.section>
        );

      case 'offers':
        if (discountedProducts.length === 0) return null;
        return (
          <motion.section
            key={sectionId}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.38 }}
            className="mt-12 sm:mt-14 py-10 sm:py-12 bg-[#F2EEE2]/70 border-y border-[#0F2749]/6"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="flex items-end justify-between gap-3 mb-6">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#530600]/10 text-[#530600] px-2.5 py-0.5 text-[11px] font-bold mb-1.5">
                    <Percent className="w-3 h-3" />
                    عروض مفعّلة
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#0F2749]">{title}</h2>
                  {subtitle && <p className="text-xs sm:text-sm text-[#0F2749]/60 mt-0.5">{subtitle}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => focusTab('offers')}
                  className="text-xs sm:text-sm font-bold text-[#0F2749] hover:text-[#1C3B67] inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  الكل
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
              </div>

              {(campaignActive || fs.minOrderEnabled) && (
                <div className="mb-5 rounded-2xl bg-[#0F2749] text-white px-4 py-3 flex items-center gap-3 text-xs sm:text-sm">
                  <Truck className="w-4 h-4 text-[#E0EBF1] shrink-0" />
                  <span>
                    {campaignActive
                      ? `${fs.campaignLabel} — سارية حتى ${fs.campaignEnd}`
                      : `شحن مجاني تلقائياً للطلبات فوق ${formatSARAs(fs.minOrderSAR, state.currencies, state.selectedCurrency)}`}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-5">
                {discountedProducts.slice(0, 4).map((p, i) => (
                  <ProductCard key={p.id} product={p} index={i} />
                ))}
              </div>
            </div>
          </motion.section>
        );

      case 'bestsellers':
        return (
          <motion.section
            key={sectionId}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.38 }}
            className="max-w-7xl mx-auto px-4 sm:px-6 mt-12 sm:mt-16"
          >
            <div className="flex items-end justify-between gap-3 mb-5">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#0F2749]">{title}</h2>
                {subtitle && <p className="text-xs sm:text-sm text-[#0F2749]/60 mt-0.5">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={() => focusTab('cat-coffee')}
                className="text-xs sm:text-sm font-bold text-[#0F2749] inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                المحاصيل <ArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-5">
              {bestSellers.slice(0, 4).map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          </motion.section>
        );

      case 'bundles':
        return (
          <motion.section
            key={sectionId}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.38 }}
            className="max-w-7xl mx-auto px-4 sm:px-6 mt-12 sm:mt-16"
          >
            <div className="flex items-end justify-between gap-3 mb-5">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#0F2749]">{title}</h2>
                {subtitle && <p className="text-xs sm:text-sm text-[#0F2749]/60 mt-0.5">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={() => focusTab('cat-bundles')}
                className="text-xs sm:text-sm font-bold text-[#0F2749] inline-flex items-center gap-1 shrink-0 cursor-pointer"
              >
                الكل <ArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-5">
              {bundles.slice(0, 3).map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          </motion.section>
        );

      case 'recipes':
        if (!state.settings.recipesSectionEnabled || latestRecipes.length === 0) return null;
        return (
          <motion.section
            key={sectionId}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.38 }}
            className="max-w-7xl mx-auto px-4 sm:px-6 mt-12 sm:mt-16"
          >
            <div className="flex items-end justify-between gap-3 mb-5">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#0F2749]">{title}</h2>
                {subtitle && <p className="text-xs sm:text-sm text-[#0F2749]/60 mt-0.5">{subtitle}</p>}
              </div>
              <Link
                to="/recipes"
                className="text-xs sm:text-sm font-bold text-[#0F2749] inline-flex items-center gap-1 shrink-0"
              >
                كل الوصفات <ArrowLeft className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
              {latestRecipes.map((r) => (
                <motion.div key={r.id} whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
                  <Link
                    to={`/recipes/${r.slug}`}
                    className="group block bg-white rounded-[26px] overflow-hidden border border-[#0F2749]/6 shadow-[0_6px_22px_rgba(15,39,73,0.035)] hover:shadow-md transition"
                  >
                    <div className="aspect-[16/11] overflow-hidden bg-[#F2EEE2]">
                      <img
                        src={r.image}
                        alt={r.title}
                        className="w-full h-full object-cover group-hover:scale-[1.04] transition duration-400"
                      />
                    </div>
                    <div className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className={`text-[10.5px] font-bold px-2.5 py-0.5 rounded-full ${
                            r.source === 'official'
                              ? 'bg-[#0F2749] text-white'
                              : 'bg-[#E0EBF1] text-[#0F2749]'
                          }`}
                        >
                          {r.source === 'official' ? 'وصفة رسمية' : 'وصفة زائر'}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#0F2749]/55">
                          <Clock className="w-3 h-3" />
                          {r.prepTime}
                        </span>
                      </div>
                      <h3 className="font-bold text-[#0F2749] text-sm sm:text-base line-clamp-1">
                        {r.title}
                      </h3>
                      <p className="text-xs text-[#0F2749]/55 mt-1">بإعداد: {r.authorName}</p>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </motion.section>
        );

      default:
        return null;
    }
  };

  return (
    <div className="pt-5 sm:pt-6">
      {/* Top Unified Search + Category Tiles (No headline text above!) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5 mb-6">
        {/* Pill Search Bar + Circular Dark Navy Filter Button */}
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#0F2749]/40 absolute right-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن محصول، ماتشا، مج، أداة أو بكج..."
              className="w-full h-12 rounded-full bg-white shadow-[0_4px_18px_rgba(15,39,73,0.04)] border border-[#0F2749]/8 pr-11 pl-10 text-sm text-[#0F2749] placeholder:text-[#0F2749]/40 focus:outline-none focus:ring-2 focus:ring-[#0F2749]/15 transition"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0F2749]/45 hover:text-[#0F2749] cursor-pointer"
                aria-label="مسح البحث"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => setFiltersOpen((v) => !v)}
            className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 shadow-[0_6px_18px_rgba(15,39,73,0.18)] transition cursor-pointer ${
              filtersOpen || onlyInStock || onlyOffers || sortBy !== 'featured'
                ? 'bg-[#1C3B67] text-white'
                : 'bg-[#0F2749] text-white hover:bg-[#1C3B67]'
            }`}
            aria-label="تصفية وترتيب"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </motion.button>
        </div>

        {/* Expandable Filter Chips */}
        <AnimatePresence>
          {filtersOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="overflow-hidden"
            >
              <div className="bg-white rounded-2xl border border-[#0F2749]/8 p-3.5 flex flex-wrap items-center gap-2.5 shadow-sm">
                <button
                  type="button"
                  onClick={() => setOnlyOffers((v) => !v)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                    onlyOffers
                      ? 'bg-[#530600] text-white border-[#530600]'
                      : 'bg-[#FAF8F2] text-[#0F2749]/75 border-[#0F2749]/10'
                  }`}
                >
                  التخفيضات فقط
                </button>
                <button
                  type="button"
                  onClick={() => setOnlyInStock((v) => !v)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                    onlyInStock
                      ? 'bg-[#0F2749] text-white border-[#0F2749]'
                      : 'bg-[#FAF8F2] text-[#0F2749]/75 border-[#0F2749]/10'
                  }`}
                >
                  المتوفر فقط
                </button>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="rounded-full bg-[#FAF8F2] border border-[#0F2749]/10 px-3.5 py-1.5 text-xs font-bold text-[#0F2749] focus:outline-none cursor-pointer"
                >
                  <option value="featured">الترتيب: المختارات</option>
                  <option value="price_asc">السعر: الأقل أولاً</option>
                  <option value="price_desc">السعر: الأعلى أولاً</option>
                </select>
                {isFiltering && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTab('all');
                      setQuery('');
                      setOnlyInStock(false);
                      setOnlyOffers(false);
                      setSortBy('featured');
                    }}
                    className="mr-auto text-xs font-bold text-[#530600] cursor-pointer"
                  >
                    إعادة تعيين
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Square Rounded Category Tiles Row — Animated Focus */}
        <div className="flex gap-3 sm:gap-4 overflow-x-auto no-scrollbar pb-1 pt-1">
          <motion.button
            type="button"
            whileTap={{ scale: 0.93 }}
            onClick={() => setSelectedTab('all')}
            className="flex flex-col items-center gap-2 shrink-0 cursor-pointer group focus:outline-none"
          >
            <div
              className={`w-[68px] h-[68px] sm:w-[78px] sm:h-[78px] rounded-[22px] flex items-center justify-center transition shadow-sm ${
                selectedTab === 'all'
                  ? 'bg-[#0F2749] text-white shadow-[0_8px_20px_rgba(15,39,73,0.22)]'
                  : 'bg-white text-[#0F2749] border border-[#0F2749]/8 group-hover:border-[#0F2749]/30'
              }`}
            >
              <LayoutGrid className="w-6 h-6" strokeWidth={1.8} />
            </div>
            <span
              className={`text-xs font-bold ${
                selectedTab === 'all' ? 'text-[#0F2749]' : 'text-[#0F2749]/60'
              }`}
            >
              الكل
            </span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.93 }}
            onClick={() => setSelectedTab('offers')}
            className="flex flex-col items-center gap-2 shrink-0 cursor-pointer group focus:outline-none"
          >
            <div
              className={`w-[68px] h-[68px] sm:w-[78px] sm:h-[78px] rounded-[22px] flex items-center justify-center transition shadow-sm ${
                selectedTab === 'offers'
                  ? 'bg-[#530600] text-white shadow-[0_8px_20px_rgba(83,6,0,0.22)]'
                  : 'bg-white text-[#530600] border border-[#530600]/15 group-hover:border-[#530600]/40'
              }`}
            >
              <Percent className="w-6 h-6" strokeWidth={2} />
            </div>
            <span
              className={`text-xs font-bold ${
                selectedTab === 'offers' ? 'text-[#530600]' : 'text-[#0F2749]/60'
              }`}
            >
              العروض
            </span>
          </motion.button>

          {activeCategories.map((cat) => {
            const active = selectedTab === cat.id;
            return (
              <motion.button
                key={cat.id}
                type="button"
                whileTap={{ scale: 0.93 }}
                onClick={() => setSelectedTab(cat.id)}
                className="flex flex-col items-center gap-2 shrink-0 cursor-pointer group focus:outline-none"
              >
                <div
                  className={`w-[68px] h-[68px] sm:w-[78px] sm:h-[78px] rounded-[22px] overflow-hidden p-1.5 transition shadow-sm ${
                    active
                      ? 'bg-[#0F2749] ring-2 ring-[#0F2749] ring-offset-2 ring-offset-[#FAF8F2]'
                      : 'bg-white border border-[#0F2749]/6 group-hover:border-[#0F2749]/25'
                  }`}
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover rounded-[16px] bg-[#FAF8F2]"
                  />
                </div>
                <span
                  className={`text-xs font-bold max-w-[78px] text-center truncate ${
                    active ? 'text-[#0F2749]' : 'text-[#0F2749]/60'
                  }`}
                >
                  {cat.name}
                </span>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Smooth Animated Transition between Full Home View & Focused Section View */}
      <AnimatePresence mode="wait">
        {isFiltering ? (
          <motion.section
            key={`view-${selectedTab}-${query}-${onlyOffers}-${onlyInStock}-${sortBy}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-7xl mx-auto px-4 sm:px-6 mt-4 space-y-6"
          >
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#0F2749]">
                  {query.trim()
                    ? `نتائج البحث: «${query.trim()}»`
                    : selectedTab === 'offers'
                      ? 'العروض والتخفيضات'
                      : activeCategoryObj?.name ?? 'المنتجات المصفّاة'}
                </h2>
                <p className="text-xs text-[#0F2749]/55 mt-0.5 tabular-nums">
                  {activeCategoryObj?.description ?? `${filteredProducts.length} منتج`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedTab('all');
                  setQuery('');
                  setOnlyInStock(false);
                  setOnlyOffers(false);
                  setSortBy('featured');
                }}
                className="text-xs font-bold bg-white border border-[#0F2749]/12 text-[#0F2749] px-4 py-2 rounded-full cursor-pointer hover:bg-[#0F2749] hover:text-white transition"
              >
                عرض الكل
              </button>
            </div>

            {selectedTab === 'offers' && (campaignActive || fs.minOrderEnabled) && (
              <div className="rounded-2xl bg-[#0F2749] text-white px-5 py-3.5 flex items-center gap-3 text-xs sm:text-sm">
                <Truck className="w-4 h-4 text-[#E0EBF1] shrink-0" />
                <span>
                  {campaignActive
                    ? `${fs.campaignLabel} — سارية حتى ${fs.campaignEnd}`
                    : `شحن مجاني تلقائياً للطلبات فوق ${formatSARAs(fs.minOrderSAR, state.currencies, state.selectedCurrency)}`}
                </span>
              </div>
            )}

            {filteredProducts.length === 0 ? (
              <EmptyState
                icon={<Search className="w-6 h-6" />}
                title="لا توجد منتجات مطابقة"
                description="جرّب مسح البحث أو اختيار فئة أخرى"
              />
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
                {filteredProducts.map((p, i) => (
                  <ProductCard key={p.id} product={p} index={i} />
                ))}
              </div>
            )}
          </motion.section>
        ) : (
          <motion.div
            key="view-all"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            {visibleSections.map((s) => renderSection(s.id, s.title, s.subtitle))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
