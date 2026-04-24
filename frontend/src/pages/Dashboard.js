import React, { useMemo } from 'react';
import { useERP } from '../context/ERPContext';
import {
  FileText, Clock, CurrencyDollar, CheckCircle,
  TrendUp, Package, ArrowUpRight, Truck, Wallet, UsersThree
} from '@phosphor-icons/react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';

function computeAccountsStatus(schedule) {
  if (!schedule || schedule.length === 0) return 'Pending';
  if (schedule.every(s => s.paid)) return 'Complete';
  if (schedule.some(s => s.paid)) return 'Partial';
  return 'Pending';
}

function normalizeStatus(s) {
  if (!s) return 'Pending';
  if (s === 'Completed' || s === 'Acknowledged') return 'Complete';
  return s;
}

const StatCard = ({ title, value, icon: Icon, gradient, trend, trendLabel, sub }) => (
  <div
    className="stat-card bg-white rounded-xl p-6 border flex flex-col gap-3"
    style={{ borderColor: '#E2E8F0', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}
    data-testid={`stat-${title.toLowerCase().replace(/\s+/g, '-')}`}
  >
    <div className="flex items-start justify-between">
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center"
        style={{ background: gradient }}
      >
        <Icon size={22} weight="fill" className="text-white" />
      </div>
      {trend !== undefined && (
        <span
          className="flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full"
          style={{ background: trend >= 0 ? '#DCFCE7' : '#FEE2E2', color: trend >= 0 ? '#15803D' : '#DC2626' }}
        >
          <ArrowUpRight size={12} style={{ transform: trend < 0 ? 'rotate(90deg)' : '' }} />
          {Math.abs(trend)}%
        </span>
      )}
    </div>
    <div>
      <p className="text-3xl font-bold tracking-tight" style={{ color: '#0F172A', fontFamily: 'Chivo, sans-serif' }}>
        {value}
      </p>
      <p className="text-sm font-medium mt-0.5" style={{ color: '#64748B' }}>{title}</p>
      {sub && <p className="text-xs mt-1" style={{ color: '#94A3B8' }}>{sub}</p>}
    </div>
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white rounded-xl px-4 py-3 border text-sm" style={{ borderColor: '#E2E8F0', boxShadow: '0 4px 20px rgba(0,0,0,0.12)' }}>
        <p className="font-semibold text-slate-800 mb-1">{label}</p>
        <p className="text-blue-600 font-bold">₹{payload[0].value.toLocaleString('en-IN')}</p>
      </div>
    );
  }
  return null;
};

const PO_STATUS_COLORS = {
  Draft:              { bg: '#F1F5F9', text: '#475569' },
  Generated:          { bg: '#EFF6FF', text: '#2563EB' },
  Sent:               { bg: '#EFF6FF', text: '#1D4ED8' },
  'Partially Received': { bg: '#FFFBEB', text: '#D97706' },
  Completed:          { bg: '#F0FDF4', text: '#15803D' },
  Cancelled:          { bg: '#FEF2F2', text: '#DC2626' },
};

