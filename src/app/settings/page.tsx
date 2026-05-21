'use client';

import { useState } from 'react';
import { demoBranch } from '@/lib/data';
import type { Branch } from '@/lib/types';
import { Store, Plus, Check } from 'lucide-react';

export default function SettingsPage() {
  const [shop, setShop] = useState({ shopName: 'Moomi Café', ownerName: 'Alex Santos', currency: '₱' });
  const [branches, setBranches] = useState<Branch[]>([demoBranch]);
  const [saved, setSaved] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [newBranch, setNewBranch] = useState({ name: '', location: '', type: 'cafe' as Branch['type'] });

  const save = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const addBranch = () => {
    setBranches(b => [...b, { id: `b${Date.now()}`, ...newBranch, monthlyRevenue: 0, isActive: true }]);
    setNewBranch({ name: '', location: '', type: 'cafe' });
    setShowAdd(false);
  };

  const typeLabels: Record<Branch['type'], string> = {
    cafe: 'Café', dessert: 'Dessert Shop', milktea: 'Milk Tea', restaurant: 'Restaurant',
  };

  return (
    <div className="pt-14 md:pt-0 px-4 md:px-8 py-6 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#1F6F68]">Settings</h1>
        <p className="text-[#6B8C86] text-sm mt-0.5">Your shop info and branch management.</p>
      </div>

      {/* Shop info */}
      <div className="card space-y-4">
        <h2 className="text-sm font-semibold text-[#24312E]">Shop Information</h2>
        {[
          { label: 'Shop Name', key: 'shopName' },
          { label: 'Owner / Manager Name', key: 'ownerName' },
          { label: 'Currency Symbol', key: 'currency' },
        ].map(f => (
          <div key={f.key}>
            <label className="block text-xs font-medium text-[#4A7A73] mb-1">{f.label}</label>
            <input
              value={shop[f.key as keyof typeof shop]}
              onChange={e => setShop(s => ({ ...s, [f.key]: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-[#D8EDE8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8FD9C4]"
            />
          </div>
        ))}
        <button onClick={save} className="btn-primary flex items-center gap-2">
          {saved ? <><Check size={14} /> Saved!</> : 'Save Changes'}
        </button>
      </div>

      {/* Branches */}
      <div className="card space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#24312E]">Branches</h2>
          <button onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-1.5 btn-secondary text-sm">
            <Plus size={13} /> Add Branch
          </button>
        </div>

        {showAdd && (
          <div className="bg-[#F7FAF8] rounded-xl p-4 border border-[#D8EDE8] space-y-3">
            <h3 className="text-xs font-semibold text-[#4A7A73]">New Branch</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="block text-xs font-medium text-[#4A7A73] mb-1">Branch Name</label>
                <input value={newBranch.name} onChange={e => setNewBranch(b => ({ ...b, name: e.target.value }))}
                  placeholder="e.g. Moomi Café – Makati" className="w-full px-3 py-2 text-sm border border-[#D8EDE8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8FD9C4]" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A7A73] mb-1">Location</label>
                <input value={newBranch.location} onChange={e => setNewBranch(b => ({ ...b, location: e.target.value }))}
                  placeholder="e.g. Makati CBD" className="w-full px-3 py-2 text-sm border border-[#D8EDE8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8FD9C4]" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A7A73] mb-1">Type</label>
                <select value={newBranch.type} onChange={e => setNewBranch(b => ({ ...b, type: e.target.value as Branch['type'] }))}
                  className="w-full px-3 py-2 text-sm border border-[#D8EDE8] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#8FD9C4]">
                  {Object.entries(typeLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowAdd(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={addBranch} disabled={!newBranch.name} className="btn-primary flex-1 disabled:opacity-50">Add Branch</button>
            </div>
          </div>
        )}

        <div className="space-y-2">
          {branches.map(b => (
            <div key={b.id} className="flex items-center justify-between bg-[#F7FAF8] rounded-xl px-4 py-3 border border-[#E2EDE8]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#EAF4F0] flex items-center justify-center">
                  <Store size={16} className="text-[#1F6F68]" />
                </div>
                <div>
                  <p className="text-sm font-medium text-[#24312E]">{b.name}</p>
                  <p className="text-xs text-[#6B8C86]">{b.location} · {typeLabels[b.type]}</p>
                </div>
              </div>
              <span className={`badge ${b.isActive ? 'badge-ok' : 'badge-stable'}`}>{b.isActive ? 'Active' : 'Inactive'}</span>
            </div>
          ))}
        </div>
      </div>

      {/* API key info */}
      <div className="card border-[#F2B94B] bg-[#FFFBF0]">
        <h2 className="text-sm font-semibold text-[#92620B] mb-2">AI Configuration</h2>
        <p className="text-sm text-[#4A7A73]">
          Moomi uses <strong>OpenRouter</strong> to power AI insights. Add your API key to{' '}
          <code className="text-xs bg-white px-1 py-0.5 rounded border border-[#D8EDE8]">.env.local</code>:
        </p>
        <pre className="mt-2 text-xs bg-white border border-[#D8EDE8] rounded-lg p-3 overflow-x-auto text-[#24312E]">
{`OPENROUTER_API_KEY=sk-or-your-key-here`}
        </pre>
        <p className="text-xs text-[#8FAF9B] mt-2">
          Get your key at <strong>openrouter.ai/keys</strong>. The app works without a key — AI insight boxes will show a helpful fallback message.
        </p>
      </div>

      {/* Data management */}
      <div className="card space-y-3">
        <h2 className="text-sm font-semibold text-[#24312E]">Data Management</h2>
        <p className="text-sm text-[#6B8C86]">Currently using demo data. Upload your own CSV data from the Sales or Ingredients pages.</p>
        <div className="flex gap-2">
          <a href="/sales" className="btn-secondary text-sm">Upload Sales CSV</a>
          <a href="/stock" className="btn-secondary text-sm">Manage Ingredients</a>
        </div>
      </div>
    </div>
  );
}
