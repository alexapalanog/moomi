'use client';

import { useState } from 'react';
import { demoIngredients, demoSuppliers } from '@/lib/data';
import { calcDaysRemaining, calcReorderDate, calcReorderQty } from '@/lib/engine';
import type { Ingredient } from '@/lib/types';
import AIInsightBox from '@/components/AIInsightBox';
import { Search, Plus, AlertTriangle, TrendingUp, X } from 'lucide-react';

type Filter = 'all' | 'low' | 'critical' | 'ok';

export default function StockPage() {
  const [ingredients, setIngredients] = useState<Ingredient[]>(demoIngredients);
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [aiData, setAiData] = useState<null | { summary: string; urgentItems: string[]; wasteTip: string; seasonalWarning?: string; tips: string[] }>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const [form, setForm] = useState({ name: '', category: '', currentStock: '', unit: 'kg', minStock: '', maxStock: '', costPerUnit: '', supplier: '', leadTimeDays: '2', shelfLifeDays: '30', dailyUsage: '' });

  const filtered = ingredients.filter(i => {
    const matchFilter = filter === 'all' || i.status === filter;
    const matchSearch = i.name.toLowerCase().includes(search.toLowerCase()) || i.category.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const statusBadge = (s: Ingredient['status']) => {
    const map = { ok: 'badge badge-ok', low: 'badge badge-low', critical: 'badge badge-critical', expired: 'badge badge-critical' };
    const label = { ok: 'Good', low: 'Low', critical: 'Order Now!', expired: 'Expired' };
    return <span className={map[s]}>{label[s]}</span>;
  };

  const fetchAI = async () => {
    setAiLoading(true);
    setAiError('');
    try {
      const res = await fetch('/api/ai/stock-advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ingredients }),
      });
      if (!res.ok) throw new Error();
      setAiData(await res.json());
    } catch {
      setAiError('failed');
    } finally {
      setAiLoading(false);
    }
  };

  const addIngredient = () => {
    const newIng: Ingredient = {
      id: `ing${Date.now()}`,
      name: form.name,
      category: form.category,
      currentStock: parseFloat(form.currentStock),
      unit: form.unit,
      minStock: parseFloat(form.minStock),
      maxStock: parseFloat(form.maxStock),
      costPerUnit: parseFloat(form.costPerUnit),
      supplier: form.supplier,
      leadTimeDays: parseInt(form.leadTimeDays),
      shelfLifeDays: parseInt(form.shelfLifeDays),
      dailyUsage: parseFloat(form.dailyUsage),
      status: parseFloat(form.currentStock) <= parseFloat(form.minStock) ? 'low' : 'ok',
    };
    setIngredients(prev => [...prev, newIng]);
    setShowAdd(false);
    setForm({ name: '', category: '', currentStock: '', unit: 'kg', minStock: '', maxStock: '', costPerUnit: '', supplier: '', leadTimeDays: '2', shelfLifeDays: '30', dailyUsage: '' });
  };

  return (
    <div className="pt-14 md:pt-0 px-4 md:px-8 py-6 max-w-6xl mx-auto space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[#1F6F68]">Ingredients & Stock</h1>
          <p className="text-[#6B8C86] text-sm mt-0.5">See what's running low and when to reorder.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchAI} className="btn-secondary text-sm">Ask AI for advice</button>
          <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-1.5">
            <Plus size={15} /> Add Ingredient
          </button>
        </div>
      </div>

      {/* AI Box */}
      <AIInsightBox loading={aiLoading} error={aiError} label="AI Stock Advisor" onRefresh={fetchAI}>
        {aiData && (
          <>
            <p className="font-medium">{aiData.summary}</p>
            {aiData.urgentItems.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                <span className="text-xs text-[#6B8C86]">Order today:</span>
                {aiData.urgentItems.map(item => (
                  <span key={item} className="badge badge-critical">{item}</span>
                ))}
              </div>
            )}
            {aiData.seasonalWarning && (
              <p className="mt-2 text-[#92620B]">⚠️ {aiData.seasonalWarning}</p>
            )}
            <ul className="mt-2 space-y-1 list-disc list-inside text-[#6B8C86]">
              {aiData.tips.map((t, i) => <li key={i}>{t}</li>)}
            </ul>
          </>
        )}
        {!aiData && !aiLoading && !aiError && (
          <p className="text-[#6B8C86]">Click "Ask AI for advice" to get smart reorder recommendations.</p>
        )}
      </AIInsightBox>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8FAF9B]" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search ingredients…"
            className="w-full pl-9 pr-4 py-2 text-sm border border-[#D8EDE8] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#8FD9C4]"
          />
        </div>
        <div className="flex gap-1.5">
          {(['all', 'critical', 'low', 'ok'] as Filter[]).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === f ? 'bg-[#1F6F68] text-white' : 'bg-white border border-[#D8EDE8] text-[#4A7A73] hover:bg-[#EAF4F0]'}`}
            >
              {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#EAF4F0] text-[#4A7A73] text-xs font-semibold">
                {['Ingredient', 'Category', 'In Stock', 'Days Left', 'Reorder By', 'Reorder Qty', 'Status', 'Seasonal Alert'].map(h => (
                  <th key={h} className="text-left px-4 py-3 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(ing => {
                const days = calcDaysRemaining(ing);
                const reorderDate = calcReorderDate(ing);
                const reorderQty = calcReorderQty(ing);
                return (
                  <tr key={ing.id} className="border-t border-[#EAF4F0] hover:bg-[#F7FAF8]">
                    <td className="px-4 py-3 font-medium text-[#24312E]">{ing.name}</td>
                    <td className="px-4 py-3 text-[#6B8C86]">{ing.category}</td>
                    <td className="px-4 py-3">{ing.currentStock} {ing.unit}</td>
                    <td className={`px-4 py-3 font-medium ${days <= 2 ? 'text-red-500' : days <= 5 ? 'text-[#F2B94B]' : 'text-[#1F6F68]'}`}>
                      {days} day{days !== 1 ? 's' : ''}
                    </td>
                    <td className="px-4 py-3 text-[#24312E] whitespace-nowrap">{reorderDate}</td>
                    <td className="px-4 py-3 font-medium">{reorderQty} {ing.unit}</td>
                    <td className="px-4 py-3">{statusBadge(ing.status)}</td>
                    <td className="px-4 py-3 text-xs text-[#92620B]">{ing.seasonalRisk ?? '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Supplier comparison */}
      <div className="card">
        <h2 className="text-sm font-semibold text-[#24312E] mb-3 flex items-center gap-2"><TrendingUp size={15}/> Supplier Snapshot</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs font-semibold text-[#4A7A73]">
                {['Supplier', 'Category', 'Reliability', 'Avg Lead Time', '30-Day Price Change', 'Last Delivery'].map(h => (
                  <th key={h} className="text-left pb-2 pr-4 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {demoSuppliers.map(s => (
                <tr key={s.id} className="border-t border-[#EAF4F0]">
                  <td className="py-2 pr-4 font-medium">{s.name}</td>
                  <td className="py-2 pr-4 text-[#6B8C86]">{s.category}</td>
                  <td className="py-2 pr-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 rounded-full bg-[#EAF4F0]">
                        <div className="h-full rounded-full bg-[#1F6F68]" style={{ width: `${s.reliability}%` }} />
                      </div>
                      <span className="text-xs">{s.reliability}%</span>
                    </div>
                  </td>
                  <td className="py-2 pr-4">{s.avgLeadDays}d</td>
                  <td className={`py-2 pr-4 font-medium ${s.priceChange30d > 5 ? 'text-red-500' : s.priceChange30d > 0 ? 'text-[#F2B94B]' : 'text-[#1F6F68]'}`}>
                    {s.priceChange30d > 0 ? '+' : ''}{s.priceChange30d}%
                  </td>
                  <td className="py-2">
                    {s.lastDeliveryOnTime
                      ? <span className="badge badge-ok">On time</span>
                      : <span className="badge badge-critical">Late</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Ingredient Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-[#24312E]">Add Ingredient</h2>
              <button onClick={() => setShowAdd(false)}><X size={20} className="text-[#6B8C86]"/></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Name', key: 'name', type: 'text', span: 2 },
                { label: 'Category', key: 'category', type: 'text' },
                { label: 'Unit', key: 'unit', type: 'text' },
                { label: 'Current Stock', key: 'currentStock', type: 'number' },
                { label: 'Daily Usage', key: 'dailyUsage', type: 'number' },
                { label: 'Min Stock', key: 'minStock', type: 'number' },
                { label: 'Max Stock', key: 'maxStock', type: 'number' },
                { label: 'Cost per Unit (₱)', key: 'costPerUnit', type: 'number' },
                { label: 'Lead Time (days)', key: 'leadTimeDays', type: 'number' },
                { label: 'Shelf Life (days)', key: 'shelfLifeDays', type: 'number' },
                { label: 'Supplier', key: 'supplier', type: 'text', span: 2 },
              ].map(f => (
                <div key={f.key} className={f.span === 2 ? 'col-span-2' : ''}>
                  <label className="block text-xs font-medium text-[#4A7A73] mb-1">{f.label}</label>
                  <input
                    type={f.type}
                    value={form[f.key as keyof typeof form]}
                    onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-[#D8EDE8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8FD9C4]"
                  />
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={() => setShowAdd(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={addIngredient} disabled={!form.name} className="btn-primary flex-1 disabled:opacity-50">Add Ingredient</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
