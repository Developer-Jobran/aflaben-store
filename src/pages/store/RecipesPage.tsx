import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Clock,
  Coffee,
  Plus,
  ShoppingBag,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import {
  btnPrimaryCls,
  EmptyState,
  inputCls,
  labelCls,
  Modal,
} from '../../components/ui/Primitives';
import { formatSARAs } from '../../lib/money';
import { getBestDirectOfferForProduct } from '../../lib/discounts';

export const RecipesPage: React.FC = () => {
  const { state, submitGuestRecipe } = useAppStore();
  const [catId, setCatId] = useState<string>('all');
  const [submitOpen, setSubmitOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState(state.recipeCategories[0]?.id ?? '');
  const [authorName, setAuthorName] = useState('');
  const [prepTime, setPrepTime] = useState('4 دقائق');
  const [ingredientsText, setIngredientsText] = useState('');
  const [toolsText, setToolsText] = useState('');
  const [stepsText, setStepsText] = useState('');
  const [notes, setNotes] = useState('');
  const [linkedProductIds, setLinkedProductIds] = useState<string[]>([]);

  if (!state.settings.recipesSectionEnabled) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          icon={<BookOpen className="w-7 h-7" />}
          title="قسم الوصفات متوقف مؤقتاً"
          description="يمكن إعادة تفعيله من لوحة الإدارة في أي وقت."
          action={
            <Link to="/" className={btnPrimaryCls}>
              العودة للرئيسية
            </Link>
          }
        />
      </div>
    );
  }

  const published = state.recipes.filter((r) => r.status === 'published');
  const filtered = catId === 'all' ? published : published.filter((r) => r.categoryId === catId);
  const officialRecipes = filtered.filter((r) => r.source === 'official');
  const guestRecipes = filtered.filter((r) => r.source === 'guest');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !authorName.trim() || !stepsText.trim()) return;
    submitGuestRecipe({
      title: title.trim(),
      categoryId,
      authorName: authorName.trim(),
      prepTime: prepTime.trim() || '5 دقائق',
      ingredients: ingredientsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      tools: toolsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      steps: stepsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      notes: notes.trim() || undefined,
      linkedProductIds,
    });
    setTitle('');
    setAuthorName('');
    setIngredientsText('');
    setToolsText('');
    setStepsText('');
    setNotes('');
    setLinkedProductIds([]);
    setSubmitOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F2749]">وصفات أفلابن</h1>
          <p className="text-sm text-[#0F2749]/65 mt-1">
            وصفات رسمية مجربة لمحاصيلنا، ومساحة مفتوحة لمشاركة إبداعات مجتمع أفلابن
          </p>
        </div>
        {state.settings.guestRecipesEnabled && (
          <button
            type="button"
            onClick={() => setSubmitOpen(true)}
            className={btnPrimaryCls}
          >
            <Plus className="w-4 h-4" />
            شارك وصفتك
          </button>
        )}
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => setCatId('all')}
          className={`relative isolate px-4 py-2 rounded-full text-xs sm:text-sm font-semibold shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2749]/30 transition ${
            catId === 'all' ? 'text-white' : 'bg-white border border-[#0F2749]/10 text-[#0F2749]/75'
          }`}
        >
          {catId === 'all' && (
            <motion.span
              layoutId="recipe-cat"
              transition={{ type: 'spring', stiffness: 450, damping: 32 }}
              className="absolute inset-0 bg-[#0F2749] rounded-full z-0"
            />
          )}
          <span className="relative z-10">الكل</span>
        </button>
        {state.recipeCategories
          .filter((c) => c.active)
          .map((c) => {
            const active = catId === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCatId(c.id)}
                className={`relative isolate px-4 py-2 rounded-full text-xs sm:text-sm font-semibold shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2749]/30 transition ${
                  active ? 'text-white' : 'bg-white border border-[#0F2749]/10 text-[#0F2749]/75'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="recipe-cat"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className="absolute inset-0 bg-[#0F2749] rounded-full z-0"
                  />
                )}
                <span className="relative z-10">{c.name}</span>
              </button>
            );
          })}
      </div>

      {/* Official Recipes */}
      <section>
        <div className="flex items-center gap-2 mb-5">
          <Sparkles className="w-5 h-5 text-[#0F2749]" />
          <h2 className="text-xl font-bold text-[#0F2749]">وصفات أفلابن الرسمية</h2>
        </div>
        {officialRecipes.length === 0 ? (
          <EmptyState icon={<Coffee className="w-6 h-6" />} title="لا توجد وصفات رسمية في هذا التصنيف" />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {officialRecipes.map((r) => (
              <Link
                key={r.id}
                to={`/recipes/${r.slug}`}
                className="group bg-white rounded-[26px] overflow-hidden border border-[#0F2749]/10 hover:shadow-md transition"
              >
                <div className="aspect-[16/11] bg-[#F2EEE2] overflow-hidden">
                  <img
                    src={r.image}
                    alt={r.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-300"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="text-[11px] font-bold bg-[#0F2749] text-white px-2.5 py-0.5 rounded-full">
                      وصفة رسمية
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-[#0F2749]/60">
                      <Clock className="w-3.5 h-3.5" /> {r.prepTime}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#0F2749]">{r.title}</h3>
                  <p className="text-xs text-[#0F2749]/60 mt-1.5 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" /> {r.authorName}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Guest / Community Recipes (Visually separated) */}
      <section className="rounded-[32px] bg-[#E0EBF1]/45 border border-[#0F2749]/8 p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-[#0F2749]" />
              <h2 className="text-xl font-bold text-[#0F2749]">وصفات الزوار والمجتمع</h2>
            </div>
            <p className="text-xs text-[#0F2749]/65 mt-1">
              وصفات يشاركها عملاؤنا وتُنشر بعد مراجعة فريق أفلابن
            </p>
          </div>
          {!state.settings.guestRecipesEnabled && (
            <span className="text-xs font-semibold bg-white/80 text-[#0F2749]/70 px-3 py-1 rounded-full">
              مشاركة الوصفات الجديدة مغلقة حالياً
            </span>
          )}
        </div>
        {guestRecipes.length === 0 ? (
          <div className="bg-white/70 rounded-2xl p-8 text-center text-sm text-[#0F2749]/65">
            لا توجد وصفات زوار منشورة في هذا التصنيف حالياً.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {guestRecipes.map((r) => (
              <Link
                key={r.id}
                to={`/recipes/${r.slug}`}
                className="group bg-white rounded-[24px] overflow-hidden border border-[#0F2749]/10 hover:shadow-sm transition"
              >
                <div className="aspect-[16/10] bg-[#F2EEE2] overflow-hidden">
                  <img src={r.image} alt={r.title} className="w-full h-full object-cover" />
                </div>
                <div className="p-4">
                  <span className="inline-flex text-[10.5px] font-bold bg-[#E0EBF1] text-[#0F2749] px-2.5 py-0.5 rounded-full mb-2">
                    مشاركة مجتمع
                  </span>
                  <h3 className="text-sm font-bold text-[#0F2749]">{r.title}</h3>
                  <p className="text-xs text-[#0F2749]/60 mt-1">بإعداد: {r.authorName}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Guest Recipe Submission Modal */}
      <Modal
        open={submitOpen}
        onClose={() => setSubmitOpen(false)}
        title="شارك وصفتك مع مجتمع أفلابن"
        subtitle="تدخل وصفتك في حالة «قيد المراجعة» وتظهر للجميع بعد موافقة الإدارة"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>عنوان الوصفة *</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثال: آيس فلات وايت بمحصول حرازي"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>التصنيف *</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className={inputCls}
              >
                {state.recipeCategories.filter((c) => c.active).map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>اسمك (صاحب الوصفة) *</label>
              <input
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="مثال: سالم باعباد"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>وقت التحضير</label>
              <input
                value={prepTime}
                onChange={(e) => setPrepTime(e.target.value)}
                placeholder="4 دقائق"
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>المقادير (سطر لكل مقدار)</label>
            <textarea
              rows={3}
              value={ingredientsText}
              onChange={(e) => setIngredientsText(e.target.value)}
              placeholder={'18 جم بن حرازي\n250 مل ماء بدرجة 92'}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>الأدوات المستخدمة (سطر لكل أداة)</label>
            <textarea
              rows={2}
              value={toolsText}
              onChange={(e) => setToolsText(e.target.value)}
              placeholder={'قمع V60\nسيرفر زجاجي'}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>خطوات التحضير (سطر لكل خطوة) *</label>
            <textarea
              required
              rows={4}
              value={stepsText}
              onChange={(e) => setStepsText(e.target.value)}
              placeholder={'رطب الفلتر بالماء الساخن\nأضف البن وابدأ الصبة الأولى'}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>ملاحظات إضافية (اختياري)</label>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="أي نصيحة تساعد الآخرين على ضبط الطعم..."
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>منتجات أفلابن المستخدمة (اختياري)</label>
            <div className="flex flex-wrap gap-2">
              {state.products.filter((p) => p.active).map((p) => {
                const picked = linkedProductIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() =>
                      setLinkedProductIds((prev) =>
                        picked ? prev.filter((x) => x !== p.id) : [...prev, p.id]
                      )
                    }
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                      picked
                        ? 'bg-[#0F2749] text-white border-[#0F2749]'
                        : 'bg-[#FAF9F6] text-[#0F2749] border-[#0F2749]/12'
                    }`}
                  >
                    {p.name}
                  </button>
                );
              })}
            </div>
          </div>

          <button type="submit" className={`${btnPrimaryCls} w-full py-3`}>
            إرسال الوصفة للمراجعة
          </button>
        </form>
      </Modal>
    </div>
  );
};

