import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { btnPrimaryCls, EmptyState } from '../../components/ui/Primitives';

export const CmsPage: React.FC = () => {
  const { slug } = useParams();
  const { state } = useAppStore();
  const page = state.cmsPages.find((p) => p.slug === slug && p.active);

  if (!page) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          icon={<FileText className="w-7 h-7" />}
          title="الصفحة غير موجودة"
          action={<Link to="/" className={btnPrimaryCls}>العودة للرئيسية</Link>}
        />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-10">
      <div className="bg-white rounded-[32px] border border-[#0F2749]/10 p-6 sm:p-10 space-y-5">
        <span className="inline-flex text-xs font-semibold bg-[#E0EBF1] text-[#0F2749] px-3 py-1 rounded-full">
          صفحات أفلابن
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F2749]">{page.title}</h1>
        {page.summary && <p className="text-sm text-[#0F2749]/65">{page.summary}</p>}
        <div className="pt-4 border-t border-[#0F2749]/8 text-sm sm:text-[15px] text-[#0F2749]/85 leading-loose whitespace-pre-line">
          {page.content}
        </div>
      </div>
    </div>
  );
};
