import React, { useState, useMemo, useEffect } from 'react';
import { useERP } from '../context/ERPContext';
import { Eye, X, Plus, Trash, MagnifyingGlass } from '@phosphor-icons/react';
import { PODetailView } from '../components/PODetailView';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';

const WAREHOUSE_TEAM = ['R. Selvam', 'M. Prabhu', 'K. Raj', 'S. Kumar', 'B. Anand'];
const ACCOUNTS_TEAM  = ['P. Kumar', 'S. Meena', 'A. Ravi', 'G. Priya', 'N. Sathish'];

const TRACKER_TABS = [
  { key: 'All',      activeColor: 'bg-blue-600 text-white' },
  { key: 'Pending',  activeColor: 'bg-amber-500 text-white' },
  { key: 'Partial',  activeColor: 'bg-orange-500 text-white' },
  { key: 'Complete', activeColor: 'bg-emerald-600 text-white' },
];

const STATUS_COLORS = {
  Pending:      'bg-amber-100 text-amber-700 border-amber-200',
  Partial:      'bg-orange-100 text-orange-700 border-orange-200',
  Acknowledged: 'bg-blue-100 text-blue-700 border-blue-200',
  Complete:     'bg-emerald-100 text-emerald-700 border-emerald-200',
  Completed:    'bg-emerald-100 text-emerald-700 border-emerald-200',
};

function computeAccountsStatus(schedule) {
  if (!schedule || schedule.length === 0) return 'Pending';
  if (schedule.every(s => s.paid)) return 'Complete';
  if (schedule.some(s => s.paid)) return 'Partial';
  return 'Pending';
}

function computeOverallStatus(vStatus, wStatus, aStatus) {
  const norm = s => (s === 'Completed' || s === 'Complete' || s === 'Acknowledged') ? 'Complete' : (s || 'Pending');
  const all = [norm(vStatus), norm(wStatus), norm(aStatus)];
  if (all.every(s => s === 'Complete')) return 'Complete';
  if (all.some(s => s !== 'Pending')) return 'Partial';
  return 'Pending';
}

function StatusChip({ status }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${STATUS_COLORS[status] || 'bg-slate-100 text-slate-500 border-slate-200'}`}>
      {status}
    </span>
  );
}

function ActionButton({ label, status, onClick, colorClass }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-xs font-semibold transition-all hover:shadow-sm ${
        status && status !== 'Pending'
          ? (STATUS_COLORS[status] || 'bg-slate-100 text-slate-600 border-slate-200')
          : `${colorClass} hover:opacity-90`
      }`}
    >
      <span>{label}</span>
      <span className="ml-1 opacity-60 text-xs">▾</span>
    </button>
  );
}

