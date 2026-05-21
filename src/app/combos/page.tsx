'use client';

import { useState } from 'react';
import { demoCombos } from '@/lib/data';
import AIInsightBox from '@/components/AIInsightBox';
import { ShoppingBag, Sparkles } from 'lucide-react';

export default function CombosPage() {
  const [aiData, setAiData] = useState<null | {
    topComboInsight: string;
    bundleNames: { combo: string; suggestedName: string; pitch: string }[];
    staffScript: string;
    menuBoardTip: string;
  }>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const fetchAI = async () => {
    setAiLoading(true);
    setAiError('');
    try {
      const res = await fetch('/api/ai/combo-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ combos: demoCombos }),
      });
      if (!res.ok) throw new Error();
      setAiData(await res.json());
    } catch {
      setAiError('failed');
    } finally {
      setAiLoading(false);
    }
  };

  const confidenceColor = (c: number) =>
    c >= 70 ? 'bg-[#1F6F68]' : c >= 50 ? 'bg-[#8FD9C4]' : 'bg-[#F2B94B]';

  return (
    <div className="pt-14 md:pt-0 px-4 md:px-8 py-6 max-w-5xl mx-auto space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[#1F6F68]">Best Combos & Upsells</h1>
          <p className="text-[#6B8C86] text-sm mt-0.5">Products customers already buy together — turn them into bundles.</p>
        </div>
        <button onClick={fetchAI} className="btn-primary flex items-center gap-2">
          <Sparkles size={15} /> Get AI Combo Ideas
        </button>
      </div>

      {/* How it works */}
      <div className="card bg-[#EAF4F0] border-[#C8DDD8]">
        <div className="flex gap-3">
          <ShoppingBag size={20} className="text-[#1F6F68] flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-[#1F6F68]">How this works</p>
            <p className="text-sm text-[#4A7A73] mt-0.5">
              This shows products your customers already buy in the same transaction. 
              The higher the frequency and confidence, the stronger the combo opportunity.
              Bundle them together at a slight discount to boost your average order value.
            </p>
          </div>
        </div>
      </div>

      {/* Combo cards */}
      <div className="grid sm:grid-cols-2 gap-4">
        {demoCombos.map((combo, rank) => (
          <div key={combo.id} className="card space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold text-[#24312E]">{combo.productA}</span>
                  <span className="text-[#8FAF9B]">+</span>
                  <span className="text-sm font-semibold text-[#24312E]">{combo.productB}</span>
                </div>
                <p className="text-xs text-[#6B8C86] mt-1">Bought together {combo.frequency} times this week</p>
              </div>
              <span className="badge badge-ok text-[10px] flex-shrink-0">#{rank + 1} Combo</span>
            </div>

            {/* Confidence bar */}
            <div>
              <div className="flex justify-between text-xs text-[#6B8C86] mb-1">
                <span>Combo strength</span>
                <span className="font-medium">{combo.confidence}%</span>
              </div>
              <div className="h-2 rounded-full bg-[#EAF4F0]">
                <div className={`h-full rounded-full ${confidenceColor(combo.confidence)}`} style={{ width: `${combo.confidence}%` }} />
              </div>
            </div>

            {/* Pricing */}
            <div className="flex items-center justify-between bg-[#F7FAF8] rounded-lg px-3 py-2 border border-[#E2EDE8]">
              <div>
                <p className="text-xs text-[#6B8C86]">Suggested bundle price</p>
                <p className="text-lg font-bold text-[#1F6F68]">₱{combo.suggestedBundlePrice}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-[#6B8C86]">Normal price</p>
                <p className="text-sm line-through text-[#8FAF9B]">₱{combo.normalPrice}</p>
                <p className="text-xs font-semibold text-[#F2B94B]">Save ₱{combo.saving}</p>
              </div>
            </div>

            {/* Upsell script */}
            {combo.upsellScript && (
              <div className="bg-[#EAF4F0] rounded-lg px-3 py-2 border border-[#C8DDD8]">
                <p className="text-[10px] font-semibold text-[#1F6F68] mb-0.5">💬 Staff upsell line</p>
                <p className="text-xs text-[#24312E] italic">{combo.upsellScript}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* AI box */}
      <AIInsightBox loading={aiLoading} error={aiError} label="AI Combo Strategy" onRefresh={fetchAI}>
        {aiData && (
          <div className="space-y-3">
            <p className="font-medium">{aiData.topComboInsight}</p>

            {aiData.bundleNames.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#4A7A73]">Bundle name ideas</p>
                {aiData.bundleNames.map((b, i) => (
                  <div key={i} className="bg-white rounded-lg border border-[#D8EDE8] px-3 py-2">
                    <p className="text-xs text-[#6B8C86]">{b.combo}</p>
                    <p className="text-sm font-semibold text-[#1F6F68]">"{b.suggestedName}"</p>
                    <p className="text-xs text-[#24312E] mt-0.5">{b.pitch}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="bg-white rounded-lg border border-[#D8EDE8] px-3 py-2">
              <p className="text-xs font-semibold text-[#4A7A73] mb-0.5">📣 Staff script</p>
              <p className="text-xs text-[#24312E] italic">{aiData.staffScript}</p>
            </div>

            <div className="bg-white rounded-lg border border-[#D8EDE8] px-3 py-2">
              <p className="text-xs font-semibold text-[#4A7A73] mb-0.5">🪧 Menu board tip</p>
              <p className="text-xs text-[#24312E]">{aiData.menuBoardTip}</p>
            </div>
          </div>
        )}
        {!aiData && !aiLoading && !aiError && (
          <p className="text-[#6B8C86]">Click "Get AI Combo Ideas" for bundle names, staff scripts, and menu tips.</p>
        )}
      </AIInsightBox>
    </div>
  );
}