export const RecipeDetailPage: React.FC = () => {
  const { slug } = useParams();
  const { state, addToCart, setCartOpen } = useAppStore();
  const recipe = state.recipes.find((r) => r.slug === slug && r.status === 'published');

  if (!recipe || !state.settings.recipesSectionEnabled) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          icon={<BookOpen className="w-7 h-7" />}
          title="الوصفة غير متوفرة"
          action={<Link to="/recipes" className={btnPrimaryCls}>العودة للوصفات</Link>}
        />
      </div>
    );
  }

  const cat = state.recipeCategories.find((c) => c.id === recipe.categoryId);
  const linkedProducts = state.products.filter(
    (p) => p.active && recipe.linkedProductIds.includes(p.id)
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
      <Link
        to="/recipes"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F2749]/70 hover:text-[#0F2749]"
      >
        <ArrowRight className="w-4 h-4" />
        العودة إلى الوصفات
      </Link>

      <div className="rounded-[32px] overflow-hidden bg-white border border-[#0F2749]/10">
        <div className="aspect-[16/9] bg-[#F2EEE2] overflow-hidden">
          <img src={recipe.image} alt={recipe.title} className="w-full h-full object-cover" />
        </div>
        <div className="p-6 sm:p-8 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span
                className={`text-xs font-bold px-3 py-1 rounded-full ${
                  recipe.source === 'official'
                    ? 'bg-[#0F2749] text-white'
                    : 'bg-[#E0EBF1] text-[#0F2749]'
                }`}
              >
                {recipe.source === 'official' ? 'وصفة أفلابن الرسمية' : 'وصفة زائر — المجتمع'}
              </span>
              {cat && (
                <span className="text-xs font-semibold bg-[#F2EEE2] text-[#0F2749] px-3 py-1 rounded-full">
                  {cat.name}
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-xs text-[#0F2749]/60">
                <Clock className="w-3.5 h-3.5" /> {recipe.prepTime}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0F2749]">{recipe.title}</h1>
            <p className="text-sm text-[#0F2749]/65 mt-1.5">بإعداد: {recipe.authorName}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#0F2749]/8">
            <div>
              <h2 className="text-sm font-bold text-[#0F2749] mb-3">المقادير</h2>
              <ul className="space-y-2 text-sm text-[#0F2749]/80 list-disc list-inside">
                {recipe.ingredients.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#0F2749] mb-3">الأدوات المطلوبة</h2>
              <ul className="space-y-2 text-sm text-[#0F2749]/80 list-disc list-inside">
                {recipe.tools.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-4 border-t border-[#0F2749]/8">
            <h2 className="text-base font-bold text-[#0F2749] mb-4">خطوات التحضير</h2>
            <ol className="space-y-3">
              {recipe.steps.map((step, i) => (
                <li key={step + i} className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#0F2749] text-white text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                    {i + 1}
                  </span>
                  <span className="text-sm text-[#0F2749]/85 leading-relaxed pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {recipe.notes && (
            <div className="rounded-2xl bg-[#F2EEE2]/70 p-4 text-sm text-[#0F2749]/85">
              <strong className="text-[#0F2749]">ملاحظة التحضير: </strong>
              {recipe.notes}
            </div>
          )}
        </div>
      </div>

      {/* Linked Store Products */}
      {linkedProducts.length > 0 && (
        <section>
          <h2 className="text-lg font-bold text-[#0F2749] mb-4">
            المنتجات والأدوات المستخدمة في هذه الوصفة
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {linkedProducts.map((p) => {
              const v = p.variants[0];
              const { finalPriceSAR } = getBestDirectOfferForProduct(p, v, state.directOffers);
              return (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl border border-[#0F2749]/10 p-3.5 flex items-center gap-3.5"
                >
                  <Link to={`/product/${p.slug}`} className="w-20 h-20 rounded-xl overflow-hidden bg-[#F2EEE2] shrink-0">
                    <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link to={`/product/${p.slug}`} className="text-sm font-bold text-[#0F2749] line-clamp-1">
                      {p.name}
                    </Link>
                    <div className="text-xs text-[#0F2749]/60 mt-0.5">{v.label}</div>
                    <div className="text-sm font-bold text-[#0F2749] mt-1 tabular-nums">
                      {formatSARAs(finalPriceSAR, state.currencies, state.selectedCurrency)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(p.id, v.id, 1);
                      setCartOpen(true);
                    }}
                    className="h-9 px-3.5 rounded-full bg-[#0F2749] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    اطلب
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