function VendorModal({ open, onClose, entry, onSave }) {
  const [status, setStatus] = useState('Pending');

  useEffect(() => {
    if (open) {
      setStatus(entry?.status || 'Pending');
    }
  }, [open, entry]);

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-sm" aria-describedby="vendor-modal-desc">
        <DialogHeader>
          <DialogTitle style={{ fontFamily: 'Chivo, sans-serif' }}>Vendor Acknowledge Status</DialogTitle>
        </DialogHeader>
        <p id="vendor-modal-desc" className="sr-only">Update vendor status</p>
        <div className="space-y-5 pt-1">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Status</label>
            <div className="grid grid-cols-2 gap-2">
              {['Pending', 'Partial', 'Acknowledged', 'Completed'].map(s => (
                <button
                  key={s}
                  onClick={() => setStatus(s)}
                  className={`py-2.5 rounded-lg border text-xs font-semibold transition-all ${
                    status === s
                      ? STATUS_COLORS[s]
                      : 'bg-white text-slate-400 border-slate-200 hover:border-slate-300 hover:text-slate-600'
                  }`}
                  data-testid={`vendor-status-${s.toLowerCase()}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => { onSave({ status }); onClose(); }}
            className="w-full py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
            data-testid="vendor-status-save"
          >
            Save
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function WarehouseModal({ open, onClose, entry, onSave }) {
  const [name, setName]     = useState('');
  const [status, setStatus] = useState('Pending');

  useEffect(() => {
    if (open) {
      setName(entry?.approvedBy || '');
      setStatus(entry?.status || 'Pending');
    }
  }, [open, entry]);

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-sm" aria-describedby="warehouse-modal-desc">
        <DialogHeader>
          <DialogTitle style={{ fontFamily: 'Chivo, sans-serif' }}>Warehouse Status</DialogTitle>
        </DialogHeader>
        <p id="warehouse-modal-desc" className="sr-only">Update warehouse receipt status</p>
        <div className="space-y-5 pt-1">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Approved By</label>
            <select
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
            >
              <option value="">Select name…</option>
              {WAREHOUSE_TEAM.map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Receipt Status</label>
            <div className="grid grid-cols-3 gap-2">
              {['Pending', 'Partial', 'Complete'].map(s => (
                <button
                  key={s}
                  onClick={() => setStatus(s)}
                  className={`py-2.5 rounded-lg border text-xs font-semibold transition-all ${
                    status === s
                      ? STATUS_COLORS[s]
                      : 'bg-white text-slate-400 border-slate-200 hover:border-slate-300 hover:text-slate-600'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => { onSave({ approvedBy: name, status }); onClose(); }}
            className="w-full py-2.5 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors"
          >
            Save
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function AccountsModal({ open, onClose, entry, poTotal, onSave }) {
  const [name, setName]     = useState('');
  const [splits, setSplits] = useState([]);

  useEffect(() => {
    if (open) {
      setName(entry?.paymentBy || '');
      const existing = entry?.paymentSchedule;
      setSplits(
        existing && existing.length > 0
          ? existing.map(s => ({ ...s }))
          : [
              { label: 'Advance', amount: '', dueDate: '', paid: false, paidAt: '' },
              { label: 'Slot 1',  amount: '', dueDate: '', paid: false, paidAt: '' },
            ]
      );
    }
  }, [open, entry]);

  const total      = parseFloat(poTotal || 0);
  const splitTotal = splits.reduce((s, sp) => s + parseFloat(sp.amount || 0), 0);
  const isValid    = total === 0 || Math.abs(splitTotal - total) < 0.01;
  const acctStatus = computeAccountsStatus(splits);

  const update = (idx, field, val) =>
    setSplits(prev => prev.map((s, i) => i === idx ? { ...s, [field]: val } : s));

  const markPaid = (idx) => {
    const now = new Date().toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' });
    setSplits(prev => prev.map((s, i) => {
      if (i !== idx) return s;
      const nowPaid = !s.paid;
      return { ...s, paid: nowPaid, paidAt: nowPaid ? now : '' };
    }));
  };

  const addSplit = () =>
    setSplits(prev => [...prev, { label: `Slot ${prev.length}`, amount: '', dueDate: '', paid: false, paidAt: '' }]);

  const removeSplit = (idx) => {
    if (splits.length > 1) setSplits(prev => prev.filter((_, i) => i !== idx));
  };

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto" aria-describedby="accounts-modal-desc">
        <DialogHeader>
          <DialogTitle style={{ fontFamily: 'Chivo, sans-serif' }}>Payment Status</DialogTitle>
        </DialogHeader>
        <p id="accounts-modal-desc" className="sr-only">Manage payment splits and status</p>
        <div className="space-y-5 pt-1">

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Payment By</label>
            <select
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-purple-400"
            >
              <option value="">Select name…</option>
              {ACCOUNTS_TEAM.map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>

          {total > 0 && (
            <div className="flex items-center justify-between bg-purple-50 rounded-xl px-4 py-3 border border-purple-100">
              <span className="text-sm font-semibold text-purple-800">PO Total Amount</span>
              <span className="text-base font-bold text-purple-900">
                ₹{total.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </span>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Payment Splits</label>
              <button
                onClick={addSplit}
                className="flex items-center gap-1 text-xs text-purple-600 font-semibold hover:text-purple-800 transition-colors"
              >
                <Plus size={12} weight="bold" /> Add Split
              </button>
            </div>
            <div className="space-y-3">
              {splits.map((split, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl border p-3.5 transition-colors ${
                    split.paid ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <input
                      value={split.label}
                      onChange={e => update(idx, 'label', e.target.value)}
                      className="text-sm font-bold bg-transparent text-slate-700 border-b border-dashed border-slate-300 focus:outline-none focus:border-purple-400 w-24"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => markPaid(idx)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${
                          split.paid
                            ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                            : 'bg-white text-slate-500 border-slate-200 hover:border-emerald-400 hover:text-emerald-600'
                        }`}
                      >
                        {split.paid ? '✓ Paid' : 'Mark Paid'}
                      </button>
                      {splits.length > 1 && (
                        <button
                          onClick={() => removeSplit(idx)}
                          className="text-slate-300 hover:text-red-400 transition-colors"
                        >
                          <Trash size={14} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs text-slate-400 block mb-0.5">Amount (₹)</label>
                      <div className="flex items-center gap-1 border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white focus-within:ring-1 focus-within:ring-purple-300">
                        <span className="text-xs text-slate-400">₹</span>
                        <input
                          type="number"
                          min="0"
                          value={split.amount}
                          onChange={e => update(idx, 'amount', e.target.value)}
                          placeholder="0.00"
                          className="flex-1 text-xs text-slate-700 bg-transparent outline-none min-w-0"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-0.5">Due Date</label>
                      <input
                        type="date"
                        value={split.dueDate}
                        onChange={e => update(idx, 'dueDate', e.target.value)}
                        className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-700 bg-white focus:outline-none focus:ring-1 focus:ring-purple-300"
                      />
                    </div>
                  </div>

                  {split.paid && split.paidAt && (
                    <p className="text-xs text-emerald-600 font-medium mt-2">
                      ✓ Paid on {split.paidAt}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {total > 0 && (
              <div className={`mt-2 flex items-center justify-between text-xs px-3 py-2 rounded-lg ${
                isValid ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
              }`}>
                <span>Split total: ₹{splitTotal.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                {!isValid && <span className="font-semibold">Must equal ₹{total.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>}
                {isValid && splitTotal > 0 && <span className="font-semibold">✓ Balanced</span>}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between bg-slate-50 rounded-lg px-4 py-2.5 border border-slate-100">
            <span className="text-xs font-semibold text-slate-500">Overall Payment Status</span>
            <StatusChip status={acctStatus} />
          </div>

          <button
            onClick={() => { onSave({ paymentBy: name, paymentSchedule: splits }); onClose(); }}
            className="w-full py-2.5 rounded-lg bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 transition-colors"
          >
            Save Payment Status
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export const PurchaseTracker = () => {
  const { data, updateTrackerEntry } = useERP();
  const [activeTab, setActiveTab]   = useState('All');
  const [viewPO, setViewPO]         = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const [vendorModal,    setVendorModal]    = useState({ open: false, poId: null });
  const [warehouseModal, setWarehouseModal] = useState({ open: false, poId: null });
  const [accountsModal,  setAccountsModal]  = useState({ open: false, poId: null });

  const trackedPOs = useMemo(() =>
    (data.purchaseOrders || []).filter(po =>
      ['Generated', 'Sent', 'Partially Received', 'Completed'].includes(po.status)
    ),
    [data.purchaseOrders]
  );

  const getEntry  = (poId)   => data.trackerEntries?.[poId] || {};
  const getVendorName = (po) => (data.vendors || []).find(v => v.id === po.vendorId)?.name || po.vendorId || '—';

  const getProductSummary = (po) => {
    const items = po.items || [];
    if (!items.length) return { name: '—', detail: '' };
    const first = items[0];
    return {
      name:   first.productName || first.brand || '—',
      detail: items.length > 1 ? `+${items.length - 1} more item(s)` : `Qty: ${first.quantity}`
    };
  };

  const poRows = useMemo(() =>
    trackedPOs.map(po => {
      const entry     = getEntry(po.id);
      const vendor    = entry.vendor    || {};
      const warehouse = entry.warehouse || {};
      const accounts  = entry.accounts  || {};
      const acctStatus = computeAccountsStatus(accounts.paymentSchedule);
      const overall    = computeOverallStatus(vendor.status, warehouse.status, acctStatus);
      return { po, vendor, warehouse, accounts, acctStatus, overall };
    }),
    [trackedPOs, data.trackerEntries]
  );

  const filteredRows = useMemo(() => {
    let rows = activeTab === 'All' ? poRows : poRows.filter(r => r.overall === activeTab);
    const q = searchTerm.trim().toLowerCase();
    if (q) {
      rows = rows.filter(({ po }) => {
        const vendorName = getVendorName(po).toLowerCase();
        const productNames = (po.items || [])
          .map(i => `${i.productName || ''} ${i.brand || ''} ${i.modelNumber || ''}`)
          .join(' ')
          .toLowerCase();
        const haystack = [
          po.poNumber || '',
          po.poDate || '',
          po.createdBy || '',
          po.status || '',
          String(po.totalAmount || ''),
          vendorName,
          productNames,
        ].join(' ').toLowerCase();
        return haystack.includes(q);
      });
    }
    return rows;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [poRows, activeTab, searchTerm, data.vendors]);

  const tabCounts = useMemo(() => {
    const c = { All: poRows.length, Pending: 0, Partial: 0, Complete: 0 };
    poRows.forEach(r => { if (c[r.overall] !== undefined) c[r.overall]++; });
    return c;
  }, [poRows]);

  const saveSection = (poId, section, updates) =>
    updateTrackerEntry(poId, section, updates);

  const activeVendorEntry    = vendorModal.poId    ? getEntry(vendorModal.poId).vendor    : null;
  const activeWarehouseEntry = warehouseModal.poId ? getEntry(warehouseModal.poId).warehouse : null;
  const activeAccountsEntry  = accountsModal.poId  ? getEntry(accountsModal.poId).accounts  : null;
  const activeAccountsPO     = accountsModal.poId  ? trackedPOs.find(p => p.id === accountsModal.poId) : null;

  if (viewPO) {
    const vendorObj = (data.vendors || []).find(v => v.id === viewPO.vendorId);
    const billingLocation = (data.companyLocations || []).find(l => l.id === viewPO.billingLocationId);
    const shippingLocation = (data.companyLocations || []).find(l => l.id === viewPO.shippingLocationId);
    return (
      <div className="p-6" style={{ background: '#F1F5F9', minHeight: '100%' }}>
        <button
          onClick={() => setViewPO(null)}
          className="mb-5 flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 font-semibold"
        >
          ← Back to Purchase Tracker
        </button>
        {vendorObj && billingLocation && shippingLocation ? (
          <PODetailView
            po={viewPO}
            vendor={vendorObj}
            billingLocation={billingLocation}
            shippingLocation={shippingLocation}
          />
        ) : (
          <div className="bg-white rounded-xl border border-slate-100 p-8 text-center text-sm text-slate-500">
            Unable to load full PO details — missing vendor or location data.
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full" style={{ background: '#F1F5F9' }}>
      <div className="bg-white border-b border-slate-200 px-8 py-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'Chivo, sans-serif' }}>
              Purchase Tracker
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Track vendor acknowledgement, warehouse receipt and payment status for all POs
            </p>
          </div>
          <div className="flex gap-2">
            <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">Purchase</span>
            <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-green-50 text-green-700 border border-green-200">Warehouse</span>
            <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">Accounts</span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto px-8 py-5">
        <div className="flex items-center justify-between gap-3 mb-5 flex-wrap">
          <div className="flex gap-2 flex-wrap">
            {TRACKER_TABS.map(tab => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium transition-all ${
                    isActive ? tab.activeColor + ' border-transparent shadow-sm' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {tab.key}
                  <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
                    isActive ? 'bg-white/25' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {tabCounts[tab.key] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {searchOpen && (
              <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-full px-3 py-1.5 shadow-sm">
                <MagnifyingGlass size={14} className="text-slate-400" />
                <input
                  autoFocus
                  type="text"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="PO No, Vendor, Product..."
                  className="text-sm text-slate-700 outline-none bg-transparent w-56"
                  data-testid="tracker-search-input"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="text-slate-300 hover:text-slate-500"
                    aria-label="Clear search"
                  >
                    <X size={12} weight="bold" />
                  </button>
                )}
              </div>
            )}
            <button
              onClick={() => {
                if (searchOpen) { setSearchOpen(false); setSearchTerm(''); }
                else setSearchOpen(true);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-semibold transition-all ${
                searchOpen
                  ? 'bg-blue-600 text-white border-transparent shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
              data-testid="tracker-search-button"
            >
              <MagnifyingGlass size={14} weight="bold" />
              {searchOpen ? 'Close' : 'Search'}
            </button>
          </div>
        </div>

        {trackedPOs.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-100 p-16 text-center">
            <div className="text-5xl mb-4">📋</div>
            <h3 className="text-lg font-semibold text-slate-700 mb-2">No POs to track yet</h3>
            <p className="text-sm text-slate-400">POs appear here once they are generated from Purchase Orders.</p>
          </div>
        ) : filteredRows.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-100 p-12 text-center">
            <p className="text-slate-400 text-sm">No POs match this filter.</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-100 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="py-3 px-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400 w-10">S.No</th>
                    <th className="py-3 px-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">Created By</th>
                    <th className="py-3 px-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">Product Details</th>
                    <th className="py-3 px-4 text-left text-xs font-bold uppercase tracking-wider text-slate-400">Details</th>
                    <th className="py-3 px-4 text-center text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 border-l border-blue-100 w-40">Vendor</th>
                    <th className="py-3 px-4 text-center text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 border-l border-emerald-100 w-40">Warehouse</th>
                    <th className="py-3 px-4 text-center text-xs font-bold uppercase tracking-wider text-purple-600 bg-purple-50 border-l border-purple-100 w-44">Accounts</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map(({ po, vendor, warehouse, accounts, acctStatus, overall }, idx) => {
                    const { name: prodName, detail: prodDetail } = getProductSummary(po);
                    const vendorName = getVendorName(po);

                    return (
                      <tr
                        key={po.id}
                        style={{
                          background: idx % 2 === 0 ? '#fff' : '#FAFBFD',
                          borderBottom: '1px solid #F1F5F9'
                        }}
                      >
                        <td className="py-4 px-4 text-center">
                          <span className="text-xs font-bold text-slate-400">{idx + 1}</span>
                        </td>

                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                              {(po.createdBy || 'A')[0].toUpperCase()}
                            </div>
                            <div>
                              <div className="text-xs font-semibold text-slate-700 whitespace-nowrap">
                                {po.createdBy || 'Admin'}
                              </div>
                              <div className="text-xs text-slate-400">{po.poDate || '—'}</div>
                            </div>
                          </div>
                        </td>

                        <td className="py-4 px-4">
                          <div className="text-xs font-semibold text-slate-800">{prodName}</div>
                          <div className="text-xs text-slate-400 mt-0.5">{prodDetail}</div>
                          <div className="text-xs text-blue-500 mt-0.5 font-medium">{vendorName}</div>
                          {po.totalAmount > 0 && (
                            <div className="text-xs text-slate-500 mt-0.5">
                              ₹{Number(po.totalAmount).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                            </div>
                          )}
                        </td>

                        <td className="py-4 px-4">
                          <button
                            onClick={() => setViewPO(po)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors mb-2"
                          >
                            <Eye size={12} />
                            View PO
                          </button>
                          <div className="text-xs font-medium text-slate-600">{po.poNumber || '—'}</div>
                          <div className="mt-2">
                            <StatusChip status={overall} />
                          </div>
                        </td>

                        {/* VENDOR */}
                        <td className="py-4 px-4 bg-blue-50/30 border-l border-blue-100 text-center">
                          <ActionButton
                            label={vendor.status || 'Pending'}
                            status={vendor.status}
                            onClick={() => setVendorModal({ open: true, poId: po.id })}
                            colorClass="bg-blue-50 text-blue-600 border-blue-200"
                          />
                          {vendor.approvedBy && (
                            <div className="text-xs text-slate-500 mt-1.5 text-center">{vendor.approvedBy}</div>
                          )}
                        </td>

                        {/* WAREHOUSE */}
                        <td className="py-4 px-4 bg-emerald-50/30 border-l border-emerald-100 text-center">
                          <ActionButton
                            label={warehouse.status || 'Pending'}
                            status={warehouse.status}
                            onClick={() => setWarehouseModal({ open: true, poId: po.id })}
                            colorClass="bg-emerald-50 text-emerald-600 border-emerald-200"
                          />
                          {warehouse.approvedBy && (
                            <div className="text-xs text-slate-500 mt-1.5 text-center">{warehouse.approvedBy}</div>
                          )}
                        </td>

                        {/* ACCOUNTS */}
                        <td className="py-4 px-4 bg-purple-50/30 border-l border-purple-100 text-center">
                          <ActionButton
                            label={acctStatus}
                            status={acctStatus}
                            onClick={() => setAccountsModal({ open: true, poId: po.id })}
                            colorClass="bg-purple-50 text-purple-600 border-purple-200"
                          />
                          {accounts.paymentBy && (
                            <div className="text-xs text-slate-500 mt-1.5 text-center">{accounts.paymentBy}</div>
                          )}
                          {accounts.paymentSchedule?.length > 0 && (
                            <div className="text-xs text-purple-500 mt-1 text-center">
                              {accounts.paymentSchedule.filter(s => s.paid).length}/{accounts.paymentSchedule.length} paid
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <VendorModal
        open={vendorModal.open}
        onClose={() => setVendorModal({ open: false, poId: null })}
        entry={activeVendorEntry}
        onSave={(updates) => saveSection(vendorModal.poId, 'vendor', updates)}
      />
      <WarehouseModal
        open={warehouseModal.open}
        onClose={() => setWarehouseModal({ open: false, poId: null })}
        entry={activeWarehouseEntry}
        onSave={(updates) => saveSection(warehouseModal.poId, 'warehouse', updates)}
      />
      <AccountsModal
        open={accountsModal.open}
        onClose={() => setAccountsModal({ open: false, poId: null })}
        entry={activeAccountsEntry}
        poTotal={activeAccountsPO?.totalAmount}
        onSave={(updates) => saveSection(accountsModal.poId, 'accounts', updates)}
      />
    </div>
  );
};
