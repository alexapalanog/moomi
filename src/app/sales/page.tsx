'use client';

import { useState } from 'react';
import { demoProducts } from '@/lib/data';
import type { Product } from '@/lib/types';
import AIInsightBox from '@/components/AIInsightBox';
import { BarChart, DoughnutChart } from '@/components/Charts';
import { ArrowUp, ArrowDown, Minus, Upload } from 'lucide-react';
import Papa from 'papaparse';

type SortKey = 'revenue' | 'margin' | 'trend' | 'sales';

const suggestionStyle: Record<string, { label: string; badge: string }> = {
  push:    { label: 'Push it!',     badge: 'badge badge-ok' },
  bundle:  { label: 'Bundle it',    badge: 'badge badge-stable' },
  reprice: { label: 'Reprice',      badge: 'badge badge-low' },
  improve: { label: 'Improve',      badge: 'badge badge-low' },
  stop:    { label: 'Consider removing', badge: 'badge badge-critical' },
};

export default function SalesPage() {
  const [products, setProducts] = useState<Product[]>(demoProducts);
  const [sortKey, setSortKey] = useState<SortKey>('revenue');
  const [aiData, setAiData] = useState<null | { summary: string; topPick: string; dropCandidate: string; weeklyFocus: string; productAdvice: { name: string; advice: string }[] }>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const sorted = [...products].sort((a, b) => {
    if (sortKey === 'revenue') return b.weeklyRevenue - a.weeklyRevenue;
    if (sortKey === 'margin') return b.margin - a.margin;
    if (sortKey === 'trend') return b.trendScore - a.trendScore;
    return b.weeklySales - a.weeklySales;
  });

  const fetchAI = async () => {
    setAiLoading(true);
    setAiError('');
    try {
      const res = await fetch('/api/ai/sales-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ products }),
      });
      if (!res.ok) throw new Error();
      setAiData(await res.json());
    } catch {
      setAiError('failed');
    } finally {
      setAiLoading(false);
    }
  };

  const handleCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    Papa.parse(file, {
      header: true,
      complete: (results) => {
        // Basic CSV ingestion — expects columns: name, sellingPrice, weeklySales, weeklyRevenue, margin
        const parsed = (results.data as Record<string, string>[]).filter(r => r.name).map((r, idx): Product => ({
          id: `csv-${idx}`,
          name: r.name,
          category: r.category || 'Imported',
          sellingPrice: parseFloat(r.sellingPrice) || 0,
          costPerServing: parseFloat(r.costPerServing) || 0,
          margin: parseFloat(r.margin) || 0,
          weeklySales: parseInt(r.weeklySales) || 0,
          weeklyRevenue: parseFloat(r.weeklyRevenue) || 0,
          trend: 'stable',
          trendScore: 50,
          recipe: [],
          status: 'active',
          suggestion: 'bundle',
        }));
        if (parsed.length > 0) setProducts(parsed);
      },
    });
  };

  const revenueChart = {
    labels: sorted.slice(0, 6).map(p => p.name.length > 14 ? p.name.slice(0, 14) + '…' : p.name),
    datasets: [{
      label: 'Weekly Revenue (₱)',
      data: sorted.slice(0, 6).map(p => p.weeklyRevenue),
      backgroundColor: '#8FD9C4',
      borderColor: '#1F6F68',
      borderWidth: 1.5,
      borderRadius: 6,
    }],
  };

  const marginChart = {
    labels: sorted.slice(0, 6).map(p => p.name.length > 14 ? p.name.slice(0, 14) + '…' : p.name),
    datasets: [{
      label: 'Margin %',
      data: sorted.slice(0, 6).map(p => p.margin),
      backgroundColor: sorted.slice(0, 6).map(p => p.margin >= 65 ? '#1F6F68' : p.margin >= 50 ? '#8FD9C4' : '#F2B94B'),
      borderRadius: 6,
    }],
  };

  const trendIcon = (t: Product['trend']) =>
    t === 'up' ? <ArrowUp size={13} className="text-[#1F6F68]" /> :
    t === 'down' ? <ArrowDown size={13} className="text-red-400" /> :
    <Minus size={13} className="text-[#8FAF9B]" />;

  return (
    <div className="pt-14 md:pt-0 px-4 md:px-8 py-6 max-w-6xl mx-auto space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[#1F6F68]">Sales & Performance</h1>
          <p className="text-[#6B8C86] text-sm mt-0.5">See which products are earning, and what to do about the rest.</p>
        </div>
        <div className="flex gap-2">
          <label className="btn-secondary flex items-center gap-1.5 cursor-pointer">
            <Upload size={14} /> Upload CSV
            <input type="file" accept=".csv" className="hidden" onChange={handleCSV} />
          </label>
          <button onClick={fetchAI} className="btn-primary">Ask AI</button>
        </div>
      </div>

      {/* AI box */}
      <AIInsightBox loading={aiLoading} error={aiError} label="AI Sales Analysis" onRefresh={fetchAI}>
        {aiData && (
          <div className="space-y-2">
            <p>{aiData.summary}</p>
            <div className="grid sm:grid-cols-3 gap-2 mt-2">
              <div className="p-2 bg-white rounded-lg border border-[#D8EDE8]">
                <p className="text-[10px] font-semibold text-[#1F6F68] mb-0.5">⭐ Feature this week</p>
                <p className="text-xs">{aiData.topPick}</p>
              </div>
              <div className="p-2 bg-white rounded-lg border border-[#D8EDE8]">
                <p className="text-[10px] font-semibold text-red-400 mb-0.5">❌ Review this one</p>
                <p className="text-xs">{aiData.dropCandidate}</p>
              </div>
              <div className="p-2 bg-white rounded-lg border border-[#D8EDE8]">
                <p className="text-[10px] font-semibold text-[#92620B] mb-0.5">🎯 This week's focus</p>
                <p className="text-xs">{aiData.weeklyFocus}</p>
              </div>
            </div>
            {aiData.productAdvice.length > 0 && (
              <div className="mt-2 space-y-1">
                {aiData.productAdvice.map(a => (
                  <p key={a.name} className="text-xs"><span className="font-medium text-[#1F6F68]">{a.name}:</span> {a.advice}</p>
                ))}
              </div>
            )}
          </div>
        )}
        {!aiData && !aiLoading && !aiError && (
          <p className="text-[#6B8C86]">Click "Ask AI" to get personalized sales insights for this week.</p>
        )}
      </AIInsightBox>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card">
          <h2 className="text-sm font-semibold text-[#24312E] mb-3">Top Products by Revenue</h2>
          <BarChart labels={revenueChart.labels} datasets={revenueChart.datasets} />
        </div>
        <div className="card">
          <h2 className="text-sm font-semibold text-[#24312E] mb-3">Margin by Product</h2>
          <BarChart labels={marginChart.labels} datasets={marginChart.datasets} />
        </div>
      </div>

      {/* Sort pills */}
      <div className="flex gap-2 flex-wrap">
        <span className="text-sm text-[#6B8C86] font-medium mr-1 self-center">Sort by:</span>
        {(['revenue', 'margin', 'trend', 'sales'] as SortKey[]).map(k => (
          <button key={k} onClick={() => setSortKey(k)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${sortKey === k ? 'bg-[#1F6F68] text-white' : 'bg-white border border-[#D8EDE8] text-[#4A7A73] hover:bg-[#EAF4F0]'}`}>
            {k.charAt(0).toUpperCase() + k.slice(1)}
          </button>
        ))}
      </div>

      {/* Product table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#EAF4F0] text-[#4A7A73] text-xs font-semibold">
                {['#', 'Product', 'Category', 'Price', 'Cost', 'Margin', 'Weekly Sales', 'Revenue', 'Trend', 'Suggestion'].map(h => (
                  <th key={h} className="text-left px-4 py-3 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((p, i) => (
                <tr key={p.id} className="border-t border-[#EAF4F0] hover:bg-[#F7FAF8]">
                  <td className="px-4 py-3 text-[#8FAF9B] text-xs">{i + 1}</td>
                  <td className="px-4 py-3 font-medium text-[#24312E] whitespace-nowrap">{p.name}</td>
                  <td className="px-4 py-3 text-[#6B8C86] text-xs">{p.category}</td>
                  <td className="px-4 py-3">₱{p.sellingPrice}</td>
                  <td className="px-4 py-3 text-[#6B8C86]">₱{p.costPerServing}</td>
                  <td className={`px-4 py-3 font-medium ${p.margin >= 65 ? 'text-[#1F6F68]' : p.margin >= 50 ? 'text-[#4A7A73]' : 'text-[#F2B94B]'}`}>
                    {p.margin.toFixed(1)}%
                  </td>
                  <td className="px-4 py-3">{p.weeklySales}</td>
                  <td className="px-4 py-3 font-medium">₱{p.weeklyRevenue.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      {trendIcon(p.trend)}
                      <span className={`text-xs font-medium ${p.trendScore >= 70 ? 'text-[#1F6F68]' : p.trendScore <= 30 ? 'text-red-400' : 'text-[#6B8C86]'}`}>{p.trendScore}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {p.suggestion && (
                      <span className={suggestionStyle[p.suggestion].badge}>{suggestionStyle[p.suggestion].label}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
