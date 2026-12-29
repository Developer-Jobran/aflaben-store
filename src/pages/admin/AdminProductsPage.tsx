import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Archive, Percent, Plus, Trash2 } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { calculateVariantBomCostSAR, getVariantAvailableUnits } from '../../lib/bom';
import { formatSAR } from '../../lib/money';
import { getUnitsInSameFamily } from '../../lib/units';
import {
  btnGhostCls,
  btnPrimaryCls,
  inputCls,
  labelCls,
  Modal,
  ToggleSwitch,
} from '../../components/ui/Primitives';
import type { BomLine, Product, ProductVariant } from '../../types';

type Tab = 'products' | 'categories' | 'offers';

export const AdminProductsPage: React.FC = () => {
  const {
    state,
    hasPermission,
    saveProduct,
    archiveProduct,
    saveCategory,
    archiveCategory,
    saveDirectOffer,
    deleteDirectOffer,
    saveCoupon,
    toggleCouponActive,
  } = useAppStore();

  const [tab, setTab] = useState<Tab>('products');
  const canSeeCosts = hasPermission('products.costs_view');

  // Product / BOM editor modal
  const [prodModal, setProdModal] = useState(false);
  const [editId, setEditId] = useState<string | undefined>();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState(state.categories[0]?.id ?? '');
  const [isBundle, setIsBundle] = useState(false);
  const [imageUrl, setImageUrl] = useState('./images/prod-harazi.svg');
  const [variants, setVariants] = useState<ProductVariant[]>([]);

  // Category modal
  const [catModal, setCatModal] = useState(false);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  // Offer modal
  const [offerModal, setOfferModal] = useState(false);
  const [offTitle, setOffTitle] = useState('');
  const [offScope, setOffScope] = useState<'all' | 'category'>('category');
  const [offCatId, setOffCatId] = useState(state.categories[0]?.id ?? '');
  const [offType, setOffType] = useState<'percent' | 'fixed_sar'>('percent');
  const [offVal, setOffVal] = useState('10');
  const [offStart, setOffStart] = useState(new Date().toISOString().slice(0, 10));
  const [offEnd, setOffEnd] = useState(new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10));

  // Coupon modal
  const [cpnModal, setCpnModal] = useState(false);
  const [cCode, setCCode] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cType, setCType] = useState<'percent' | 'fixed_sar'>('percent');
  const [cVal, setCVal] = useState('10');
  const [cMin, setCMin] = useState('100');
  const [cLimit, setCLimit] = useState('100');

  const openNewProduct = () => {
    setEditId(undefined);
    setName('');
    setSlug('');
    setShortDescription('');
    setDescription('');
    setCategoryId(state.categories[0]?.id ?? '');
    setIsBundle(false);
    setImageUrl('./images/prod-harazi.svg');
    setVariants([
      {
        id: `var-${Date.now()}`,
        label: '250 جرام',
        optionType: 'الوزن',
        priceSAR: 55,
        sku: `NEW-${Date.now().toString().slice(-3)}`,
        active: true,
        bom: [
          {
            id: `bl-${Date.now()}`,
            inventoryItemId: state.inventoryItems[0]?.id ?? '',
            qty: 250,
            unitId: state.inventoryItems[0]?.baseUnitId ?? 'u-g',
          },
        ],
      },
    ]);
    setProdModal(true);
  };

  const openEditProduct = (p: Product) => {
    setEditId(p.id);
    setName(p.name);
    setSlug(p.slug);
    setShortDescription(p.shortDescription);
    setDescription(p.description);
    setCategoryId(p.categoryId);
    setIsBundle(p.isBundle);
    setImageUrl(p.images[0] ?? './images/prod-harazi.svg');
    setVariants(JSON.parse(JSON.stringify(p.variants)));
    setProdModal(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    saveProduct({
      id: editId,
      name,
      slug: slug || `prod-${Date.now().toString(36)}`,
      shortDescription,
      description,
      categoryId,
      isBundle,
      metaTags: isBundle ? ['بكج'] : ['أفلابن'],
      images: [imageUrl],
      featured: false,
      bestSeller: false,
      active: true,
      variants,
    });
    setProdModal(false);
  };

  const addBomLine = (vIdx: number) => {
    const first = state.inventoryItems[0];
    if (!first) return;
    const newLine: BomLine = {
      id: `bl-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      inventoryItemId: first.id,
      qty: 1,
      unitId: first.baseUnitId,
    };
    setVariants((prev) =>
      prev.map((v, i) => (i === vIdx ? { ...v, bom: [...v.bom, newLine] } : v))
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2749]">المنتجات والبكجات ونظام الوصفة (BOM)</h1>
          <p className="text-sm text-[#0F2749]/60 mt-0.5">
            اربط كل متغير بمكونات الخامات ومواد التغليف لحساب التكلفة التلقائية وهامش الربح
          </p>
        </div>
        {tab === 'products' && (
          <button type="button" onClick={openNewProduct} className={btnPrimaryCls}>
            <Plus className="w-4 h-4" /> منتج أو بكج جديد
          </button>
        )}
        {tab === 'categories' && (
          <button type="button" onClick={() => setCatModal(true)} className={btnPrimaryCls}>
            <Plus className="w-4 h-4" /> فئة جديدة
          </button>
        )}
        {tab === 'offers' && (
          <div className="flex gap-2">
            <button type="button" onClick={() => setOfferModal(true)} className={btnPrimaryCls}>
              <Percent className="w-4 h-4" /> خصم مباشر
            </button>
            <button type="button" onClick={() => setCpnModal(true)} className={btnGhostCls}>
              <Plus className="w-4 h-4" /> كود خصم
            </button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {[
          { id: 'products' as Tab, label: 'المنتجات والبكجات' },
          { id: 'categories' as Tab, label: 'الفئات' },
          { id: 'offers' as Tab, label: 'الخصومات المباشرة والأكواد' },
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
                layoutId="prod-tabs"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                className="absolute inset-0 bg-[#0F2749] rounded-full z-0"
              />
            )}
            <span className="relative z-10">{t.label}</span>
          </button>
        ))}
      </div>

      {/* Products Table */}
      {tab === 'products' && (
        <div className="bg-white rounded-[28px] border border-[#0F2749]/8 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right">
              <thead className="bg-[#FAF9F6] text-xs text-[#0F2749]/65 border-b border-[#0F2749]/8">
                <tr>
                  <th className="py-3 px-4">المنتج / البكج</th>
                  <th className="py-3 px-4">الفئة</th>
                  <th className="py-3 px-4">المتغيرات</th>
                  {canSeeCosts && <th className="py-3 px-4">التكلفة / الهامش (BOM)</th>}
                  <th className="py-3 px-4">المتاح تقريباً</th>
                  <th className="py-3 px-4">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0F2749]/6">
                {state.products.map((p) => {
                  const cat = state.categories.find((c) => c.id === p.categoryId);
                  const v0 = p.variants[0];
                  const cost = v0
                    ? calculateVariantBomCostSAR(v0, state.inventoryItems, state.units, state.settings.costingMethod)
                    : 0;
                  const margin = v0 && v0.priceSAR > 0 ? ((v0.priceSAR - cost) / v0.priceSAR) * 100 : 0;
                  const avail = v0 ? getVariantAvailableUnits(v0, state.inventoryItems, state.units) : 0;
                  return (
                    <tr key={p.id} className={!p.active ? 'opacity-50' : ''}>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img src={p.images[0]} alt="" className="w-11 h-11 rounded-xl bg-[#F2EEE2] object-cover shrink-0" />
                          <div>
                            <div className="font-bold text-[#0F2749]">{p.name}</div>
                            {p.isBundle && (
                              <span className="text-[10px] font-bold bg-[#0F2749] text-white px-2 py-0.5 rounded-full">
                                بكج
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs">{cat?.name ?? '—'}</td>
                      <td className="py-3 px-4 text-xs tabular-nums">
                        {p.variants.map((v) => `${v.label}: ${v.priceSAR} ر.س`).join(' | ')}
                      </td>
                      {canSeeCosts && (
                        <td className="py-3 px-4 text-xs tabular-nums">
                          <div className="font-semibold text-[#6A4733]">تكلفة: {formatSAR(cost)}</div>
                          <div className="text-emerald-800 font-bold">هامش: {margin.toFixed(0)}%</div>
                        </td>
                      )}
                      <td className="py-3 px-4 tabular-nums font-bold">{avail}</td>
                      <td className="py-3 px-4">
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditProduct(p)}
                            className="text-[11px] font-bold bg-[#E0EBF1] text-[#0F2749] px-3 py-1 rounded-full cursor-pointer"
                          >
                            تعديل / BOM
                          </button>
                          <button
                            type="button"
                            onClick={() => archiveProduct(p.id)}
                            className="text-[11px] font-semibold bg-[#FAF9F6] border border-[#0F2749]/12 text-[#0F2749]/70 px-2.5 py-1 rounded-full cursor-pointer"
                          >
                            <Archive className="w-3 h-3 inline ml-1" />
                            {p.active ? 'أرشفة' : 'تفعيل'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Categories Tab */}
      {tab === 'categories' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.categories.map((c) => (
            <div
              key={c.id}
              className={`bg-white rounded-[24px] border border-[#0F2749]/8 p-4 flex items-center gap-4 ${
                !c.active ? 'opacity-50' : ''
              }`}
            >
              <img src={c.image} alt={c.name} className="w-16 h-16 rounded-2xl bg-[#F2EEE2] object-cover shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="font-bold text-[#0F2749]">{c.name}</div>
                <p className="text-xs text-[#0F2749]/60 line-clamp-1">{c.description}</p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-[11px] text-[#0F2749]/50 tabular-nums">
                    {state.products.filter((p) => p.categoryId === c.id).length} منتج
                  </span>
                  <button
                    type="button"
                    onClick={() => archiveCategory(c.id)}
                    className="text-[11px] font-bold text-[#0F2749]/75 hover:text-[#0F2749] cursor-pointer"
                  >
                    {c.active ? 'أرشفة' : 'تفعيل'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Direct Offers & Coupons */}
      {tab === 'offers' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-[28px] border border-[#0F2749]/8 p-5 space-y-3">
            <h2 className="text-base font-bold text-[#0F2749]">التخفيضات المباشرة</h2>
            {state.directOffers.map((o) => (
              <div key={o.id} className="rounded-2xl bg-[#FAF9F6] border border-[#0F2749]/8 p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-sm text-[#0F2749]">{o.title}</div>
                  <div className="text-xs text-[#0F2749]/60 mt-0.5 tabular-nums">
                    {o.scope === 'all'
                      ? 'كل المنتجات'
                      : state.categories.find((c) => c.id === o.categoryId)?.name}
                    {' • '}من {o.startDate} إلى {o.endDate}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteDirectOffer(o.id)}
                  className="p-2 text-[#530600]/70 hover:text-[#530600] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-[28px] border border-[#0F2749]/8 p-5 space-y-3">
            <h2 className="text-base font-bold text-[#0F2749]">أكواد الخصم</h2>
            {state.coupons.map((c) => (
              <div key={c.id} className="rounded-2xl bg-[#FAF9F6] border border-[#0F2749]/8 p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="font-mono font-bold text-sm text-[#0F2749]">{c.code}</div>
                  <div className="text-xs text-[#0F2749]/60 mt-0.5">
                    {c.description} • مستخدم: {c.usedCount}/{c.usageLimit}
                  </div>
                </div>
                <div className="w-12">
                  <ToggleSwitch checked={c.active} onChange={() => toggleCouponActive(c.id)} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ConstructiQ-inspired Product & Variant BOM Builder Modal */}
      <Modal
        open={prodModal}
        onClose={() => setProdModal(false)}
        size="xl"
        title={editId ? `تعديل ${name} ووصفة الـ BOM` : 'إنشاء منتج / بكج جديد مع وصفة BOM'}
        subtitle="يحسب النظام التكلفة وهامش الربح تلقائياً من أصناف المخزون ومواد التغليف"
      >
        <form onSubmit={handleSaveProduct} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>اسم المنتج / البكج *</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>الفئة</label>
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={inputCls}>
                {state.categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>وصف مختصر *</label>
              <input required value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>الصورة</label>
              <select value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className={inputCls}>
                <option value="./images/prod-harazi.svg">كيس قهوة كحلي</option>
                <option value="./images/prod-ethiopian.svg">كيس قهوة كريمي</option>
                <option value="./images/prod-matcha-tin.svg">علبة ماتشا احتفالية</option>
                <option value="./images/prod-mug-navy.svg">مج أفلابن كحلي</option>
                <option value="./images/prod-v60.svg">طقم تقطير V60</option>
                <option value="./images/prod-bundle-brew.svg">بكج التقطير</option>
              </select>
            </div>
          </div>

          <ToggleSwitch checked={isBundle} onChange={setIsBundle} label="هذا المنتج عبارة عن بكج (مكوّن من أكثر من منتج)" />

          {/* Variant BOM Blocks */}
          <div className="space-y-4">
            {variants.map((v, vIdx) => {
              const costSAR = calculateVariantBomCostSAR(v, state.inventoryItems, state.units, state.settings.costingMethod);
              const profitSAR = v.priceSAR - costSAR;
              const marginPct = v.priceSAR > 0 ? (profitSAR / v.priceSAR) * 100 : 0;
              return (
                <div key={v.id} className="rounded-3xl bg-[#FAF9F6] border border-[#0F2749]/12 p-4 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div>
                      <label className={labelCls}>اسم الخيار / المتغير</label>
                      <input
                        value={v.label}
                        onChange={(e) =>
                          setVariants((prev) =>
                            prev.map((x, i) => (i === vIdx ? { ...x, label: e.target.value } : x))
                          )
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>نوع الخيار</label>
                      <select
                        value={v.optionType}
                        onChange={(e) =>
                          setVariants((prev) =>
                            prev.map((x, i) =>
                              i === vIdx
                                ? { ...x, optionType: e.target.value as ProductVariant['optionType'] }
                                : x
                            )
                          )
                        }
                        className={inputCls}
                      >
                        <option value="الوزن">الوزن</option>
                        <option value="اللون">اللون</option>
                        <option value="المقاس">المقاس</option>
                        <option value="النسخة">النسخة</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>سعر البيع (SAR)</label>
                      <input
                        type="number"
                        step="any"
                        value={v.priceSAR}
                        onChange={(e) =>
                          setVariants((prev) =>
                            prev.map((x, i) => (i === vIdx ? { ...x, priceSAR: Number(e.target.value) } : x))
                          )
                        }
                        className={inputCls}
                      />
                    </div>
                    {canSeeCosts && (
                      <div className="rounded-xl bg-[#0F2749] text-white px-3.5 py-2 flex flex-col justify-center tabular-nums">
                        <span className="text-[10px] text-[#E0EBF1]">التكلفة: {formatSAR(costSAR)}</span>
                        <span className="text-xs font-bold">
                          الربح: {formatSAR(profitSAR)} ({marginPct.toFixed(0)}%)
                        </span>
                      </div>
                    )}
                  </div>

                  {/* BOM Lines */}
                  <div className="space-y-2 pt-2 border-t border-[#0F2749]/8">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0F2749]">مكونات الوصفة (BOM + التغليف)</span>
                      <button
                        type="button"
                        onClick={() => addBomLine(vIdx)}
                        className="text-xs font-bold text-[#0F2749] hover:underline cursor-pointer"
                      >
                        + إضافة مكوّن
                      </button>
                    </div>
                    {v.bom.map((bl, bIdx) => (
                      <div key={bl.id} className="grid grid-cols-12 gap-2 items-center">
                        <select
                          value={bl.inventoryItemId}
                          onChange={(e) => {
                            const inv = state.inventoryItems.find((i) => i.id === e.target.value);
                            setVariants((prev) =>
                              prev.map((x, i) =>
                                i === vIdx
                                  ? {
                                      ...x,
                                      bom: x.bom.map((b, bi) =>
                                        bi === bIdx
                                          ? { ...b, inventoryItemId: e.target.value, unitId: inv?.baseUnitId ?? b.unitId }
                                          : b
                                      ),
                                    }
                                  : x
                              )
                            );
                          }}
                          className={`${inputCls} col-span-6`}
                        >
                          {state.inventoryItems.map((i) => (
                            <option key={i.id} value={i.id}>{i.name}</option>
                          ))}
                        </select>
                        <input
                          type="number"
                          step="any"
                          value={bl.qty}
                          onChange={(e) =>
                            setVariants((prev) =>
                              prev.map((x, i) =>
                                i === vIdx
                                  ? {
                                      ...x,
                                      bom: x.bom.map((b, bi) =>
                                        bi === bIdx ? { ...b, qty: Number(e.target.value) } : b
                                      ),
                                    }
                                  : x
                              )
                            )
                          }
                          className={`${inputCls} col-span-3`}
                        />
                        <select
                          value={bl.unitId}
                          onChange={(e) =>
                            setVariants((prev) =>
                              prev.map((x, i) =>
                                i === vIdx
                                  ? {
                                      ...x,
                                      bom: x.bom.map((b, bi) =>
                                        bi === bIdx ? { ...b, unitId: e.target.value } : b
                                      ),
                                    }
                                  : x
                              )
                            )
                          }
                          className={`${inputCls} col-span-2`}
                        >
                          {getUnitsInSameFamily(
                            state.inventoryItems.find((i) => i.id === bl.inventoryItemId)?.baseUnitId ?? 'u-g',
                            state.units
                          ).map((u) => (
                            <option key={u.id} value={u.id}>{u.shortName}</option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            setVariants((prev) =>
                              prev.map((x, i) =>
                                i === vIdx ? { ...x, bom: x.bom.filter((_, bi) => bi !== bIdx) } : x
                              )
                            )
                          }
                          className="col-span-1 flex justify-center text-[#530600] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <button type="submit" className={`${btnPrimaryCls} w-full py-3`}>
            حفظ المنتج والوصفة
          </button>
        </form>
      </Modal>

      {/* Category Modal */}
      <Modal open={catModal} onClose={() => setCatModal(false)} size="md" title="إضافة فئة جديدة">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveCategory({
              name: catName,
              slug: `cat-${Date.now().toString(36)}`,
              description: catDesc,
              image: './images/prod-harazi.svg',
              sortOrder: state.categories.length + 1,
              active: true,
            });
            setCatModal(false);
            setCatName('');
            setCatDesc('');
          }}
          className="space-y-4"
        >
          <div>
            <label className={labelCls}>اسم الفئة *</label>
            <input required value={catName} onChange={(e) => setCatName(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>الوصف</label>
            <input value={catDesc} onChange={(e) => setCatDesc(e.target.value)} className={inputCls} />
          </div>
          <button type="submit" className={`${btnPrimaryCls} w-full py-3`}>حفظ الفئة</button>
        </form>
      </Modal>

      {/* Direct Offer Modal */}
      <Modal open={offerModal} onClose={() => setOfferModal(false)} size="md" title="إضافة تخفيض مباشر">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveDirectOffer({
              title: offTitle,
              description: offTitle,
              scope: offScope,
              categoryId: offScope === 'category' ? offCatId : undefined,
              discountType: offType,
              value: Number(offVal) || 0,
              startDate: offStart,
              endDate: offEnd,
              active: true,
            });
            setOfferModal(false);
            setOffTitle('');
          }}
          className="space-y-4"
        >
          <div>
            <label className={labelCls}>عنوان العرض *</label>
            <input required value={offTitle} onChange={(e) => setOffTitle(e.target.value)} placeholder="مثال: خصم 15% على الأكواب" className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>النطاق</label>
              <select value={offScope} onChange={(e) => setOffScope(e.target.value as 'all' | 'category')} className={inputCls}>
                <option value="all">كل المنتجات</option>
                <option value="category">فئة محددة</option>
              </select>
            </div>
            {offScope === 'category' && (
              <div>
                <label className={labelCls}>الفئة</label>
                <select value={offCatId} onChange={(e) => setOffCatId(e.target.value)} className={inputCls}>
                  {state.categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>نوع الخصم</label>
              <select value={offType} onChange={(e) => setOffType(e.target.value as 'percent' | 'fixed_sar')} className={inputCls}>
                <option value="percent">نسبة مئوية (%)</option>
                <option value="fixed_sar">مبلغ ثابت (ر.س)</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>القيمة *</label>
              <input required type="number" value={offVal} onChange={(e) => setOffVal(e.target.value)} className={inputCls} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>تاريخ البداية</label>
              <input type="date" value={offStart} onChange={(e) => setOffStart(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>تاريخ النهاية</label>
              <input type="date" value={offEnd} onChange={(e) => setOffEnd(e.target.value)} className={inputCls} />
            </div>
          </div>
          <button type="submit" className={`${btnPrimaryCls} w-full py-3`}>تفعيل العرض</button>
        </form>
      </Modal>

      {/* Coupon Modal */}
      <Modal open={cpnModal} onClose={() => setCpnModal(false)} size="md" title="إضافة كود خصم">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveCoupon({
              code: cCode.trim().toUpperCase(),
              description: cDesc || `خصم ${cVal}`,
              discountType: cType,
              value: Number(cVal) || 0,
              minOrderSAR: Number(cMin) || 0,
              usageLimit: Number(cLimit) || 0,
              startDate: offStart,
              endDate: offEnd,
              active: true,
            });
            setCpnModal(false);
            setCCode('');
            setCDesc('');
          }}
          className="space-y-4"
        >
          <div>
            <label className={labelCls}>كود الخصم *</label>
            <input required value={cCode} onChange={(e) => setCCode(e.target.value)} placeholder="SAVE20" className={`${inputCls} font-mono uppercase`} />
          </div>
          <div>
            <label className={labelCls}>الوصف</label>
            <input value={cDesc} onChange={(e) => setCDesc(e.target.value)} className={inputCls} />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <select value={cType} onChange={(e) => setCType(e.target.value as 'percent' | 'fixed_sar')} className={inputCls}>
              <option value="percent">%</option>
              <option value="fixed_sar">ر.س</option>
            </select>
            <input required type="number" value={cVal} onChange={(e) => setCVal(e.target.value)} placeholder="القيمة" className={inputCls} />
            <input type="number" value={cMin} onChange={(e) => setCMin(e.target.value)} placeholder="الحد الأدنى" className={inputCls} />
          </div>
          <input type="number" value={cLimit} onChange={(e) => setCLimit(e.target.value)} placeholder="حد الاستخدام" className={inputCls} />
          <button type="submit" className={`${btnPrimaryCls} w-full py-3`}>حفظ الكود</button>
        </form>
      </Modal>
    </div>
  );
};
