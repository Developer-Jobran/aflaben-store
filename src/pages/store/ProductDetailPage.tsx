import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Coffee,
  Minus,
  Package,
  Plus,
  ShoppingBag,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { getBestDirectOfferForProduct } from '../../lib/discounts';
import { formatSARAs } from '../../lib/money';
import { getVariantAvailableUnits } from '../../lib/bom';
import { EmptyState } from '../../components/ui/Primitives';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams();
  const { state, addToCart, setCartOpen } = useAppStore();
  const product = state.products.find((p) => p.slug === slug && p.active);

  const activeVariants = product?.variants.filter((v) => v.active) ?? [];
  const [selectedVariantId, setSelectedVariantId] = useState(activeVariants[0]?.id ?? '');
  const [activeImage, setActiveImage] = useState(0);
  const [qty, setQty] = useState(1);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          icon={<Coffee className="w-7 h-7" />}
          title="المنتج غير موجود"
          action={
            <Link
              to="/shop"
              className="rounded-full bg-[#0F2749] text-white px-5 py-2 text-sm font-semibold"
            >
              العودة للمتجر
            </Link>
          }
        />
      </div>
    );
  }

  const variant =
    activeVariants.find((v) => v.id === selectedVariantId) ?? activeVariants[0];
  const { offer, discountSAR, finalPriceSAR } = getBestDirectOfferForProduct(
    product,
    variant,
    state.directOffers
  );
  const comparePrice =
    discountSAR > 0
      ? variant.priceSAR
      : variant.compareAtPriceSAR && variant.compareAtPriceSAR > variant.priceSAR
        ? variant.compareAtPriceSAR
        : undefined;
  const available = getVariantAvailableUnits(variant, state.inventoryItems, state.units);
  const category = state.categories.find((c) => c.id === product.categoryId);
  const isCoffeeCategory = product.categoryId === 'cat-coffee';
  const linkedRecipes = state.settings.recipesSectionEnabled
    ? state.recipes.filter(
        (r) => r.status === 'published' && r.linkedProductIds.includes(product.id)
      )
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-[#0F2749]/60 mb-6 flex-wrap">
        <Link to="/" className="hover:text-[#0F2749]">الرئيسية</Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-[#0F2749]">المتجر</Link>
        {category && (
          <>
            <span>/</span>
            <Link to={`/category/${category.slug}`} className="hover:text-[#0F2749]">
              {category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-[#0F2749] font-semibold">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
        {/* Gallery */}
        <div className="space-y-3">
          <motion.div
            key={activeImage}
            initial={{ opacity: 0.7 }}
            animate={{ opacity: 1 }}
            className="aspect-square rounded-[32px] overflow-hidden bg-[#F2EEE2]/65 border border-[#0F2749]/8 relative"
          >
            <img
              src={product.images[activeImage] ?? product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {comparePrice && (
              <span className="absolute top-4 right-4 rounded-full bg-[#530600] text-white text-xs font-bold px-3.5 py-1.5 tabular-nums">
                خصم {Math.round(((comparePrice - finalPriceSAR) / comparePrice) * 100)}%
              </span>
            )}
          </motion.div>
          {product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, i) => (
                <button
                  key={img + i}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`w-20 h-20 rounded-2xl overflow-hidden border-2 transition cursor-pointer ${
                    i === activeImage ? 'border-[#0F2749]' : 'border-transparent opacity-70'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="space-y-6">
          <div>
            <div className="flex flex-wrap gap-2 mb-3">
              {product.metaTags.map((t) => (
                <span
                  key={t}
                  className="text-[11px] font-semibold bg-[#E0EBF1]/70 text-[#0F2749] px-3 py-1 rounded-full"
                >
                  {t}
                </span>
              ))}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0F2749]">{product.name}</h1>
            <p className="text-sm text-[#0F2749]/70 mt-2 leading-relaxed">
              {product.shortDescription}
            </p>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3 flex-wrap">
            <span
              className={`text-4xl font-black tabular-nums tracking-tight ${
                comparePrice ? 'text-[#530600]' : 'text-[#0F2749]'
              }`}
            >
              {formatSARAs(finalPriceSAR, state.currencies, state.selectedCurrency)}
            </span>
            {comparePrice && (
              <span className="text-lg text-[#0F2749]/40 line-through tabular-nums">
                {formatSARAs(comparePrice, state.currencies, state.selectedCurrency)}
              </span>
            )}
            {offer && (
              <span className="text-xs font-bold text-[#530600] bg-[#530600]/8 px-2.5 py-1 rounded-full">
                {offer.title}
              </span>
            )}
          </div>

          {/* Whole-bean note (NO grind selector!) */}
          {isCoffeeCategory && (
            <div className="rounded-2xl bg-[#F2EEE2]/75 border border-[#0F2749]/8 px-4 py-3 flex items-center gap-3 text-xs sm:text-sm text-[#0F2749]">
              <Coffee className="w-5 h-5 shrink-0 text-[#6A4733]" />
              <span>
                يُباع هذا المحصول <strong>حبوب كاملة (غير مطحونة)</strong> للحفاظ على كامل النكهة
                والطزاجة حتى لحظة التحضير.
              </span>
            </div>
          )}

          {/* Variants */}
          {activeVariants.length > 0 && (
            <div>
              <div className="text-xs font-bold text-[#0F2749]/75 mb-2.5">
                اختر {variant.optionType}:
              </div>
              <div className="flex flex-wrap gap-2.5">
                {activeVariants.map((v) => {
                  const selected = v.id === variant.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        setSelectedVariantId(v.id);
                        setQty(1);
                      }}
                      className={`px-4 py-2.5 rounded-2xl text-sm font-semibold border transition cursor-pointer flex items-center gap-1.5 ${
                        selected
                          ? 'bg-[#0F2749] text-white border-[#0F2749]'
                          : 'bg-white text-[#0F2749] border-[#0F2749]/15 hover:bg-[#E0EBF1]/40'
                      }`}
                    >
                      {selected && <Check className="w-3.5 h-3.5" />}
                      <span>{v.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Bundle contents */}
          {product.isBundle && product.bundleContents && product.bundleContents.length > 0 && (
            <div className="rounded-3xl bg-white border border-[#0F2749]/10 p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0F2749] mb-3">
                <Package className="w-4 h-4" />
                محتويات البكج:
              </div>
              <ul className="space-y-2">
                {product.bundleContents.map((line) => (
                  <li key={line} className="flex items-center gap-2 text-sm text-[#0F2749]/80">
                    <CheckCircle2 className="w-4 h-4 text-[#0F2749] shrink-0" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Availability */}
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                available > 5
                  ? 'bg-emerald-600'
                  : available > 0
                    ? 'bg-amber-500'
                    : 'bg-[#530600]'
              }`}
            />
            {available > 5 ? (
              <span className="text-emerald-800">متوفر وجاهز للطلب</span>
            ) : available > 0 ? (
              <span className="text-amber-800">متبقي عدد محدود ({available})</span>
            ) : (
              <span className="text-[#530600]">نفد المخزون حالياً</span>
            )}
          </div>

          {/* Add to cart bar */}
          <div className="flex items-center gap-3 pt-1">
            <div className="flex items-center gap-3 bg-white border border-[#0F2749]/15 rounded-full px-2 py-1.5">
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(Math.max(1, available), q + 1))}
                className="w-8 h-8 rounded-full bg-[#0F2749] text-white flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
              <span className="text-sm font-bold min-w-[20px] text-center tabular-nums">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-8 h-8 rounded-full bg-[#E0EBF1] text-[#0F2749] flex items-center justify-center cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
            </div>
            <button
              type="button"
              disabled={available <= 0}
              onClick={() => {
                addToCart(product.id, variant.id, qty);
                setCartOpen(true);
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#0F2749] text-white py-3.5 text-sm font-bold hover:bg-[#1C3B67] active:scale-[0.99] transition disabled:opacity-40 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>إضافة للسلة</span>
            </button>
          </div>

          {/* Description */}
          <div className="pt-4 border-t border-[#0F2749]/10">
            <h2 className="text-sm font-bold text-[#0F2749] mb-2">التفاصيل</h2>
            <p className="text-sm text-[#0F2749]/75 leading-relaxed whitespace-pre-line">
              {product.description}
            </p>
          </div>
        </div>
      </div>

      {/* Linked Recipes */}
      {linkedRecipes.length > 0 && (
        <section className="mt-16 pt-10 border-t border-[#0F2749]/8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-[#0F2749]">وصفات مقترحة باستخدام هذا المنتج</h2>
            <Link to="/recipes" className="text-xs font-semibold text-[#0F2749] inline-flex items-center gap-1">
              كل الوصفات <ArrowRight className="w-3.5 h-3.5 rotate-180" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {linkedRecipes.map((r) => (
              <Link
                key={r.id}
                to={`/recipes/${r.slug}`}
                className="flex gap-3 p-3 rounded-2xl bg-white border border-[#0F2749]/8 hover:shadow-sm transition items-center"
              >
                <img
                  src={r.image}
                  alt={r.title}
                  className="w-20 h-20 rounded-xl object-cover shrink-0 bg-[#F2EEE2]"
                />
                <div className="min-w-0">
                  <span className="text-[10px] font-bold text-[#0F2749]/65">
                    {r.source === 'official' ? 'وصفة أفلابن' : 'وصفة زائر'}
                  </span>
                  <h3 className="text-sm font-bold text-[#0F2749] line-clamp-1">{r.title}</h3>
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#0F2749]/55 mt-1">
                    <Clock className="w-3 h-3" /> {r.prepTime}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