export const Dashboard = () => {
  const { data } = useERP();

  const pendingPOs   = data.purchaseOrders.filter(po => ['Draft', 'Generated', 'Sent'].includes(po.status)).length;
  const pendingGRNs  = data.purchaseOrders.filter(po => po.status === 'Sent').length;
  const unpaidInvoices = data.invoices.filter(inv => inv.status !== 'Paid').length;
  const completedPOs = data.purchaseOrders.filter(po => po.status === 'Completed').length;

  // Live status breakdown — recomputed on every render (auto-updates as context changes)
  const liveBreakdown = useMemo(() => {
    const trackedPOs = data.purchaseOrders.filter(po => po.poNumber);
    const breakdown = { Pending: 0, 'In Progress': 0, Completed: 0 };
    const vendor = { Pending: 0, 'In Progress': 0, Complete: 0 };
    const warehouse = { Pending: 0, 'In Progress': 0, Complete: 0 };
    const payment = { Pending: 0, Partial: 0, Complete: 0 };

    trackedPOs.forEach(po => {
      // PO-level status bucket
      if (po.status === 'Completed') breakdown.Completed++;
      else if (po.status === 'Draft' || po.status === 'Generated') breakdown.Pending++;
      else breakdown['In Progress']++;

      const entry = data.trackerEntries?.[po.id] || {};
      const vS = normalizeStatus(entry.vendor?.status);
      const wS = normalizeStatus(entry.warehouse?.status);
      const aS = computeAccountsStatus(entry.accounts?.paymentSchedule);

      if (vS === 'Complete') vendor.Complete++;
      else if (vS === 'Pending') vendor.Pending++;
      else vendor['In Progress']++;

      if (wS === 'Complete') warehouse.Complete++;
      else if (wS === 'Pending') warehouse.Pending++;
      else warehouse['In Progress']++;

      payment[aS] = (payment[aS] || 0) + 1;
    });

    return { total: trackedPOs.length, breakdown, vendor, warehouse, payment };
  }, [data.purchaseOrders, data.trackerEntries]);

  const monthlyData = [
    { month: 'Oct', value: 45000 },
    { month: 'Nov', value: 52000 },
    { month: 'Dec', value: 48000 },
    { month: 'Jan', value: 61000 },
    { month: 'Feb', value: 55000 },
    { month: 'Mar', value: 67000 },
    { month: 'Apr', value: 74000 },
  ];

  return (
    <div className="p-8 fade-in">
      {/* Page title */}
      <div className="mb-8 flex items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: '#0F172A', fontFamily: 'Chivo, sans-serif' }}>
            Good morning, Admin 👋
          </h1>
          <p className="text-sm mt-1" style={{ color: '#64748B' }}>
            Here's what's happening with your procurement today.
          </p>
        </div>
        <span
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold"
          style={{ background: '#ECFDF5', color: '#047857', border: '1px solid #A7F3D0' }}
          data-testid="live-indicator"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          Live · Auto-updates
        </span>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <StatCard
          title="Pending POs"
          value={pendingPOs}
          icon={FileText}
          gradient="linear-gradient(135deg, #3B82F6, #6366F1)"
          trend={12}
          sub="vs last month"
        />
        <StatCard
          title="Pending GRNs"
          value={pendingGRNs}
          icon={Clock}
          gradient="linear-gradient(135deg, #F59E0B, #EF4444)"
          trend={-5}
          sub="vs last month"
        />
        <StatCard
          title="Unpaid Invoices"
          value={unpaidInvoices}
          icon={CurrencyDollar}
          gradient="linear-gradient(135deg, #EF4444, #EC4899)"
          sub="action required"
        />
        <StatCard
          title="Completed POs"
          value={completedPOs}
          icon={CheckCircle}
          gradient="linear-gradient(135deg, #10B981, #059669)"
          trend={8}
          sub="vs last month"
        />
      </div>

      {/* Live Status Tracking */}
      <div className="bg-white rounded-xl border p-6 mb-8" style={{ borderColor: '#E2E8F0', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-base font-bold" style={{ color: '#0F172A', fontFamily: 'Chivo, sans-serif' }}>
              Live PO Status Tracking
            </h2>
            <p className="text-xs mt-0.5" style={{ color: '#94A3B8' }}>
              Real-time breakdown across {liveBreakdown.total} active PO(s) — updates without reload
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold px-3 py-1 rounded-full" style={{ background: '#F1F5F9', color: '#64748B' }}>
              Total: {liveBreakdown.total}
            </span>
          </div>
        </div>

        {/* PO status row */}
        <div className="grid grid-cols-3 gap-4 mb-5">
          {[
            { label: 'Pending', value: liveBreakdown.breakdown.Pending, bg: '#FFFBEB', color: '#D97706', dot: '#F59E0B' },
            { label: 'In Progress', value: liveBreakdown.breakdown['In Progress'], bg: '#EFF6FF', color: '#2563EB', dot: '#3B82F6' },
            { label: 'Completed', value: liveBreakdown.breakdown.Completed, bg: '#F0FDF4', color: '#15803D', dot: '#10B981' },
          ].map(s => (
            <div key={s.label} className="rounded-lg p-4 flex items-center justify-between" style={{ background: s.bg }} data-testid={`po-status-${s.label.toLowerCase().replace(' ', '-')}`}>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: s.dot }} />
                <span className="text-xs font-bold uppercase tracking-wider" style={{ color: s.color }}>{s.label}</span>
              </div>
              <span className="text-2xl font-bold" style={{ color: s.color, fontFamily: 'Chivo, sans-serif' }}>{s.value}</span>
            </div>
          ))}
        </div>

        {/* Department status breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { title: 'Vendor Status',    icon: UsersThree, accent: '#3B82F6', bg: '#EFF6FF', counts: liveBreakdown.vendor },
            { title: 'Warehouse Status', icon: Truck,      accent: '#10B981', bg: '#F0FDF4', counts: liveBreakdown.warehouse },
            { title: 'Payment Status',   icon: Wallet,     accent: '#F59E0B', bg: '#FFFBEB', counts: liveBreakdown.payment },
          ].map(group => {
            const Ic = group.icon;
            return (
              <div key={group.title} className="border rounded-lg p-4" style={{ borderColor: '#E2E8F0' }}>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: group.bg }}>
                    <Ic size={15} weight="fill" style={{ color: group.accent }} />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider" style={{ color: '#475569' }}>{group.title}</span>
                </div>
                <div className="space-y-2">
                  {Object.entries(group.counts).map(([k, v]) => (
                    <div key={k} className="flex items-center justify-between text-sm">
                      <span className="text-slate-500">{k}</span>
                      <span className="font-bold" style={{ color: '#0F172A' }}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Chart + Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-8">
        {/* Spend Chart */}
        <div
          className="lg:col-span-2 bg-white rounded-xl p-6 border"
          style={{ borderColor: '#E2E8F0', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-bold" style={{ color: '#0F172A', fontFamily: 'Chivo, sans-serif' }}>
                Monthly Spend
              </h2>
              <p className="text-xs mt-0.5" style={{ color: '#94A3B8' }}>Last 7 months procurement value</p>
            </div>
            <span
              className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-full"
              style={{ background: '#EFF6FF', color: '#2563EB' }}
            >
              <TrendUp size={13} />
              +14% overall
            </span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={monthlyData} margin={{ top: 5, right: 5, bottom: 0, left: 10 }}>
              <defs>
                <linearGradient id="spendGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94A3B8', fontWeight: 500 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#94A3B8', fontWeight: 500 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#3B82F6"
                strokeWidth={2.5}
                fill="url(#spendGradient)"
                dot={{ fill: '#3B82F6', r: 4, strokeWidth: 2, stroke: '#fff' }}
                activeDot={{ r: 6, stroke: '#3B82F6', strokeWidth: 2, fill: '#fff' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Quick Stats */}
        <div
          className="bg-white rounded-xl p-6 border flex flex-col gap-4"
          style={{ borderColor: '#E2E8F0', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}
        >
          <h2 className="text-base font-bold" style={{ color: '#0F172A', fontFamily: 'Chivo, sans-serif' }}>
            Catalogue
          </h2>
          {[
            { label: 'Total Products', value: data.products.length, color: '#3B82F6', bg: '#EFF6FF', icon: Package },
            { label: 'Total Vendors', value: data.vendors.length, color: '#8B5CF6', bg: '#F5F3FF', icon: CheckCircle },
            { label: 'Vendor Mappings', value: data.vendorProductMappings.length, color: '#F59E0B', bg: '#FFFBEB', icon: TrendUp },
            { label: 'Purchase Requests', value: (data.purchaseRequests || []).length, color: '#10B981', bg: '#F0FDF4', icon: FileText },
          ].map(({ label, value, color, bg, icon: Icon }) => (
            <div key={label} className="flex items-center justify-between py-3" style={{ borderBottom: '1px solid #F1F5F9' }}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: bg }}>
                  <Icon size={15} style={{ color }} weight="fill" />
                </div>
                <span className="text-sm font-medium" style={{ color: '#374151' }}>{label}</span>
              </div>
              <span className="text-sm font-bold" style={{ color: '#0F172A' }}>{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* PO Tracking Table */}
      <div
        className="bg-white rounded-xl border overflow-hidden"
        style={{ borderColor: '#E2E8F0', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}
      >
        <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: '#F1F5F9' }}>
          <div>
            <h2 className="text-base font-bold" style={{ color: '#0F172A', fontFamily: 'Chivo, sans-serif' }}>
              Live PO Tracking
            </h2>
            <p className="text-xs mt-0.5" style={{ color: '#94A3B8' }}>Real-time purchase order status</p>
          </div>
          <span
            className="text-xs font-semibold px-3 py-1.5 rounded-full"
            style={{ background: '#F1F5F9', color: '#64748B' }}
          >
            {data.purchaseOrders.length} orders
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full" data-testid="live-po-tracking-table">
            <thead>
              <tr style={{ background: '#F8FAFC' }}>
                {['PO Number', 'Vendor', 'PO Status', 'GRN Status', 'Invoice Status', 'Total Amount'].map((h, i) => (
                  <th
                    key={h}
                    className={`text-xs font-semibold uppercase tracking-wider py-3 px-5 ${i === 5 ? 'text-right' : 'text-left'}`}
                    style={{ color: '#94A3B8', letterSpacing: '0.08em', borderBottom: '1px solid #F1F5F9' }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.purchaseOrders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-16">
                    <div className="flex flex-col items-center gap-3">
                      <div
                        className="w-14 h-14 rounded-2xl flex items-center justify-center"
                        style={{ background: '#F1F5F9' }}
                      >
                        <FileText size={26} style={{ color: '#CBD5E1' }} />
                      </div>
                      <p className="text-sm font-medium" style={{ color: '#94A3B8' }}>No purchase orders yet</p>
                      <p className="text-xs" style={{ color: '#CBD5E1' }}>Create a purchase request to get started</p>
                    </div>
                  </td>
                </tr>
              ) : (
                data.purchaseOrders.map((po, idx) => {
                  const vendor = data.vendors.find(v => v.id === po.vendorId);
                  const grns = data.grns.filter(g => g.poId === po.id);
                  const invoices = data.invoices.filter(inv => inv.poId === po.id);
                  const grnStatus = grns.length > 0 ? 'Received' : 'Pending';
                  const invoiceStatus = invoices.length > 0 ? invoices[0].status : 'Pending';
                  const sc = PO_STATUS_COLORS[po.status] || { bg: '#F1F5F9', text: '#475569' };

                  return (
                    <tr
                      key={po.id}
                      className="data-row"
                      style={{ background: idx % 2 === 0 ? '#FFFFFF' : '#FAFAFA', borderBottom: '1px solid #F8FAFC' }}
                      data-testid={`po-row-${po.id}`}
                    >
                      <td className="py-3.5 px-5">
                        <span className="text-sm font-semibold" style={{ color: '#0F172A' }}>{po.poNumber}</span>
                      </td>
                      <td className="py-3.5 px-5 text-sm" style={{ color: '#374151' }}>{vendor?.name || 'N/A'}</td>
                      <td className="py-3.5 px-5">
                        <span className="badge" style={{ background: sc.bg, color: sc.text }}>{po.status}</span>
                      </td>
                      <td className="py-3.5 px-5">
                        <span
                          className="badge"
                          style={{
                            background: grnStatus === 'Received' ? '#F0FDF4' : '#FFFBEB',
                            color: grnStatus === 'Received' ? '#15803D' : '#D97706'
                          }}
                        >
                          {grnStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-5">
                        <span
                          className="badge"
                          style={{
                            background: invoiceStatus === 'Paid' ? '#F0FDF4' : '#FEF2F2',
                            color: invoiceStatus === 'Paid' ? '#15803D' : '#DC2626'
                          }}
                        >
                          {invoiceStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <span className="text-sm font-bold" style={{ color: '#0F172A' }}>
                          ₹{po.totalAmount?.toLocaleString('en-IN') || '0'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
