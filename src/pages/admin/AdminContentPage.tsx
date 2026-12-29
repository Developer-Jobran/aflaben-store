import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Link2,
  Link2Off,
  Pencil,
  Plus,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import {
  btnPrimaryCls,
  inputCls,
  labelCls,
  Modal,
  ToggleSwitch,
} from '../../components/ui/Primitives';
import type { Banner } from '../../types';

const BANNER_TARGET_RATIO = 18 / 7; // 1440 x 560 px

type Tab = 'home' | 'banners' | 'recipes' | 'pages';

export const AdminContentPage: React.FC = () => {
  const {
    state,
    updateAnnouncement,
    updateHomeSections,
    saveBanner,
    deleteBanner,
    saveCmsPage,
    deleteCmsPage,
    saveRecipe,
    moderateGuestRecipe,
    updateSettings,
  } = useAppStore();

  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState<Tab>((searchParams.get('tab') as Tab) || 'home');

  // Announcement state
  const [annEnabled, setAnnEnabled] = useState(state.settings.announcement.enabled);
  const [annText, setAnnText] = useState(state.settings.announcement.text);
  const [annLink, setAnnLink] = useState(state.settings.announcement.linkUrl ?? '');

  // Banner modal
  const [bnrModal, setBnrModal] = useState(false);
  const [bEditId, setBEditId] = useState<string | undefined>();
  const [bTitle, setBTitle] = useState('');
  const [bSub, setBSub] = useState('');
  const [bImg, setBImg] = useState('./images/banner-coffee.svg');
  const [bImgWarning, setBImgWarning] = useState('');
  const [bProduct, setBProduct] = useState(''); // empty = strictly unlinked!
  const [bStart, setBStart] = useState(new Date().toISOString().slice(0, 10));
  const [bEnd, setBEnd] = useState(new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10));
  const [bActive, setBActive] = useState(true);

  const openNewBanner = () => {
    setBEditId(undefined);
    setBTitle('');
    setBSub('');
    setBImg('./images/banner-coffee.svg');
    setBImgWarning('');
    setBProduct('');
    setBStart(new Date().toISOString().slice(0, 10));
    setBEnd(new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10));
    setBActive(true);
    setBnrModal(true);
  };

  const openEditBanner = (b: Banner) => {
    setBEditId(b.id);
    setBTitle(b.title);
    setBSub(b.subtitle);
    setBImg(b.image);
    setBImgWarning('');
    setBProduct(b.linkedProductId ?? '');
    setBStart(b.startDate);
    setBEnd(b.endDate);
    setBActive(b.active);
    setBnrModal(true);
  };

  const handleBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const dataUrl = reader.result;
      const probe = new Image();
      probe.onload = () => {
        const ratio = probe.width / probe.height;
        const diff = Math.abs(ratio - BANNER_TARGET_RATIO) / BANNER_TARGET_RATIO;
        if (diff > 0.22) {
          setBImgWarning(
            `أبعاد الصورة المرفوعة (${probe.width}×${probe.height}) تختلف عن المقاس المعتمد (1440×560 / نسبة 18:7). سيتم قصّها تلقائياً داخل الإطار المعتمد.`
          );
        } else {
          setBImgWarning('');
        }
      };
      probe.src = dataUrl;
      setBImg(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  // Page modal
  const [pgModal, setPgModal] = useState(false);
  const [pgEditId, setPgEditId] = useState<string | undefined>();
  const [pgTitle, setPgTitle] = useState('');
  const [pgSlug, setPgSlug] = useState('');
  const [pgContent, setPgContent] = useState('');

  // Official Recipe modal
  const [recModal, setRecModal] = useState(false);
  const [rTitle, setRTitle] = useState('');
  const [rCat, setRCat] = useState(state.recipeCategories[0]?.id ?? '');
  const [rTime, setRTime] = useState('4 دقائق');
  const [rIng, setRIng] = useState('');
  const [rSteps, setRSteps] = useState('');

  const moveSection = (idx: number, dir: -1 | 1) => {
    const sorted = [...state.homeSections].sort((a, b) => a.sortOrder - b.sortOrder);
    const target = idx + dir;
    if (target < 0 || target >= sorted.length) return;
    [sorted[idx], sorted[target]] = [sorted[target], sorted[idx]];
    updateHomeSections(sorted.map((s, i) => ({ ...s, sortOrder: i + 1 })));
  };

  const pendingGuest = state.recipes.filter((r) => r.source === 'guest' && r.status === 'pending_review');
  const allOtherRecipes = state.recipes.filter((r) => !(r.source === 'guest' && r.status === 'pending_review'));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F2749]">المحتوى والبنرات والوصفات والصفحات</h1>
        <p className="text-sm text-[#0F2749]/60 mt-0.5">
          تحكم كامل بترتيب الرئيسية، البنرات (برابط منتج أو بدون رابط)، مراجعة وصفات الزوار، والصفحات الخاصة
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {[
          { id: 'home' as Tab, label: 'الرئيسية وشريط الإعلانات' },
          { id: 'banners' as Tab, label: 'البنرات المتحركة' },
          { id: 'recipes' as Tab, label: `الوصفات (${pendingGuest.length} معلّق)` },
          { id: 'pages' as Tab, label: 'الصفحات الخاصة' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`relative isolate px-4 py-2 rounded-full text-xs sm:text-sm font-bold shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2749]/30 transition ${
              tab === t.id ? 'text-white' : 'bg-white border border-[#0F2749]/10 text-[#0F2749]/75 hover:text-[#0F2749]'
            }`}
          >
            {tab === t.id && (
              <motion.span
                layoutId="cms-tabs"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                className="absolute inset-0 bg-[#0F2749] rounded-full z-0"
              />
            )}
            <span className="relative z-10">{t.label}</span>
          </button>
        ))}
      </div>

      {/* Home + Announcement */}
      {tab === 'home' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-[28px] border border-[#0F2749]/8 p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0F2749]">شريط الإعلانات العلوي</h2>
            <ToggleSwitch checked={annEnabled} onChange={setAnnEnabled} label="تفعيل شريط الإعلانات" />
            <div>
              <label className={labelCls}>نص الإعلان</label>
              <input value={annText} onChange={(e) => setAnnText(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>رابط اختياري (مثال: /offers أو اتركه فارغاً)</label>
              <input value={annLink} onChange={(e) => setAnnLink(e.target.value)} className={inputCls} />
            </div>
            <button
              type="button"
              onClick={() => updateAnnouncement({ enabled: annEnabled, text: annText, linkUrl: annLink.trim() || undefined })}
              className={btnPrimaryCls}
            >
              حفظ شريط الإعلانات
            </button>
          </div>

          <div className="bg-white rounded-[28px] border border-[#0F2749]/8 p-6 space-y-3">
            <h2 className="text-base font-bold text-[#0F2749]">ترتيب وإظهار أقسام الصفحة الرئيسية</h2>
            {[...state.homeSections]
              .sort((a, b) => a.sortOrder - b.sortOrder)
              .map((sec, idx, arr) => (
                <div
                  key={sec.id}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-[#FAF9F6] border border-[#0F2749]/8 px-4 py-3"
                >
                  <div className="flex items-center gap-2">
                    <div className="flex flex-col gap-0.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveSection(idx, -1)}
                        className="p-0.5 text-[#0F2749]/60 hover:text-[#0F2749] disabled:opacity-25 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === arr.length - 1}
                        onClick={() => moveSection(idx, 1)}
                        className="p-0.5 text-[#0F2749]/60 hover:text-[#0F2749] disabled:opacity-25 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-bold text-[#0F2749]">{sec.title}</span>
                  </div>
                  <div className="w-12">
                    <ToggleSwitch
                      checked={sec.visible}
                      onChange={(vis) =>
                        updateHomeSections(
                          state.homeSections.map((s) => (s.id === sec.id ? { ...s, visible: vis } : s))
                        )
                      }
                    />
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Banners */}
      {tab === 'banners' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="rounded-2xl bg-[#E0EBF1]/60 border border-[#0F2749]/10 px-4 py-2.5 text-xs text-[#0F2749]">
              المقاس المعتمد للبنرات: <strong className="tabular-nums">1440 × 560 px</strong> (نسبة <strong className="tabular-nums">18:7</strong>) — تُعرض جميع البنرات بنفس المقاس تماماً دون تشويه.
            </div>
            <button type="button" onClick={openNewBanner} className={btnPrimaryCls}>
              <Plus className="w-4 h-4" /> إضافة بنر جديد
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.banners.map((b) => {
              const linked = state.products.find((p) => p.id === b.linkedProductId);
              return (
                <div
                  key={b.id}
                  className={`bg-white rounded-[24px] border border-[#0F2749]/8 overflow-hidden ${
                    !b.active ? 'opacity-55' : ''
                  }`}
                >
                  <div className="w-full aspect-[18/7] bg-[#F2EEE2] overflow-hidden">
                    <img src={b.image} alt={b.title} className="w-full h-full object-cover object-center" />
                  </div>
                  <div className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-bold text-[#0F2749] text-sm truncate">{b.title}</h3>
                        <p className="text-xs text-[#0F2749]/60 line-clamp-1">{b.subtitle}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditBanner(b)}
                          className="inline-flex items-center gap-1 rounded-full bg-[#FAF8F2] border border-[#0F2749]/12 px-2.5 py-1 text-[11px] font-bold text-[#0F2749] hover:bg-[#0F2749] hover:text-white transition cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" /> تعديل
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteBanner(b.id)}
                          className="p-1.5 text-[#530600]/70 hover:text-[#530600] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-[11px] pt-2 border-t border-[#0F2749]/8 gap-2">
                      {linked ? (
                        <span className="inline-flex items-center gap-1 font-bold text-[#0F2749] truncate">
                          <Link2 className="w-3.5 h-3.5 shrink-0" /> مربوط بمنتج: {linked.name}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#0F2749]/55">
                          <Link2Off className="w-3.5 h-3.5 shrink-0" /> بدون رابط (غير قابل للنقر)
                        </span>
                      )}
                      <span className="text-[#0F2749]/50 tabular-nums shrink-0">
                        {b.startDate} → {b.endDate}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recipes + 2 Independent Toggles */}
      {tab === 'recipes' && (
        <div className="space-y-6">
          <div className="bg-white rounded-[28px] border border-[#0F2749]/8 p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <ToggleSwitch
              checked={state.settings.recipesSectionEnabled}
              onChange={(v) => updateSettings({ recipesSectionEnabled: v })}
              label="تفعيل قسم «وصفات أفلابن» بالكامل"
              description="عند الإيقاف يختفي القسم من القائمة والصفحة الرئيسية"
            />
            <ToggleSwitch
              checked={state.settings.guestRecipesEnabled}
              onChange={(v) => updateSettings({ guestRecipesEnabled: v })}
              label="تفعيل ميزة مشاركة وصفات الزوار"
              description="تحكم مستقل — يمكنك إيقاف المشاركات دون إيقاف الوصفات الرسمية"
            />
          </div>

          <div className="flex justify-end">
            <button type="button" onClick={() => setRecModal(true)} className={btnPrimaryCls}>
              <Plus className="w-4 h-4" /> إضافة وصفة رسمية
            </button>
          </div>

          {/* Pending Guest Recipes Queue */}
          {pendingGuest.length > 0 && (
            <div className="bg-[#E0EBF1]/50 rounded-[28px] border border-[#0F2749]/12 p-5 space-y-3">
              <h2 className="text-base font-bold text-[#0F2749]">وصفات الزوار قيد المراجعة ({pendingGuest.length})</h2>
              {pendingGuest.map((r) => (
                <div key={r.id} className="bg-white rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#0F2749]/8">
                  <div>
                    <div className="font-bold text-[#0F2749]">{r.title}</div>
                    <div className="text-xs text-[#0F2749]/60 mt-0.5">
                      بواسطة: {r.authorName} • الخطوات: {r.steps.length}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => moderateGuestRecipe(r.id, 'published')}
                      className="inline-flex items-center gap-1 rounded-full bg-[#0F2749] text-white px-4 py-2 text-xs font-bold cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> موافقة ونشر
                    </button>
                    <button
                      type="button"
                      onClick={() => moderateGuestRecipe(r.id, 'rejected')}
                      className="inline-flex items-center gap-1 rounded-full bg-[#F7EAE9] text-[#530600] px-4 py-2 text-xs font-bold cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" /> رفض
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Published / All Recipes */}
          <div className="bg-white rounded-[28px] border border-[#0F2749]/8 overflow-hidden">
            <table className="w-full text-sm text-right">
              <thead className="bg-[#FAF9F6] text-xs text-[#0F2749]/65 border-b border-[#0F2749]/8">
                <tr>
                  <th className="py-3 px-4">العنوان</th>
                  <th className="py-3 px-4">المصدر</th>
                  <th className="py-3 px-4">صاحب الوصفة</th>
                  <th className="py-3 px-4">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0F2749]/6">
                {allOtherRecipes.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 px-4 font-bold text-[#0F2749]">{r.title}</td>
                    <td className="py-3 px-4 text-xs">
                      <span className={`px-2.5 py-0.5 rounded-full font-bold ${r.source === 'official' ? 'bg-[#0F2749] text-white' : 'bg-[#E0EBF1] text-[#0F2749]'}`}>
                        {r.source === 'official' ? 'رسمية' : 'زائر'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs">{r.authorName}</td>
                    <td className="py-3 px-4 text-xs font-semibold">
                      {r.status === 'published' ? 'منشورة' : r.status === 'rejected' ? 'مرفوضة' : 'قيد المراجعة'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CMS Pages */}
      {tab === 'pages' && (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => {
              setPgEditId(undefined);
              setPgTitle('');
              setPgSlug('');
              setPgContent('');
              setPgModal(true);
            }}
            className={btnPrimaryCls}
          >
            <Plus className="w-4 h-4" /> صفحة خاصة جديدة
          </button>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.cmsPages.map((p) => (
              <div key={p.id} className="bg-white rounded-[24px] border border-[#0F2749]/8 p-5 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-[#0F2749]">{p.title}</h3>
                    <div className="text-[11px] font-mono text-[#0F2749]/50">/p/{p.slug}</div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setPgEditId(p.id);
                        setPgTitle(p.title);
                        setPgSlug(p.slug);
                        setPgContent(p.content);
                        setPgModal(true);
                      }}
                      className="text-xs font-bold bg-[#E0EBF1] text-[#0F2749] px-3 py-1 rounded-full cursor-pointer"
                    >
                      تعديل
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCmsPage(p.id)}
                      className="p-1.5 text-[#530600]/70 hover:text-[#530600] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-[#0F2749]/65 line-clamp-2">{p.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Banner Modal with real file upload & strict 18:7 (1440x560) preview */}
      <Modal
        open={bnrModal}
        onClose={() => setBnrModal(false)}
        title={bEditId ? 'تعديل البنر' : 'إضافة بنر متحرك'}
        subtitle="المقاس المعتمد: 1440 × 560 بكسل (نسبة العرض إلى الارتفاع 18:7)"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveBanner({
              id: bEditId,
              title: bTitle,
              subtitle: bSub,
              image: bImg,
              linkedProductId: bProduct || undefined,
              ctaLabel: bProduct ? 'اطلب الآن' : undefined,
              startDate: bStart,
              endDate: bEnd,
              sortOrder: bEditId
                ? state.banners.find((x) => x.id === bEditId)?.sortOrder ?? 1
                : state.banners.length + 1,
              active: bActive,
            });
            setBnrModal(false);
          }}
          className="space-y-4"
        >
          {/* Strict 18:7 live preview box */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#0F2749]">معاينة المقاس المعتمد (18:7)</span>
              <span className="text-[#0F2749]/55 tabular-nums">1440 × 560 px</span>
            </div>
            <div className="w-full aspect-[18/7] rounded-2xl overflow-hidden bg-[#F2EEE2] border border-[#0F2749]/12">
              <img src={bImg} alt="معاينة البنر" className="w-full h-full object-cover object-center" />
            </div>
            {bImgWarning && (
              <div className="rounded-xl bg-[#F7EAE9] text-[#530600] px-3 py-2 text-[11px] font-semibold flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{bImgWarning}</span>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 rounded-full bg-[#0F2749] text-white px-4 py-2 text-xs font-bold cursor-pointer hover:bg-[#1C3B67] transition">
                <Upload className="w-3.5 h-3.5" />
                <span>رفع صورة من جهازك</span>
                <input type="file" accept="image/*" onChange={handleBannerUpload} className="hidden" />
              </label>
              {[
                { label: 'بنر قهوة', src: './images/banner-coffee.svg' },
                { label: 'بنر ماتشا', src: './images/banner-matcha.svg' },
                { label: 'بنر شحن', src: './images/banner-shipping.svg' },
              ].map((preset) => (
                <button
                  key={preset.src}
                  type="button"
                  onClick={() => {
                    setBImg(preset.src);
                    setBImgWarning('');
                  }}
                  className={`rounded-full px-3 py-1.5 text-[11px] font-bold border transition cursor-pointer ${
                    bImg === preset.src
                      ? 'bg-[#E0EBF1] border-[#0F2749] text-[#0F2749]'
                      : 'bg-white border-[#0F2749]/12 text-[#0F2749]/70'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className={labelCls}>العنوان *</label>
            <input required value={bTitle} onChange={(e) => setBTitle(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>النص الفرعي</label>
            <input value={bSub} onChange={(e) => setBSub(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>ربط البنر بمنتج محدد (اختياري — اتركه فارغاً ليكون غير قابل للنقر)</label>
            <select value={bProduct} onChange={(e) => setBProduct(e.target.value)} className={inputCls}>
              <option value="">بدون رابط (ثابت بدون انتقال)</option>
              {state.products.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className={labelCls}>تاريخ البداية</label><input type="date" value={bStart} onChange={(e) => setBStart(e.target.value)} className={inputCls} /></div>
            <div><label className={labelCls}>تاريخ النهاية</label><input type="date" value={bEnd} onChange={(e) => setBEnd(e.target.value)} className={inputCls} /></div>
          </div>
          <ToggleSwitch checked={bActive} onChange={setBActive} label="البنر مفعّل" />
          <button type="submit" className={`${btnPrimaryCls} w-full py-3`}>
            {bEditId ? 'حفظ التعديلات' : 'حفظ البنر'}
          </button>
        </form>
      </Modal>

      {/* CMS Page Modal */}
      <Modal open={pgModal} onClose={() => setPgModal(false)} title={pgEditId ? 'تعديل الصفحة' : 'صفحة خاصة جديدة'}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveCmsPage({
              id: pgEditId,
              title: pgTitle,
              slug: pgSlug || `page-${Date.now().toString(36)}`,
              summary: pgTitle,
              content: pgContent,
              showInFooter: true,
              active: true,
            });
            setPgModal(false);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-3">
            <div><label className={labelCls}>العنوان *</label><input required value={pgTitle} onChange={(e) => setPgTitle(e.target.value)} className={inputCls} /></div>
            <div><label className={labelCls}>الرابط (slug)</label><input value={pgSlug} onChange={(e) => setPgSlug(e.target.value)} placeholder="about-us" className={`${inputCls} font-mono`} /></div>
          </div>
          <div><label className={labelCls}>المحتوى *</label><textarea required rows={6} value={pgContent} onChange={(e) => setPgContent(e.target.value)} className={inputCls} /></div>
          <button type="submit" className={`${btnPrimaryCls} w-full py-3`}>حفظ الصفحة</button>
        </form>
      </Modal>

      {/* Official Recipe Modal */}
      <Modal open={recModal} onClose={() => setRecModal(false)} title="إضافة وصفة أفلابن الرسمية">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveRecipe({
              slug: `rec-${Date.now().toString(36)}`,
              title: rTitle,
              source: 'official',
              status: 'published',
              categoryId: rCat,
              authorName: 'فريق أفلابن',
              prepTime: rTime,
              image: './images/recipe-v60.svg',
              ingredients: rIng.split('\n').filter(Boolean),
              tools: ['أدوات أفلابن'],
              steps: rSteps.split('\n').filter(Boolean),
              linkedProductIds: ['prod-harazi'],
            });
            setRecModal(false);
            setRTitle('');
            setRIng('');
            setRSteps('');
          }}
          className="space-y-3"
        >
          <div><label className={labelCls}>العنوان *</label><input required value={rTitle} onChange={(e) => setRTitle(e.target.value)} className={inputCls} /></div>
          <div className="grid grid-cols-2 gap-3">
            <select value={rCat} onChange={(e) => setRCat(e.target.value)} className={inputCls}>
              {state.recipeCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <input value={rTime} onChange={(e) => setRTime(e.target.value)} placeholder="وقت التحضير" className={inputCls} />
          </div>
          <textarea rows={3} value={rIng} onChange={(e) => setRIng(e.target.value)} placeholder="المقادير (سطر لكل مقدار)" className={inputCls} />
          <textarea required rows={3} value={rSteps} onChange={(e) => setRSteps(e.target.value)} placeholder="خطوات التحضير (سطر لكل خطوة)" className={inputCls} />
          <button type="submit" className={`${btnPrimaryCls} w-full py-3`}>نشر الوصفة الرسمية</button>
        </form>
      </Modal>
    </div>
  );
};
