import React, { useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { ProductCard } from '../../components/store/ProductCard';
import { getBestDirectOfferForProduct } from '../../lib/discounts';
import { getVariantAvailableUnits } from '../../lib/bom';
import { EmptyState } from '../../components/ui/Primitives';

export const ShopPage: React.FC = () => {
  const { state } = useAppStore();
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [onlyOffers, setOnlyOffers] = useState(false);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc'>('featured');

  const activeCategories = [...state.categories]
    .filter((c) => c.active)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const selectedCategory = slug
    ? activeCategories.find((c) => c.slug === slug)
    : undefined;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = state.products.filter((p) => p.active);

    if (selectedCategory) {
      list = list.filter((p) => p.categoryId === selectedCategory.id);
    }
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.metaTags.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (onlyOffers) {
      list = list.filter((p) =>
        p.variants.some((v) => {
          const { discountSAR } = getBestDirectOfferForProduct(p, v, state.directOffers);
          return discountSAR > 0 || (v.compareAtPriceSAR && v.compareAtPriceSAR > v.priceSAR);
        })
      );
    }
    if (onlyInStock) {
      list = list.filter((p) =>
        p.variants.some((v) => getVariantAvailableUnits(v, state.inventoryItems, state.units) > 0)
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
  }, [state.products, state.directOffers, state.inventoryItems, state.units, selectedCategory, query, onlyOffers, onlyInStock, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F2749]">
          {selectedCategory ? selectedCategory.name : 'المتجر'}
        </h1>
        <p className="text-sm text-[#0F2749]/60 mt-1">
          {selectedCategory
            ? selectedCategory.description
            : 'محاصيل قهوة حبوب كاملة، ماتشا يابانية، مجات، أدوات تحضير، وبكجات جاهزة'}
        </p>
      </div>

      {/* Search + Sort Bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#0F2749]/40 absolute right-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث بالاسم أو الوصف أو الإيحاء..."
            className="w-full rounded-full bg-white border border-[#0F2749]/12 pr-11 pl-10 py-2.5 text-sm text-[#0F2749] focus:outline-none focus:ring-2 focus:ring-[#0F2749]/15"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0F2749]/45 hover:text-[#0F2749] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#0F2749]/50 shrink-0 hidden sm:block" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded-full bg-white border border-[#0F2749]/12 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0F2749] focus:outline-none cursor-pointer"
          >
            <option value="featured">الترتيب: المختارات</option>
            <option value="price_asc">السعر: من الأقل للأعلى</option>
            <option value="price_desc">السعر: من الأعلى للأقل</option>
          </select>
        </div>
      </div>

      {/* Category Chips with layoutId */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-4">
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className={`relative isolate px-4 py-2 rounded-full text-xs sm:text-sm font-semibold shrink-0 transition cursor-pointer focus:outline-none ${
            !selectedCategory
              ? 'text-white'
              : 'bg-white border border-[#0F2749]/10 text-[#0F2749]/75 hover:bg-[#E0EBF1]/40'
          }`}
        >
          {!selectedCategory && (
            <motion.span
              layoutId="shop-cat-pill"
              className="absolute inset-0 bg-[#0F2749] rounded-full z-0"
            />
          )}
          <span className="relative z-10">الكل</span>
        </button>
        {activeCategories.map((cat) => {
          const active = selectedCategory?.id === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => navigate(`/category/${cat.slug}`)}
              className={`relative isolate px-4 py-2 rounded-full text-xs sm:text-sm font-semibold shrink-0 transition cursor-pointer focus:outline-none ${
                active
                  ? 'text-white'
                  : 'bg-white border border-[#0F2749]/10 text-[#0F2749]/75 hover:bg-[#E0EBF1]/40'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="shop-cat-pill"
                  className="absolute inset-0 bg-[#0F2749] rounded-full z-0"
                />
              )}
              <span className="relative z-10">{cat.name}</span>
            </button>
          );
        })}
      </div>

      {/* Quick Filter Toggles */}
      <div className="flex items-center justify-between flex-wrap gap-3 mb-7">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOnlyOffers((v) => !v)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
              onlyOffers
                ? 'bg-[#530600] text-white border-[#530600]'
                : 'bg-white text-[#0F2749]/75 border-[#0F2749]/12'
            }`}
          >
            التخفيضات فقط
          </button>
          <button
            type="button"
            onClick={() => setOnlyInStock((v) => !v)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
              onlyInStock
                ? 'bg-[#0F2749] text-white border-[#0F2749]'
                : 'bg-white text-[#0F2749]/75 border-[#0F2749]/12'
            }`}
          >
            المتوفر فقط
          </button>
        </div>
        <span className="text-xs text-[#0F2749]/55 tabular-nums">{filtered.length} منتج</span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="w-6 h-6" />}
          title="لا توجد منتجات مطابقة"
          description="جرّب مسح البحث أو تغيير الفئة المحددة"
          action={
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setOnlyOffers(false);
                setOnlyInStock(false);
                navigate('/shop');
              }}
              className="rounded-full bg-[#0F2749] text-white px-5 py-2 text-sm font-semibold cursor-pointer"
            >
              إظهار الكل
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
};
