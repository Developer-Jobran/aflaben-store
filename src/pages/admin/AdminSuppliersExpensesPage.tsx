import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Plus, Wallet } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { formatArabicDate, formatMoney, formatSAR, getCurrency } from '../../lib/money';
import { btnPrimaryCls, btnSecondaryCls, inputCls, labelCls, Modal } from '../../components/ui/Primitives';
import type { CurrencyCode } from '../../types';

export const AdminSuppliersExpensesPage: React.FC = () => {
  const {
    state,
    getSupplierBalanceSAR,
    saveSupplier,
    recordSupplierPayment,
    recordExpense,
  } = useAppStore();

  const [tab, setTab] = useState<'suppliers' | 'expenses'>('suppliers');
  const [supModal, setSupModal] = useState(false);
  const [sName, setSName] = useState('');
  const [sPhone, setSPhone] = useState('');
  const [sCity, setSCity] = useState('');
  const [sOpen, setSOpen] = useState('0');

  const [payModal, setPayModal] = useState(false);
  const [paySupId, setPaySupId] = useState('');
  const [payAccId, setPayAccId] = useState(state.paymentAccounts[0]?.id ?? '');
  const [payCurr, setPayCurr] = useState<CurrencyCode>('SAR');
  const [payAmt, setPayAmt] = useState('');
  const [payNote, setPayNote] = useState('');

  const [expModal, setExpModal] = useState(false);
  const [eTitle, setETitle] = useState('');
  const [eCat, setECat] = useState(state.expenseCategories[0]?.id ?? '');
  const [eAcc, setEAcc] = useState(state.paymentAccounts[0]?.id ?? '');
  const [eCurr, setECurr] = useState<CurrencyCode>('SAR');
  const [eAmt, setEAmt] = useState('');
  const [eDate, setEDate] = useState(new Date().toISOString().slice(0, 10));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F2749]">الموردون والمصاريف التشغيلية</h1>
          <p className="text-sm text-[#0F2749]/60 mt-0.5">
            إدارة أرصدة الموردين الآجلة وكشوفاتهم وتسجيل المصاريف مع لقطة سعر الصرف
          </p>
        </div>
        {tab === 'suppliers' ? (
          <button type="button" onClick={() => setSupModal(true)} className={btnPrimaryCls}>
            <Plus className="w-4 h-4" /> مورد جديد
          </button>
        ) : (
          <button type="button" onClick={() => setExpModal(true)} className={btnPrimaryCls}>
            <Plus className="w-4 h-4" /> تسجيل مصروف
          </button>
        )}
      </div>

      <div className="flex gap-2">
        {[
          { id: 'suppliers' as const, label: 'الموردون ودفعات السداد' },
          { id: 'expenses' as const, label: 'المصاريف التشغيلية' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`relative isolate px-4 py-2 rounded-full text-xs sm:text-sm font-bold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2749]/30 transition ${
              tab === t.id ? 'text-white' : 'bg-white border border-[#0F2749]/10 text-[#0F2749]/75 hover:text-[#0F2749]'
            }`}
          >
            {tab === t.id && (
              <motion.span
                layoutId="sup-tabs"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                className="absolute inset-0 bg-[#0F2749] rounded-full z-0"
              />
            )}
            <span className="relative z-10">{t.label}</span>
          </button>
        ))}
      </div>

      {tab === 'suppliers' ? (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {state.suppliers.map((s) => {
              const due = getSupplierBalanceSAR(s.id);
              return (
                <div key={s.id} className="bg-white rounded-[24px] border border-[#0F2749]/8 p-5 space-y-3">
                  <div>
                    <h3 className="font-bold text-[#0F2749]">{s.name}</h3>
                    <p className="text-xs text-[#0F2749]/60 mt-0.5">
                      {s.city} • {s.phone}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FAF9F6] p-3 flex items-center justify-between">
                    <span className="text-xs text-[#0F2749]/65">الرصيد المستحق</span>
                    <span className={`text-sm font-bold tabular-nums ${due > 0 ? 'text-[#530600]' : 'text-emerald-800'}`}>
                      {formatSAR(due)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPaySupId(s.id);
                      setPayModal(true);
                    }}
                    className={`${btnSecondaryCls} w-full`}
                  >
                    <Wallet className="w-3.5 h-3.5" /> تسجيل دفعة سداد
                  </button>
                </div>
              );
            })}
          </div>

          <div className="bg-white rounded-[28px] border border-[#0F2749]/8 overflow-hidden">
            <div className="px-5 py-4 border-b border-[#0F2749]/8 text-sm font-bold text-[#0F2749]">
              سجل دفعات الموردين
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-right">
                <thead className="bg-[#FAF9F6] text-xs text-[#0F2749]/65">
                  <tr>
                    <th className="py-3 px-4">المورد</th>
                    <th className="py-3 px-4">الحساب المدفوع منه</th>
                    <th className="py-3 px-4">المبلغ</th>
                    <th className="py-3 px-4">ملاحظة</th>
                    <th className="py-3 px-4">التاريخ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0F2749]/6">
                  {state.supplierPayments.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 px-4 font-semibold">{state.suppliers.find((s) => s.id === p.supplierId)?.name}</td>
                      <td className="py-3 px-4 text-xs">{state.paymentAccounts.find((a) => a.id === p.paymentAccountId)?.name}</td>
                      <td className="py-3 px-4 tabular-nums font-bold">
                        {formatMoney(p.amountInCurrency, getCurrency(state.currencies, p.currency))}
                        <div className="text-[10.5px] text-[#0F2749]/50">{formatSAR(p.amountSAR)}</div>
                      </td>
                      <td className="py-3 px-4 text-xs">{p.note ?? '—'}</td>
                      <td className="py-3 px-4 text-xs text-[#0F2749]/60">{formatArabicDate(p.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-[28px] border border-[#0F2749]/8 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right">
              <thead className="bg-[#FAF9F6] text-xs text-[#0F2749]/65 border-b border-[#0F2749]/8">
                <tr>
                  <th className="py-3 px-4">الوصف</th>
                  <th className="py-3 px-4">التصنيف</th>
                  <th className="py-3 px-4">الحساب</th>
                  <th className="py-3 px-4">المبلغ (لقطة الصرف)</th>
                  <th className="py-3 px-4">التاريخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0F2749]/6">
                {state.expenses.map((e) => (
                  <tr key={e.id}>
                    <td className="py-3 px-4 font-semibold text-[#0F2749]">{e.title}</td>
                    <td className="py-3 px-4 text-xs">
                      <span className="bg-[#E0EBF1]/70 text-[#0F2749] px-2.5 py-0.5 rounded-full font-semibold">
                        {state.expenseCategories.find((c) => c.id === e.categoryId)?.name}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs">{state.paymentAccounts.find((a) => a.id === e.paymentAccountId)?.name}</td>
                    <td className="py-3 px-4 tabular-nums font-bold">
                      {formatMoney(e.amountInCurrency, getCurrency(state.currencies, e.currency))}
                      <div className="text-[10.5px] text-[#0F2749]/50">{formatSAR(e.amountSAR)}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#0F2749]/60">{e.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Supplier Modal */}
      <Modal open={supModal} onClose={() => setSupModal(false)} size="md" title="إضافة مورد جديد">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveSupplier({ name: sName, phone: sPhone, city: sCity, openingBalanceSAR: Number(sOpen) || 0, active: true });
            setSupModal(false);
            setSName('');
            setSPhone('');
            setSCity('');
          }}
          className="space-y-3"
        >
          <div><label className={labelCls}>اسم المورد *</label><input required value={sName} onChange={(e) => setSName(e.target.value)} className={inputCls} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className={labelCls}>الهاتف</label><input value={sPhone} onChange={(e) => setSPhone(e.target.value)} className={inputCls} /></div>
            <div><label className={labelCls}>المدينة</label><input value={sCity} onChange={(e) => setSCity(e.target.value)} className={inputCls} /></div>
          </div>
          <div><label className={labelCls}>رصيد افتتاحي مستحق (SAR)</label><input type="number" step="any" value={sOpen} onChange={(e) => setSOpen(e.target.value)} className={inputCls} /></div>
          <button type="submit" className={`${btnPrimaryCls} w-full py-3`}>حفظ المورد</button>
        </form>
      </Modal>

      {/* Supplier Payment Modal */}
      <Modal open={payModal} onClose={() => setPayModal(false)} size="md" title="تسجيل دفعة سداد لمورد">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            recordSupplierPayment({
              supplierId: paySupId,
              paymentAccountId: payAccId,
              amountInCurrency: Number(payAmt),
              currency: payCurr,
              note: payNote,
            });
            setPayModal(false);
            setPayAmt('');
            setPayNote('');
          }}
          className="space-y-3"
        >
          <div>
            <label className={labelCls}>الحساب المدفوع منه</label>
            <select value={payAccId} onChange={(e) => setPayAccId(e.target.value)} className={inputCls}>
              {state.paymentAccounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>العملة</label>
              <select value={payCurr} onChange={(e) => setPayCurr(e.target.value as CurrencyCode)} className={inputCls}>
                {state.currencies.map((c) => <option key={c.code} value={c.code}>{c.code}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>المبلغ *</label>
              <input required type="number" step="any" min="0.01" value={payAmt} onChange={(e) => setPayAmt(e.target.value)} className={inputCls} />
            </div>
          </div>
          <div><label className={labelCls}>ملاحظة</label><input value={payNote} onChange={(e) => setPayNote(e.target.value)} className={inputCls} /></div>
          <button type="submit" className={`${btnPrimaryCls} w-full py-3`}>توثيق الدفعة</button>
        </form>
      </Modal>

      {/* Expense Modal */}
      <Modal open={expModal} onClose={() => setExpModal(false)} size="md" title="تسجيل مصروف تشغيلي">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            recordExpense({
              title: eTitle,
              categoryId: eCat,
              paymentAccountId: eAcc,
              currency: eCurr,
              amountInCurrency: Number(eAmt),
              date: eDate,
            });
            setExpModal(false);
            setETitle('');
            setEAmt('');
          }}
          className="space-y-3"
        >
          <div><label className={labelCls}>وصف المصروف *</label><input required value={eTitle} onChange={(e) => setETitle(e.target.value)} className={inputCls} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>التصنيف</label>
              <select value={eCat} onChange={(e) => setECat(e.target.value)} className={inputCls}>
                {state.expenseCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>الحساب</label>
              <select value={eAcc} onChange={(e) => setEAcc(e.target.value)} className={inputCls}>
                {state.paymentAccounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <select value={eCurr} onChange={(e) => setECurr(e.target.value as CurrencyCode)} className={inputCls}>
              {state.currencies.map((c) => <option key={c.code} value={c.code}>{c.code}</option>)}
            </select>
            <input required type="number" step="any" min="0.01" value={eAmt} onChange={(e) => setEAmt(e.target.value)} placeholder="المبلغ" className={inputCls} />
            <input type="date" value={eDate} onChange={(e) => setEDate(e.target.value)} className={inputCls} />
          </div>
          <button type="submit" className={`${btnPrimaryCls} w-full py-3`}>حفظ المصروف</button>
        </form>
      </Modal>
    </div>
  );
};
