import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Pencil, Plus, RotateCcw, Trash2, Type } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { ALL_PERMISSIONS, PAYMENT_KIND_LABELS } from '../../lib/constants';
import {
  btnGhostCls,
  btnPrimaryCls,
  inputCls,
  labelCls,
  Modal,
  ToggleSwitch,
} from '../../components/ui/Primitives';
import type {
  PaymentAccount,
  PaymentAccountKind,
  ShippingCity,
  ShippingOption,
} from '../../types';

type Tab = 'general' | 'currencies' | 'shipping' | 'payments' | 'users';

export const AdminSettingsPage: React.FC = () => {
  const {
    state,
    updateSettings,
    updateFreeShipping,
    updateCurrencies,
    setCostingMethod,
    savePaymentAccount,
    togglePaymentAccountActive,
    saveShippingCity,
    toggleShippingCityActive,
    saveUser,
    resetDemoData,
  } = useAppStore();

  const [tab, setTab] = useState<Tab>('general');
  const [fs, setFs] = useState(state.settings.freeShipping);
  const [rates, setRates] = useState(state.currencies.map((c) => ({ ...c })));

  // Shipping City Add/Edit Modal State
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [editingCityId, setEditingCityId] = useState<string | undefined>();
  const [cityRegion, setCityRegion] = useState('');
  const [cityName, setCityName] = useState('');
  const [cityActive, setCityActive] = useState(true);
  const [cityOptions, setCityOptions] = useState<ShippingOption[]>([]);

  // Payment Account Add/Edit Modal State
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [editingPayId, setEditingPayId] = useState<string | undefined>();
  const [payName, setPayName] = useState('');
  const [payKind, setPayKind] = useState<PaymentAccountKind>('bank');
  const [payNumber, setPayNumber] = useState('');
  const [payHolder, setPayHolder] = useState('');
  const [payInstructions, setPayInstructions] = useState('');
  const [payOpening, setPayOpening] = useState('0');
  const [payActive, setPayActive] = useState(true);

  const openNewCity = () => {
    setEditingCityId(undefined);
    setCityRegion('وادي حضرموت');
    setCityName('');
    setCityActive(true);
    setCityOptions([
      { id: `opt-${Date.now()}-1`, label: 'استلام من المكتب', priceSAR: 5, etaText: 'خلال نفس اليوم', active: true },
      { id: `opt-${Date.now()}-2`, label: 'توصيل للمنزل', priceSAR: 12, etaText: 'خلال 24 ساعة', active: true },
    ]);
    setCityModalOpen(true);
  };

  const openEditCity = (c: ShippingCity) => {
    setEditingCityId(c.id);
    setCityRegion(c.regionName);
    setCityName(c.cityName);
    setCityActive(c.active);
    setCityOptions(c.options.map((o) => ({ ...o })));
    setCityModalOpen(true);
  };

  const handleSaveCity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityRegion.trim() || !cityName.trim() || cityOptions.length === 0) return;
    saveShippingCity({
      id: editingCityId,
      regionName: cityRegion.trim(),
      cityName: cityName.trim(),
      active: cityActive,
      options: cityOptions.map((o) => ({
        ...o,
        label: o.label.trim(),
        priceSAR: Math.max(0, Number(o.priceSAR) || 0),
        etaText: o.etaText.trim() || '1–2 يوم عمل',
      })),
    });
    setCityModalOpen(false);
  };

  const openNewPay = () => {
    setEditingPayId(undefined);
    setPayName('');
    setPayKind('wallet');
    setPayNumber('');
    setPayHolder('مؤسسة أفلابن للتجارة');
    setPayInstructions('');
    setPayOpening('0');
    setPayActive(true);
    setPayModalOpen(true);
  };

  const openEditPay = (a: PaymentAccount) => {
    setEditingPayId(a.id);
    setPayName(a.name);
    setPayKind(a.kind);
    setPayNumber(a.accountNumber);
    setPayHolder(a.accountHolder);
    setPayInstructions(a.instructions ?? '');
    setPayOpening(String(a.openingBalanceSAR));
    setPayActive(a.active);
    setPayModalOpen(true);
  };

  const handleSavePay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payName.trim() || !payNumber.trim()) return;
    savePaymentAccount({
      id: editingPayId,
      name: payName.trim(),
      kind: payKind,
      accountNumber: payNumber.trim(),
      accountHolder: payHolder.trim() || 'متجر أفلابن',
      instructions: payInstructions.trim() || undefined,
      openingBalanceSAR: Number(payOpening) || 0,
      active: payActive,
    });
    setPayModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2749]">الإعدادات والصلاحيات</h1>
          <p className="text-sm text-[#0F2749]/60 mt-0.5">
            العملات وأسعار الصرف، طريقة التكلفة، المناطق وخيارات الشحن، وحسابات الدفع
          </p>
        </div>
        <button type="button" onClick={resetDemoData} className={btnGhostCls}>
          <RotateCcw className="w-4 h-4" />
          إعادة تعيين البيانات التجريبية
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {[
          { id: 'general' as Tab, label: 'عام والتكلفة' },
          { id: 'currencies' as Tab, label: 'العملات وأسعار الصرف' },
          { id: 'shipping' as Tab, label: 'المناطق والشحن' },
          { id: 'payments' as Tab, label: 'حسابات الدفع' },
          { id: 'users' as Tab, label: 'المستخدمون والصلاحيات' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`relative isolate px-4 py-2 rounded-full text-xs sm:text-sm font-bold shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2749]/30 transition ${
              tab === t.id
                ? 'text-white'
                : 'bg-white border border-[#0F2749]/10 text-[#0F2749]/75 hover:text-[#0F2749]'
            }`}
          >
            {tab === t.id && (
              <motion.span
                layoutId="set-tabs"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                className="absolute inset-0 bg-[#0F2749] rounded-full z-0"
              />
            )}
            <span className="relative z-10">{t.label}</span>
          </button>
        ))}
      </div>

      {/* General */}
      {tab === 'general' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-[28px] border border-[#0F2749]/8 p-6 space-y-5">
            <h2 className="text-base font-bold text-[#0F2749]">قواعد التشغيل والتكلفة</h2>

            <div>
              <label className={labelCls}>طريقة حساب تكلفة المخزون</label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setCostingMethod('weighted_avg')}
                  className={`rounded-2xl p-3 text-xs font-bold border cursor-pointer ${
                    state.settings.costingMethod === 'weighted_avg'
                      ? 'bg-[#0F2749] text-white border-[#0F2749]'
                      : 'bg-[#FAF8F2] border-[#0F2749]/12'
                  }`}
                >
                  المتوسط المرجح
                </button>
                <button
                  type="button"
                  onClick={() => setCostingMethod('last_purchase')}
                  className={`rounded-2xl p-3 text-xs font-bold border cursor-pointer ${
                    state.settings.costingMethod === 'last_purchase'
                      ? 'bg-[#0F2749] text-white border-[#0F2749]'
                      : 'bg-[#FAF8F2] border-[#0F2749]/12'
                  }`}
                >
                  آخر سعر شراء
                </button>
              </div>
            </div>

            <ToggleSwitch
              checked={state.settings.allowDiscountStacking}
              onChange={(v) => updateSettings({ allowDiscountStacking: v })}
              label="السماح بالجمع بين كود الخصم والخصم المباشر"
              description="الافتراضي: مغلق (يُمنع الجمع)، يمكنك فتحه من هنا في أي وقت"
            />
          </div>

          <div className="bg-white rounded-[28px] border border-[#0F2749]/8 p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0F2749] flex items-center gap-2">
              <Type className="w-4 h-4" /> الخط العربي المعتمد
            </h2>
            <div className="rounded-2xl bg-[#0F2749] text-white p-5 space-y-2">
              <div className="text-lg font-bold">خط ثمانية — Thmanyah Sans</div>
              <p className="text-xs text-[#E0EBF1]/85 leading-relaxed">
                مفعّل رسمياً بجميع أوزانه (خفيف، عادي، متوسط، عريض، ثقيل) محلياً عبر المتجر ولوحة الإدارة.
              </p>
              <div className="pt-2 flex flex-wrap gap-2 text-[11px]">
                <span className="bg-white/15 px-2.5 py-1 rounded-full font-light">خفيف 300</span>
                <span className="bg-white/15 px-2.5 py-1 rounded-full font-normal">عادي 400</span>
                <span className="bg-white/15 px-2.5 py-1 rounded-full font-medium">متوسط 500</span>
                <span className="bg-white/15 px-2.5 py-1 rounded-full font-bold">عريض 700</span>
                <span className="bg-white/15 px-2.5 py-1 rounded-full font-black">ثقيل 900</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Currencies */}
      {tab === 'currencies' && (
        <div className="bg-white rounded-[28px] border border-[#0F2749]/8 p-6 space-y-4">
          <p className="text-xs text-[#0F2749]/65">
            الريال السعودي (SAR) هو العملة الأساسية. تعديل أسعار الصرف هنا يؤثر على الطلبات الجديدة فقط دون تغيير أي تقارير سابقة.
          </p>
          <div className="space-y-3">
            {rates.map((c, idx) => (
              <div key={c.code} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center bg-[#FAF8F2] p-4 rounded-2xl">
                <div>
                  <div className="font-bold text-[#0F2749]">{c.name} ({c.code})</div>
                  <div className="text-xs text-[#0F2749]/55">{c.isBase ? 'العملة الأساسية' : `${c.decimals} خانات عشرية`}</div>
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>كم {c.code} يعادل 1 SAR</label>
                  <input
                    disabled={c.isBase}
                    type="number"
                    step="any"
                    value={c.ratePerSAR}
                    onChange={(e) =>
                      setRates((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, ratePerSAR: Number(e.target.value) } : x))
                      )
                    }
                    className={inputCls}
                  />
                </div>
                <div className="w-12 justify-self-end">
                  {!c.isBase && (
                    <ToggleSwitch
                      checked={c.enabled}
                      onChange={(en) =>
                        setRates((prev) => prev.map((x, i) => (i === idx ? { ...x, enabled: en } : x)))
                      }
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => updateCurrencies(rates)} className={btnPrimaryCls}>
            حفظ العملات وأسعار الصرف
          </button>
        </div>
      )}

      {/* Shipping & Zones CRUD */}
      {tab === 'shipping' && (
        <div className="space-y-5">
          <div className="bg-white rounded-[28px] border border-[#0F2749]/8 p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0F2749]">قواعد الشحن المجاني المرنة</h2>
            <ToggleSwitch
              checked={fs.minOrderEnabled}
              onChange={(v) => setFs({ ...fs, minOrderEnabled: v })}
              label="تفعيل الشحن المجاني عند حد أدنى للطلب"
            />
            {fs.minOrderEnabled && (
              <div className="max-w-xs">
                <label className={labelCls}>الحد الأدنى للطلب (ر.س)</label>
                <input
                  type="number"
                  value={fs.minOrderSAR}
                  onChange={(e) => setFs({ ...fs, minOrderSAR: Number(e.target.value) })}
                  className={inputCls}
                />
              </div>
            )}
            <div className="pt-3 border-t border-[#0F2749]/8 space-y-3">
              <ToggleSwitch
                checked={fs.campaignEnabled}
                onChange={(v) => setFs({ ...fs, campaignEnabled: v })}
                label="تفعيل حملة شحن مجاني شاملة لفترة محددة"
              />
              {fs.campaignEnabled && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input value={fs.campaignLabel} onChange={(e) => setFs({ ...fs, campaignLabel: e.target.value })} placeholder="عنوان الحملة" className={inputCls} />
                  <input type="date" value={fs.campaignStart} onChange={(e) => setFs({ ...fs, campaignStart: e.target.value })} className={inputCls} />
                  <input type="date" value={fs.campaignEnd} onChange={(e) => setFs({ ...fs, campaignEnd: e.target.value })} className={inputCls} />
                </div>
              )}
            </div>
            <button type="button" onClick={() => updateFreeShipping(fs)} className={btnPrimaryCls}>
              حفظ قواعد الشحن المجاني
            </button>
          </div>

          <div className="bg-white rounded-[28px] border border-[#0F2749]/8 p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#0F2749]">مناطق ومدن الشحن وخيارات التسليم</h2>
                <p className="text-xs text-[#0F2749]/60 mt-0.5">أضف أو عدّل المناطق والمدن وأسعار الاستلام والتوصيل لكل مدينة</p>
              </div>
              <button type="button" onClick={openNewCity} className={btnPrimaryCls}>
                <Plus className="w-4 h-4" />
                إضافة منطقة / مدينة
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {state.shippingCities.map((c) => (
                <div
                  key={c.id}
                  className={`rounded-2xl bg-[#FAF8F2] border border-[#0F2749]/8 p-4 space-y-3 ${
                    !c.active ? 'opacity-55' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-[#0F2749]">{c.cityName}</div>
                      <div className="text-[11px] text-[#0F2749]/55">{c.regionName}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditCity(c)}
                        className="inline-flex items-center gap-1 rounded-full bg-white border border-[#0F2749]/12 px-3 py-1.5 text-[11px] font-bold text-[#0F2749] hover:bg-[#0F2749] hover:text-white transition cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" /> تعديل
                      </button>
                      <div className="w-11">
                        <ToggleSwitch checked={c.active} onChange={() => toggleShippingCityActive(c.id)} />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-1.5 text-xs text-[#0F2749]/80 pt-2 border-t border-[#0F2749]/8">
                    {c.options.map((o) => (
                      <div key={o.id} className={`flex justify-between gap-2 ${!o.active ? 'line-through opacity-50' : ''}`}>
                        <span>{o.label} <span className="text-[#0F2749]/45">({o.etaText})</span></span>
                        <span className="font-bold tabular-nums shrink-0">{o.priceSAR} ر.س</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Payment Accounts CRUD */}
      {tab === 'payments' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-[#0F2749]/65">
              يمكنك إضافة أو تعديل أو تعطيل أي حساب بنكي أو محفظة إلكترونية أو شركة صرافة (لا تُحذف الحسابات المرتبطة بحمايةً للسجلات).
            </p>
            <button type="button" onClick={openNewPay} className={btnPrimaryCls}>
              <Plus className="w-4 h-4" />
              إضافة حساب دفع
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {state.paymentAccounts.map((a) => (
              <div
                key={a.id}
                className={`bg-white rounded-[24px] border border-[#0F2749]/8 p-5 space-y-3 ${
                  !a.active ? 'opacity-55' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10.5px] font-bold bg-[#E0EBF1] text-[#0F2749] px-2.5 py-0.5 rounded-full">
                      {PAYMENT_KIND_LABELS[a.kind]}
                    </span>
                    <h3 className="font-bold text-[#0F2749] mt-2">{a.name}</h3>
                  </div>
                  <div className="w-11">
                    <ToggleSwitch checked={a.active} onChange={() => togglePaymentAccountActive(a.id)} />
                  </div>
                </div>
                <div className="text-xs font-mono font-semibold text-[#0F2749]/80">{a.accountNumber}</div>
                <div className="text-xs text-[#0F2749]/60">{a.accountHolder}</div>
                <div className="pt-2 border-t border-[#0F2749]/6 flex items-center justify-between">
                  <span className="text-[11px] text-[#0F2749]/50 tabular-nums">
                    افتتاحي: {a.openingBalanceSAR} ر.س
                  </span>
                  <button
                    type="button"
                    onClick={() => openEditPay(a)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#FAF8F2] border border-[#0F2749]/12 px-3 py-1.5 text-[11px] font-bold text-[#0F2749] hover:bg-[#0F2749] hover:text-white transition cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" /> تعديل
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Users & Fine-grained Permissions */}
      {tab === 'users' && (
        <div className="space-y-4">
          {state.users.map((u) => (
            <div key={u.id} className="bg-white rounded-[28px] border border-[#0F2749]/8 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-[#0F2749]">{u.name}</h3>
                  <p className="text-xs text-[#0F2749]/60">{u.roleTitle} • {u.email}</p>
                </div>
                <span className="text-xs font-bold bg-[#E0EBF1] text-[#0F2749] px-3 py-1 rounded-full tabular-nums">
                  {u.permissions.length} صلاحية مفعلة
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {ALL_PERMISSIONS.map((perm) => {
                  const has = u.permissions.includes(perm.key);
                  return (
                    <button
                      key={perm.key}
                      type="button"
                      onClick={() =>
                        saveUser({
                          ...u,
                          permissions: has
                            ? u.permissions.filter((k) => k !== perm.key)
                            : [...u.permissions, perm.key],
                        })
                      }
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                        has
                          ? 'bg-[#0F2749] text-white border-[#0F2749]'
                          : 'bg-[#FAF8F2] text-[#0F2749]/55 border-[#0F2749]/12'
                      }`}
                    >
                      {perm.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Shipping City Add / Edit Modal */}
      <Modal
        open={cityModalOpen}
        onClose={() => setCityModalOpen(false)}
        title={editingCityId ? `تعديل ${cityName}` : 'إضافة منطقة / مدينة جديدة'}
        subtitle="حدّد خيارات التسليم (استلام من المكتب / توصيل) وأسعارها لهذه المدينة"
      >
        <form onSubmit={handleSaveCity} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>المنطقة *</label>
              <input
                required
                value={cityRegion}
                onChange={(e) => setCityRegion(e.target.value)}
                placeholder="مثال: وادي حضرموت"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>المدينة *</label>
              <input
                required
                value={cityName}
                onChange={(e) => setCityName(e.target.value)}
                placeholder="مثال: الغرفة / دوعن"
                className={inputCls}
              />
            </div>
          </div>

          <ToggleSwitch checked={cityActive} onChange={setCityActive} label="المدينة مفعّلة في صفحة إتمام الطلب" />

          <div className="space-y-2.5 pt-2 border-t border-[#0F2749]/8">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0F2749]">خيارات التسليم والأسعار</span>
              <button
                type="button"
                onClick={() =>
                  setCityOptions((prev) => [
                    ...prev,
                    { id: `opt-${Date.now()}`, label: '', priceSAR: 10, etaText: 'خلال 24 ساعة', active: true },
                  ])
                }
                className="text-xs font-bold text-[#0F2749] hover:underline cursor-pointer"
              >
                + إضافة خيار
              </button>
            </div>
            {cityOptions.map((opt, idx) => (
              <div key={opt.id} className="rounded-2xl bg-[#FAF8F2] p-3 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <input
                  required
                  value={opt.label}
                  onChange={(e) =>
                    setCityOptions((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x))
                    )
                  }
                  placeholder="مثال: توصيل للمنزل"
                  className={`${inputCls} sm:col-span-5`}
                />
                <input
                  required
                  type="number"
                  min="0"
                  step="any"
                  value={opt.priceSAR}
                  onChange={(e) =>
                    setCityOptions((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, priceSAR: Number(e.target.value) } : x))
                    )
                  }
                  placeholder="السعر (ر.س)"
                  className={`${inputCls} sm:col-span-2`}
                />
                <input
                  value={opt.etaText}
                  onChange={(e) =>
                    setCityOptions((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, etaText: e.target.value } : x))
                    )
                  }
                  placeholder="المدة"
                  className={`${inputCls} sm:col-span-4`}
                />
                <button
                  type="button"
                  disabled={cityOptions.length <= 1}
                  onClick={() => setCityOptions((prev) => prev.filter((_, i) => i !== idx))}
                  className="sm:col-span-1 flex justify-center text-[#530600] disabled:opacity-25 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <button type="submit" className={`${btnPrimaryCls} w-full py-3`}>
            حفظ المنطقة وخيارات التسليم
          </button>
        </form>
      </Modal>

      {/* Payment Account Add / Edit Modal */}
      <Modal
        open={payModalOpen}
        onClose={() => setPayModalOpen(false)}
        size="md"
        title={editingPayId ? `تعديل ${payName}` : 'إضافة حساب دفع جديد'}
        subtitle="بنك، محفظة إلكترونية، أو شركة صرافة"
      >
        <form onSubmit={handleSavePay} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>اسم الحساب / المحفظة *</label>
              <input
                required
                value={payName}
                onChange={(e) => setPayName(e.target.value)}
                placeholder="مثال: جيب / بنك عدن"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>النوع</label>
              <select
                value={payKind}
                onChange={(e) => setPayKind(e.target.value as PaymentAccountKind)}
                className={inputCls}
              >
                <option value="bank">حساب بنكي</option>
                <option value="wallet">محفظة إلكترونية</option>
                <option value="exchange">شركة صرافة</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelCls}>رقم الحساب / المحفظة / اسم المستلم *</label>
            <input
              required
              value={payNumber}
              onChange={(e) => setPayNumber(e.target.value)}
              className={inputCls}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>اسم صاحب الحساب</label>
              <input value={payHolder} onChange={(e) => setPayHolder(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>الرصيد الافتتاحي (SAR)</label>
              <input
                type="number"
                step="any"
                value={payOpening}
                onChange={(e) => setPayOpening(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
          <div>
            <label className={labelCls}>تعليمات التحويل للعميل (اختياري)</label>
            <textarea
              rows={2}
              value={payInstructions}
              onChange={(e) => setPayInstructions(e.target.value)}
              className={inputCls}
            />
          </div>
          <ToggleSwitch checked={payActive} onChange={setPayActive} label="مفعّل للعملاء في صفحة إتمام الطلب" />
          <button type="submit" className={`${btnPrimaryCls} w-full py-3`}>
            حفظ حساب الدفع
          </button>
        </form>
      </Modal>
    </div>
  );
};
