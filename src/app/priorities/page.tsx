'use client';

import { useState } from 'react';
import { generatePriorities } from '@/lib/engine';
import type { PriorityAction } from '@/lib/types';
import AIInsightBox from '@/components/AIInsightBox';
import { Package, TrendingUp, Tag, ShoppingBag, Trash2, BarChart2, Sparkles } from 'lucide-react';

const typeIcon: Record<PriorityAction['type'], React.ReactNode> = {
  reorder: <Package size={16} className="text-red-400" />,
  trend: <TrendingUp size={16} className="text-[#1F6F68]" />,
  reprice: <Tag size={16} className="text-[#F2B94B]" />,
  combo: <ShoppingBag size={16} className="text-[#1F6F68]" />,
  waste: <Trash2 size={16} className="text-[#F2B94B]" />,
  launch: <BarChart2 size={16} className="text-[#1F6F68]" />,
};

const urgencyStyle: Record<string, string> = {
  high: 'border-l-red-400',
  medium: 'border-l-[#F2B94B]',
  low: 'border-l-[#8FD9C4]',
};

const budgetBadge = (b: string) => {
  const map: Record<string, string> = { low: 'badge badge-ok', medium: 'badge badge-low', high: 'badge badge-critical' };
  return <span className={map[b]}>{b} cost</span>;
};

export default function PrioritiesPage() {
  const actions = generatePriorities();
  const [aiData, setAiData] = useState<null | {
    weekSummary: string;
    topAction: string;
    actionNarratives: { id: string; narrative: string }[];
    motivationalClose: string;
  }>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const fetchAI = async () => {
    setAiLoading(true);
    setAiError('');
    try {
      const res = await fetch('/api/ai/weekly-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actions }),
      });
      if (!res.ok) throw new Error();
      setAiData(await res.json());
    } catch {
      setAiError('failed');
    } finally {
      setAiLoading(false);
    }
  };

  const getNarrative = (id: string) =>
    aiData?.actionNarratives.find(n => n.id === String(actions.findIndex(a => a.id === id) + 1))?.narrative;

  return (
    <div className="pt-14 md:pt-0 px-4 md:px-8 py-6 max-w-3xl mx-auto space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[#1F6F68]">What to do this week</h1>
          <p className="text-[#6B8C86] text-sm mt-0.5">Your top priorities ranked by urgency, budget, and demand.</p>
        </div>
        <button onClick={fetchAI} className="btn-primary flex items-center gap-2">
          <Sparkles size={15} /> Get AI Weekly Plan
        </button>
      </div>

      {/* AI weekly plan */}
      <AIInsightBox loading={aiLoading} error={aiError} label="AI Weekly Business Plan" onRefresh={fetchAI}>
        {aiData && (
          <div className="space-y-3">
            <p>{aiData.weekSummary}</p>
            <div className="bg-[#1F6F68] text-white rounded-lg px-3 py-2">
              <p className="text-[10px] font-semibold opacity-80 mb-0.5">DO THIS TODAY</p>
              <p className="text-sm font-medium">{aiData.topAction}</p>
            </div>
            <p className="text-xs text-[#4A7A73] italic">{aiData.motivationalClose}</p>
          </div>
        )}
        {!aiData && !aiLoading && !aiError && (
          <p className="text-[#6B8C86]">Click "Get AI Weekly Plan" for a personalized action narrative from your data.</p>
        )}
      </AIInsightBox>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 text-xs text-[#6B8C86]">
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-red-400" /> High urgency</div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-[#F2B94B]" /> Medium urgency</div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-[#8FD9C4]" /> Low urgency</div>
      </div>

      {/* Priority cards */}
      <div className="space-y-3">
        {actions.map((action, i) => (
          <div key={action.id} className={`card border-l-4 ${urgencyStyle[action.urgency]}`}>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#EAF4F0] flex items-center justify-center flex-shrink-0 mt-0.5">
                {typeIcon[action.type]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs text-[#8FAF9B] font-medium">#{i + 1}</span>
                      <h3 className="text-sm font-semibold text-[#24312E]">{action.title}</h3>
                    </div>
                    <p className="text-sm text-[#4A7A73] mt-0.5">{action.description}</p>
                    {getNarrative(action.id) && (
                      <p className="text-xs text-[#1F6F68] mt-1 italic">{getNarrative(action.id)}</p>
                    )}
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white"
                      style={{ background: action.score >= 80 ? '#1F6F68' : action.score >= 60 ? '#8FD9C4' : '#D8EDE8', color: action.score < 60 ? '#4A7A73' : 'white' }}>
                      {action.score}
                    </div>
                    <p className="text-[10px] text-[#8FAF9B] mt-0.5">score</p>
                  </div>
                </div>
                <div className="flex gap-1.5 mt-2 flex-wrap">
                  <span className={`badge ${action.urgency === 'high' ? 'badge-critical' : action.urgency === 'medium' ? 'badge-low' : 'badge-stable'}`}>
                    {action.urgency} urgency
                  </span>
                  {budgetBadge(action.budgetImpact)}
                  <span className={`badge ${action.demandSignal === 'high' ? 'badge-ok' : 'badge-stable'}`}>
                    {action.demandSignal} demand
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom note */}
      <p className="text-xs text-center text-[#8FAF9B] pb-4">
        Priorities are recalculated based on your current stock levels, product performance, and trend data.
      </p>
    </div>
  );
}
