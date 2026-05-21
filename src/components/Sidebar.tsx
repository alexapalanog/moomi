'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  LayoutDashboard, Package, Rocket, TrendingUp,
  ShoppingBag, ListChecks, Settings, Menu, X, Leaf,
} from 'lucide-react';

const nav = [
  { href: '/',             label: 'Dashboard',       icon: LayoutDashboard },
  { href: '/stock',        label: 'Ingredients',     icon: Package },
  { href: '/launch',       label: 'Launch a Product', icon: Rocket },
  { href: '/sales',        label: 'Sales & Performance', icon: TrendingUp },
  { href: '/combos',       label: 'Best Combos',     icon: ShoppingBag },
  { href: '/priorities',   label: 'This Week',       icon: ListChecks },
  { href: '/settings',     label: 'Settings',        icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-6 py-5 border-b border-[#D8EDE8]">
        <div className="w-8 h-8 rounded-lg bg-[#1F6F68] flex items-center justify-center">
          <Leaf size={16} className="text-white" />
        </div>
        <span className="font-semibold text-[#1F6F68] text-lg tracking-tight">Moomi</span>
      </div>

      {/* Branch pill */}
      <div className="mx-4 mt-4 px-3 py-2 rounded-lg bg-[#EAF4F0] border border-[#C8DDD8]">
        <p className="text-[10px] text-[#6B8C86] font-medium uppercase tracking-wide">Active Branch</p>
        <p className="text-sm font-medium text-[#24312E] truncate">Moomi Café – Main Branch</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-3 space-y-0.5">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                active
                  ? 'bg-[#1F6F68] text-white'
                  : 'text-[#4A7A73] hover:bg-[#EAF4F0] hover:text-[#1F6F68]'
              }`}
            >
              <Icon size={17} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-[#D8EDE8]">
        <p className="text-[11px] text-[#8FAF9B]">Moomi v1.0 MVP</p>
        <p className="text-[11px] text-[#8FAF9B]">Food Business Decision System</p>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-white border-b border-[#D8EDE8] flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-[#1F6F68] flex items-center justify-center">
            <Leaf size={14} className="text-white" />
          </div>
          <span className="font-semibold text-[#1F6F68]">Moomi</span>
        </div>
        <button onClick={() => setOpen(!open)} className="text-[#1F6F68]">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile overlay */}
      {open && (
        <div
          className="md:hidden fixed inset-0 z-30 bg-black/20"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <div className={`md:hidden fixed top-0 left-0 bottom-0 z-40 w-64 bg-white transition-transform duration-200 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <SidebarContent />
      </div>

      {/* Desktop sidebar */}
      <div className="hidden md:flex flex-col w-60 bg-white border-r border-[#D8EDE8] flex-shrink-0 h-full">
        <SidebarContent />
      </div>
    </>
  );
}
