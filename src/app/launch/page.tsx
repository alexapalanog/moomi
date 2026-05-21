'use client';

import { useState } from 'react';
import { calcLaunch } from '@/lib/engine';
import type { LaunchInput, LaunchResult, LaunchAIInsights } from '@/lib/types';
import AIInsightBox from '@/components/AIInsightBox';
import { Plus, Trash2, ChevronRight } from 'lucide-react';

type Difficulty = 'easy' | 'medium' | 'hard';

const defaultForm: LaunchInput = {
  name: '',
  category: 'Milk Tea',
  ingredients: [{ name: '', cost: 0, quantity: 0, unit: 'kg' }],
  servingYield: 1,
  prepDifficulty: 'easy',
  targetCustomer: '',
  expectedDailySales: 20,
};

export default function LaunchPage() {
  const [form, setForm] = useState<LaunchInput>(defaultForm);
  const [result, setResult] = useState<LaunchResult | null>(null);
  const [aiInsights, setAiInsights] = useState<LaunchAIInsights | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const categories = ['Milk Tea', 'Coffee', 'Frappe', 'Dessert', 'Pastry', 'Snack', 'Juice', 'Other'];

  const calculate = async () => {
    const res = calcLaunch(form);
    setResult(res);
    setAiLoading(true);
    setAiError('');
    setAiInsights(null);
    try {
      const r = await fetch('/api/ai/launch-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: form, costPerServing: res.costPerServing }),
      });
      if (!r.ok) throw new Error();
      const data = await r.json();
      setAiInsights(data);
      setResult(prev => prev ? { ...prev, aiInsights: data } : prev);
    } catch {
      setAiError('failed');
    } finally {
      setAiLoading(false);
    }
  };

  const addIngredient = () => setForm(f => ({ ...f, ingredients: [...f.ingredients, { name: '', cost: 0, quantity: 0, unit: 'kg' }] }));
  const removeIngredient = (i: number) => setForm(f => ({ ...f, ingredients: f.ingredients.filter((_, idx) => idx !== i) }));
  const updateIngredient = (i: number, field: string, value: string | number) =>
    setForm(f => ({ ...f, ingredients: f.ingredients.map((ing, idx) => idx === i ? { ...ing, [field]: value } : ing) }));

  const recLabel: Record<LaunchResult['recommendation'], { label: string; color: string; bg: string }> = {
    'test': { label: '🧪 Run a small test batch first', color: 'text-[#92620B]', bg: 'bg-[#FEF3CD]' },
    'limited': { label: '⏳ Try as a limited-time offer', color: 'text-[#1F6F68]', bg: 'bg-[#EAF4F0]' },
    'full-launch': { label: '🚀 Go for it — full launch recommended!', color: 'text-white', bg: 'bg-[#1F6F68]' },
  };

  return (
    <div className="pt-14 md:pt-0 px-4 md:px-8 py-6 max-w-5xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-[#1F6F68]">Launch a New Product</h1>
        <p className="text-[#6B8C86] text-sm mt-0.5">Calculate your cost, pricing, and whether it's worth launching.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {/* Form */}
        <div className="card space-y-4">
          <h2 className="text-sm font-semibold text-[#24312E]">Product Details</h2>

          <div>
            <label className="block text-xs font-medium text-[#4A7A73] mb-1">Product Name</label>
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Tiger Milk Tea" className="w-full px-3 py-2 text-sm border border-[#D8EDE8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8FD9C4]" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A7A73] mb-1">Category</label>
              <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-[#D8EDE8] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#8FD9C4]">
                {categories.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A7A73] mb-1">Servings per batch</label>
              <input type="number" min={1} value={form.servingYield} onChange={e => setForm(f => ({ ...f, servingYield: parseInt(e.target.value) || 1 }))}
                className="w-full px-3 py-2 text-sm border border-[#D8EDE8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8FD9C4]" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A7A73] mb-1">How hard to make?</label>
              <div className="flex gap-1.5">
                {(['easy', 'medium', 'hard'] as Difficulty[]).map(d => (
                  <button key={d} onClick={() => setForm(f => ({ ...f, prepDifficulty: d }))}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-lg border transition-colors ${form.prepDifficulty === d ? 'bg-[#1F6F68] text-white border-[#1F6F68]' : 'bg-white border-[#D8EDE8] text-[#4A7A73]'}`}>
                    {d.charAt(0).toUpperCase() + d.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A7A73] mb-1">Expected sales/day</label>
              <input type="number" min={1} value={form.expectedDailySales} onChange={e => setForm(f => ({ ...f, expectedDailySales: parseInt(e.target.value) || 1 }))}
                className="w-full px-3 py-2 text-sm border border-[#D8EDE8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8FD9C4]" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4A7A73] mb-1">Who's this for?</label>
            <input value={form.targetCustomer} onChange={e => setForm(f => ({ ...f, targetCustomer: e.target.value }))}
              placeholder="e.g. Students, office workers, dessert lovers" className="w-full px-3 py-2 text-sm border border-[#D8EDE8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8FD9C4]" />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-[#4A7A73]">Ingredients</label>
              <button onClick={addIngredient} className="flex items-center gap-1 text-xs text-[#1F6F68] hover:underline">
                <Plus size={12} /> Add
              </button>
            </div>
            <div className="space-y-2">
              {form.ingredients.map((ing, i) => (
                <div key={i} className="grid grid-cols-12 gap-1.5 items-center">
                  <input value={ing.name} onChange={e => updateIngredient(i, 'name', e.target.value)}
                    placeholder="Name" className="col-span-4 px-2 py-1.5 text-xs border border-[#D8EDE8] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#8FD9C4]" />
                  <input type="number" value={ing.cost || ''} onChange={e => updateIngredient(i, 'cost', parseFloat(e.target.value) || 0)}
                    placeholder="₱/unit" className="col-span-3 px-2 py-1.5 text-xs border border-[#D8EDE8] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#8FD9C4]" />
                  <input type="number" value={ing.quantity || ''} onChange={e => updateIngredient(i, 'quantity', parseFloat(e.target.value) || 0)}
                    placeholder="Qty" className="col-span-2 px-2 py-1.5 text-xs border border-[#D8EDE8] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#8FD9C4]" />
                  <input value={ing.unit} onChange={e => updateIngredient(i, 'unit', e.target.value)}
                    placeholder="unit" className="col-span-2 px-2 py-1.5 text-xs border border-[#D8EDE8] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#8FD9C4]" />
                  <button onClick={() => removeIngredient(i)} className="col-span-1 flex justify-center text-[#6B8C86] hover:text-red-400">
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button onClick={calculate} disabled={!form.name} className="btn-primary w-full disabled:opacity-50 flex items-center justify-center gap-2">
            Calculate <ChevronRight size={15} />
          </button>
        </div>

        {/* Results */}
        <div className="space-y-4">
          {result ? (
            <>
              {/* Recommendation banner */}
              <div className={`rounded-xl p-4 ${recLabel[result.recommendation].bg}`}>
                <p className={`text-base font-semibold ${recLabel[result.recommendation].color}`}>
                  {recLabel[result.recommendation].label}
                </p>
              </div>

              {/* Cost per serving */}
              <div className="card">
                <p className="text-xs font-medium text-[#4A7A73] mb-1">Cost to make one serving</p>
                <p className="text-3xl font-bold text-[#1F6F68]">₱{result.costPerServing.toFixed(2)}</p>
              </div>

              {/* 3 pricing tiers */}
              <div className="space-y-2">
                {result.pricingTiers.map((tier, i) => (
                  <div key={tier.label} className={`card ${i === 1 ? 'ring-2 ring-[#8FD9C4]' : ''}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-[#24312E]">{tier.label}</p>
                          {i === 1 && <span className="badge badge-ok text-[10px]">Recommended</span>}
                        </div>
                        <p className="text-xs text-[#6B8C86] mt-0.5">Break-even: ~{tier.breakEvenQty} cups</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-[#1F6F68]">₱{tier.price}</p>
                        <p className="text-xs text-[#6B8C86]">{tier.margin.toFixed(1)}% margin</p>
                      </div>
                    </div>
                    <div className="mt-2 pt-2 border-t border-[#EAF4F0] flex justify-between text-xs text-[#6B8C86]">
                      <span>Est. monthly profit</span>
                      <span className="font-semibold text-[#1F6F68]">₱{tier.monthlyProfit.toLocaleString('en-PH', { maximumFractionDigits: 0 })}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* AI insights */}
              <AIInsightBox loading={aiLoading} error={aiError} label="AI Launch Analysis">
                {aiInsights && (
                  <>
                    <p className="font-medium text-[#1F6F68] text-xs mb-1">{aiInsights.trendVerdict}</p>
                    <div className="grid grid-cols-2 gap-3 mt-2">
                      <div>
                        <p className="text-xs font-semibold text-[#1F6F68] mb-1">✅ Advantages</p>
                        <ul className="space-y-1">{aiInsights.pros.map((p, i) => <li key={i} className="text-xs text-[#24312E]">• {p}</li>)}</ul>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-red-500 mb-1">⚠️ Risks</p>
                        <ul className="space-y-1">{aiInsights.cons.map((c, i) => <li key={i} className="text-xs text-[#24312E]">• {c}</li>)}</ul>
                      </div>
                    </div>
                    <div className="mt-2 p-2 bg-white rounded-lg border border-[#D8EDE8]">
                      <p className="text-xs font-semibold text-[#4A7A73]">💡 Marketing tip</p>
                      <p className="text-xs text-[#24312E] mt-0.5">{aiInsights.marketTip}</p>
                    </div>
                    <div className="mt-2">
                      <p className="text-xs font-semibold text-[#4A7A73] mb-1">Variant ideas</p>
                      <div className="flex flex-wrap gap-1.5">
                        {aiInsights.suggestedVariants.map((v, i) => <span key={i} className="badge badge-stable">{v}</span>)}
                      </div>
                    </div>
                  </>
                )}
              </AIInsightBox>
            </>
          ) : (
            <div className="card h-64 flex flex-col items-center justify-center text-center text-[#8FAF9B] space-y-2">
              <span className="text-4xl">🚀</span>
              <p className="text-sm font-medium">Fill in the product details and click Calculate</p>
              <p className="text-xs">You'll get cost breakdown, pricing options, and AI launch advice</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
