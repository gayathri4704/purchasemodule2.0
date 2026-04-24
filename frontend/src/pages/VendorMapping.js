import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Plus, Pencil, Trash } from '@phosphor-icons/react';

export const VendorMapping = () => {
  const { data, addVendorProductMapping, updateVendorProductMapping, deleteVendorProductMapping } = useERP();
  const [isOpen, setIsOpen] = useState(false);
  const [editingMapping, setEditingMapping] = useState(null);
  const [formData, setFormData] = useState({
    vendorId: '',
    productId: '',
    modelNumber: '',
    vendorPrice: '',
    leadTimeDays: '',
    minimumOrderQty: ''
  });

  const handleProductSelect = (productId) => {
    const product = data.products.find(p => p.id === productId);
    setFormData({
      ...formData,
      productId,
      modelNumber: product?.modelNumber || ''
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const mappingData = {
      ...formData,
      vendorPrice: Number(formData.vendorPrice),
      leadTimeDays: Number(formData.leadTimeDays),
      minimumOrderQty: Number(formData.minimumOrderQty)
    };
    if (editingMapping) {
      updateVendorProductMapping(editingMapping.id, mappingData);
    } else {
      addVendorProductMapping(mappingData);
    }
    setIsOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      vendorId: '',
      productId: '',
      modelNumber: '',
      vendorPrice: '',
      leadTimeDays: '',
      minimumOrderQty: ''
    });
    setEditingMapping(null);
  };

  const handleEdit = (mapping) => {
    setEditingMapping(mapping);
    setFormData(mapping);
    setIsOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this mapping?')) {
      deleteVendorProductMapping(id);
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900" style={{ fontFamily: 'Chivo, sans-serif' }}>
          Vendor Product Mapping
        </h1>
        <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl" data-testid="add-mapping-button">
              <Plus size={20} className="mr-2" weight="regular" />
              Add Mapping
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingMapping ? 'Edit Mapping' : 'Add Vendor Product Mapping'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4" data-testid="mapping-form">
              <div>
                <Label htmlFor="vendorId">Vendor *</Label>
                <Select value={formData.vendorId} onValueChange={(value) => setFormData({ ...formData, vendorId: value })} required>
                  <SelectTrigger data-testid="vendor-select">
                    <SelectValue placeholder="Select vendor" />
                  </SelectTrigger>
                  <SelectContent>
                    {data.vendors.map(vendor => (
                      <SelectItem key={vendor.id} value={vendor.id}>{vendor.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="productId">Product *</Label>
                <Select value={formData.productId} onValueChange={handleProductSelect} required>
                  <SelectTrigger data-testid="product-select">
                    <SelectValue placeholder="Select product" />
                  </SelectTrigger>
                  <SelectContent>
                    {data.products.map(product => (
                      <SelectItem key={product.id} value={product.id}>{product.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="modelNumber">Model Number (Auto-filled)</Label>
                <Input
                  id="modelNumber"
                  value={formData.modelNumber}
                  readOnly
                  className="bg-slate-50"
                  data-testid="model-number-display"
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="vendorPrice">Vendor Price *</Label>
                  <Input
                    id="vendorPrice"
                    type="number"
                    value={formData.vendorPrice}
                    onChange={(e) => setFormData({ ...formData, vendorPrice: e.target.value })}
                    required
                    data-testid="vendor-price-input"
                  />
                </div>
                <div>
                  <Label htmlFor="leadTimeDays">Lead Time (Days) *</Label>
                  <Input
                    id="leadTimeDays"
                    type="number"
                    value={formData.leadTimeDays}
                    onChange={(e) => setFormData({ ...formData, leadTimeDays: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="minimumOrderQty">Min Order Qty *</Label>
                  <Input
                    id="minimumOrderQty"
                    type="number"
                    value={formData.minimumOrderQty}
                    onChange={(e) => setFormData({ ...formData, minimumOrderQty: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700" data-testid="mapping-submit-button">
                  {editingMapping ? 'Update' : 'Add'} Mapping
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white border border-slate-100 rounded-xl overflow-hidden">
        <table className="w-full" data-testid="mapping-table">
          <thead className="bg-slate-50">
            <tr>
              <th className="text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">Vendor</th>
              <th className="text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">Product</th>
              <th className="text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">Model Number</th>
              <th className="text-right text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">Price</th>
              <th className="text-right text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">Lead Time</th>
              <th className="text-right text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">Min Qty</th>
              <th className="text-right text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.vendorProductMappings.map((mapping, idx) => {
              const vendor = data.vendors.find(v => v.id === mapping.vendorId);
              const product = data.products.find(p => p.id === mapping.productId);
              return (
                <tr key={mapping.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'} data-testid={`mapping-row-${mapping.id}`}>
                  <td className="py-3 px-4 text-sm text-slate-900 font-medium">{vendor?.name || 'N/A'}</td>
                  <td className="py-3 px-4 text-sm text-slate-600">{product?.name || 'N/A'}</td>
                  <td className="py-3 px-4 text-sm text-slate-600">{mapping.modelNumber}</td>
                  <td className="py-3 px-4 text-sm text-slate-900 font-semibold text-right">₹{mapping.vendorPrice.toLocaleString('en-IN')}</td>
                  <td className="py-3 px-4 text-sm text-slate-600 text-right">{mapping.leadTimeDays} days</td>
                  <td className="py-3 px-4 text-sm text-slate-600 text-right">{mapping.minimumOrderQty}</td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleEdit(mapping)}
                        className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                        data-testid={`edit-mapping-${mapping.id}`}
                      >
                        <Pencil size={16} className="text-slate-600" />
                      </button>
                      <button
                        onClick={() => handleDelete(mapping.id)}
                        className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                        data-testid={`delete-mapping-${mapping.id}`}
                      >
                        <Trash size={16} className="text-red-600" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
