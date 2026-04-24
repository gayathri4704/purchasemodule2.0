import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import {
  ChartBar, Package, UsersThree, LinkSimple, ShoppingCart,
  FileText, ClipboardText, Bell, Wallet, ChartLine,
  CaretRight, Cube
} from '@phosphor-icons/react';

const menuGroups = [
  {
    label: 'Analytics',
    items: [
      { path: '/dashboard', label: 'Dashboard', icon: ChartBar },
    ]
  },
  {
    label: 'Catalogue',
    items: [
      { path: '/products',       label: 'Products',        icon: Package },
      { path: '/vendors',        label: 'Vendors',         icon: UsersThree },
      { path: '/vendor-products',label: 'Vendor Products', icon: Cube },
      { path: '/vendor-mapping', label: 'Vendor Mapping',  icon: LinkSimple },
    ]
  },
  {
    label: 'Procurement',
    items: [
      { path: '/purchase-request',  label: 'Purchase Request',  icon: ShoppingCart },
      { path: '/purchase-orders',   label: 'Purchase Orders',   icon: FileText },
      { path: '/purchase-tracker',  label: 'Purchase Tracker',  icon: ClipboardText },
    ]
  },
  {
    label: 'Finance & Reports',
    items: [
      { path: '/vendor-ledger', label: 'Vendor Ledger', icon: Wallet },
      { path: '/po-reports',    label: 'PO Reports',    icon: ChartLine },
    ]
  }
];

const allItems = menuGroups.flatMap(g => g.items);

export const Layout = () => {
  const location = useLocation();
  const currentLabel = allItems.find(item => item.path === location.pathname)?.label || 'ERP';

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#F1F5F9' }}>

      {/* ── Sidebar ─────────────────────────────────────────── */}
      <aside
        className="flex flex-col flex-shrink-0 overflow-y-auto"
        style={{
          width: '240px',
          background: '#0F172A',
          borderRight: '1px solid rgba(255,255,255,0.06)'
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 mb-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #3B82F6, #6366F1)' }}
          >
            <Cube size={18} weight="fill" className="text-white" />
          </div>
          <div>
            <span className="text-white font-bold text-sm tracking-tight block" style={{ fontFamily: 'Chivo, sans-serif', letterSpacing: '-0.01em' }}>
              ProcureSync
            </span>
            <span className="text-xs" style={{ color: '#475569' }}>ERP Platform</span>
          </div>
        </div>

        {/* Nav Groups */}
        <nav className="flex-1 px-3 py-2">
          {menuGroups.map(group => (
            <div key={group.label} className="mb-5">
              <p className="text-xs font-semibold uppercase tracking-widest px-3 mb-2" style={{ color: '#334155', letterSpacing: '0.12em' }}>
                {group.label}
              </p>
              {group.items.map(item => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                    className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
                  >
                    <Icon size={17} weight={isActive ? 'fill' : 'regular'} style={{ flexShrink: 0 }} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* User Profile */}
        <div className="px-3 py-4" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex items-center gap-3 px-3 py-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.05)' }}>
            <img
              src="https://images.unsplash.com/photo-1544723495-432537d12f6c?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NzN8MHwxfHNlYXJjaHwxfHxjb3Jwb3JhdGUlMjBhdmF0YXJ8ZW58MHx8fHwxNzc1NzM0OTAyfDA&ixlib=rb-4.1.0&q=85"
              alt="User"
              className="w-8 h-8 rounded-full object-cover flex-shrink-0"
              style={{ border: '1.5px solid rgba(255,255,255,0.15)' }}
            />
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-white truncate">Admin User</p>
              <p className="text-xs truncate" style={{ color: '#64748B' }}>Purchase Manager</p>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Right panel ─────────────────────────────────────── */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Header */}
        <header
          className="flex items-center justify-between flex-shrink-0 px-8"
          style={{
            height: '60px',
            background: '#FFFFFF',
            borderBottom: '1px solid #E2E8F0',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
          }}
        >
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm">
            <span style={{ color: '#94A3B8', fontWeight: 500 }}>ProcureSync</span>
            <CaretRight size={13} style={{ color: '#CBD5E1' }} />
            <span style={{ color: '#0F172A', fontWeight: 600 }}>{currentLabel}</span>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-3">
            <button
              className="relative w-9 h-9 rounded-lg flex items-center justify-center transition-colors"
              style={{ background: '#F8FAFC', border: '1px solid #E2E8F0' }}
            >
              <Bell size={18} style={{ color: '#64748B' }} />
              <span
                className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
                style={{ background: '#3B82F6', boxShadow: '0 0 0 1.5px white' }}
              />
            </button>

            <div className="flex items-center gap-2.5 pl-3" style={{ borderLeft: '1px solid #E2E8F0' }}>
              <img
                src="https://images.unsplash.com/photo-1544723495-432537d12f6c?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NzN8MHwxfHNlYXJjaHwxfHxjb3Jwb3JhdGUlMjBhdmF0YXJ8ZW58MHx8fHwxNzc1NzM0OTAyfDA&ixlib=rb-4.1.0&q=85"
                alt="User"
                className="w-8 h-8 rounded-full object-cover"
                style={{ border: '2px solid #E2E8F0' }}
              />
              <div className="hidden sm:block">
                <p className="text-xs font-semibold" style={{ color: '#0F172A' }}>Admin User</p>
                <p className="text-xs" style={{ color: '#94A3B8' }}>Manager</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto" style={{ background: '#F1F5F9' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};
