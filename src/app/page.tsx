'use client';

import { demoProducts, demoDailySales, demoIngredients } from '@/lib/data';
import { generatePriorities } from '@/lib/engine';
import { LineChart, BarChart } from '@/components/Charts';
import { TrendingUp, AlertTriangle, CheckCircle, ArrowUp, ArrowDown } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const priorities = generatePriorities().slice(0, 4);
  const totalWeeklyRevenue = demoProducts.reduce((s, p) => s + p.weeklyRevenue, 0);
  const totalWeeklySales = demoProducts.reduce((s, p) => s + p.weeklySales, 0);
  const criticalIngredients = demoIngredients.filter(i => i.status === 'critical' || i.status === 'low');
  const avgMargin = demoProducts.reduce((s, p) => s + p.margin, 0) / demoProducts.length;

  const revenueData = {
    labels: demoDailySales.map(d => d.date),
    datasets: [{
      label: 'Revenue (₱)',
      data: demoDailySales.map(d => d.revenue),
      backgroundColor: '#8FD9C4',
      borderColor: '#1F6F68',
      borderWidth: 2,
      fill: true,
    }],
  };

  const topProducts = [...demoProducts].sort((a, b) => b.weeklyRevenue - a.weeklyRevenue).slice(0, 5);
  const topProductData = {
    labels: topProducts.map(p => p.name),
    datasets: [{
      label: 'Weekly Revenue (₱)',
      data: topProducts.map(p => p.weeklyRevenue),
      backgroundColor: topProducts.map((_, i) =>
        ['#1F6F68', '#8FD9C4', '#4A7A73', '#B8DDD4', '#D1F5EC'][i]
      ),
      borderRadius: 6,
    }],
  };

  const urgencyColor: Record<string, string> = {
    high: 'border-l-red-400',
    medium: 'border-l-[#F2B94B]',
    low: 'border-l-[#8FD9C4]',
  };

  return (
    <div className="pt-14 md:pt-0 px-4 md:px-8 py-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-[#1F6F68]">Good morning 👋</h1>
        <p className="text-[#6B8C86] mt-0.5">Here's what your business looks like this week.</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Weekly Revenue', value: `₱${(totalWeeklyRevenue / 1000).toFixed(1)}k`, sub: 'This week', color: 'text-[#1F6F68]' },
          { label: 'Total Orders', value: totalWeeklySales.toLocaleString(), sub: 'Menu items sold', color: 'text-[#1F6F68]' },
          { label: 'Avg. Margin', value: `${avgMargin.toFixed(1)}%`, sub: 'Across all products', color: avgMargin > 60 ? 'text-[#1F6F68]' : 'text-[#F2B94B]' },
          { label: 'Stock Alerts', value: criticalIngredients.length.toString(), sub: 'Need attention', color: criticalIngredients.length > 0 ? 'text-red-500' : 'text-[#1F6F68]' },
        ].map(k => (
          <div key={k.label} className="card">
            <p className="text-xs text-[#6B8C86] font-medium">{k.label}</p>
            <p className={`text-2xl font-bold mt-1 ${k.color}`}>{k.value}</p>
            <p className="text-xs text-[#8FAF9B] mt-0.5">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card">
          <h2 className="text-sm font-semibold text-[#24312E] mb-3">Revenue This Week</h2>
          <LineChart labels={revenueData.labels} datasets={revenueData.datasets} />
        </div>
        <div className="card">
          <h2 className="text-sm font-semibold text-[#24312E] mb-3">Top 5 Products by Revenue</h2>
          <BarChart labels={topProductData.labels} datasets={topProductData.datasets} />
        </div>
      </div>

      {/* Priorities + Alerts */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Weekly priorities */}
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-[#24312E]">What to do this week</h2>
            <Link href="/priorities" className="text-xs text-[#1F6F68] hover:underline">See all →</Link>
          </div>
          <div className="space-y-2">
            {priorities.map(p => (
              <div key={p.id} className={`border-l-4 pl-3 py-1.5 ${urgencyColor[p.urgency]}`}>
                <p className="text-sm font-medium text-[#24312E]">{p.title}</p>
                <p className="text-xs text-[#6B8C86]">{p.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Alerts */}
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-[#24312E]">Stock Alerts</h2>
            <Link href="/stock" className="text-xs text-[#1F6F68] hover:underline">Manage →</Link>
          </div>
          {criticalIngredients.length === 0 ? (
            <div className="flex items-center gap-2 text-sm text-[#1F6F68]">
              <CheckCircle size={16} /> All ingredients are well-stocked
            </div>
          ) : (
            <div className="space-y-2">
              {criticalIngredients.map(i => (
                <div key={i.id} className="flex items-start gap-2">
                  <AlertTriangle size={15} className={i.status === 'critical' ? 'text-red-500 mt-0.5' : 'text-[#F2B94B] mt-0.5'} />
                  <div>
                    <p className="text-sm font-medium text-[#24312E]">{i.name}</p>
                    <p className="text-xs text-[#6B8C86]">
                      {i.status === 'critical' ? 'Critical — order today' : 'Running low'} · {i.currentStock}{i.unit} left
                      {i.seasonalRisk && <span className="text-[#F2B94B]"> · {i.seasonalRisk}</span>}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 border-t border-[#EAF4F0] pt-3">
            <h3 className="text-sm font-semibold text-[#24312E] mb-2">Trending this week</h3>
            {demoProducts.filter(p => p.trend === 'up').slice(0, 3).map(p => (
              <div key={p.id} className="flex items-center justify-between py-1">
                <span className="text-sm text-[#24312E]">{p.name}</span>
                <div className="flex items-center gap-1 text-[#1F6F68] text-xs font-medium">
                  <ArrowUp size={12} /> {p.trendScore}
                </div>
              </div>
            ))}
            {demoProducts.filter(p => p.trend === 'down').slice(0, 2).map(p => (
              <div key={p.id} className="flex items-center justify-between py-1">
                <span className="text-sm text-[#24312E]">{p.name}</span>
                <div className="flex items-center gap-1 text-red-400 text-xs font-medium">
                  <ArrowDown size={12} /> {p.trendScore}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { href: '/stock', label: 'Check stock levels', icon: '📦' },
          { href: '/launch', label: 'Price a new product', icon: '🚀' },
          { href: '/sales', label: 'View sales data', icon: '📊' },
          { href: '/combos', label: 'Find best combos', icon: '🎯' },
        ].map(l => (
          <Link key={l.href} href={l.href} className="card flex items-center gap-3 hover:border-[#8FD9C4] transition-colors">
            <span className="text-xl">{l.icon}</span>
            <span className="text-sm font-medium text-[#1F6F68]">{l.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
