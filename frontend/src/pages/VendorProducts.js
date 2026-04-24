import React, { useState } from 'react';
import { useERP } from '../context/ERPContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Plus, Pencil, Trash } from '@phosphor-icons/react';
import { toast } from 'sonner';

export const VendorProducts = () => {
  const { data, addProduct, updateProduct, deleteProduct, addVendorProductMapping } = useERP();
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    vendorId: '',
    name: '',
    code: '',
    modelNumber: '',
    brand: '',
    category: '',
    subCategory: '',
    itemType: '',
    unit: 'Piece',
    hsnCode: '',
    gstPercentage: '',
    description: '',
    vendorPrice: '',
    leadTimeDays: '',
    minimumOrderQty: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Create the product
    const productData = {
      name: formData.name,
      code: formData.code,
      modelNumber: formData.modelNumber,
      brand: formData.brand,
      category: formData.category,
      subCategory: formData.subCategory,
      itemType: formData.itemType,
      unit: formData.unit,
      hsnCode: formData.hsnCode,
      gstPercentage: Number(formData.gstPercentage),
      description: formData.description
    };
    
    addProduct(productData);
    
    // Get the newly created product ID (last product in array)
    const newProductId = `PROD${String(data.products.length + 1).padStart(3, '0')}`;
    
    // Create the vendor-product mapping
    const mappingData = {
      vendorId: formData.vendorId,
      productId: newProductId,
      modelNumber: formData.modelNumber,
      vendorPrice: Number(formData.vendorPrice),
      leadTimeDays: Number(formData.leadTimeDays),
      minimumOrderQty: Number(formData.minimumOrderQty)
    };
    
    addVendorProductMapping(mappingData);
    
    toast.success('Vendor product created successfully');
    setIsOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      vendorId: '',
      name: '',
      code: '',
      modelNumber: '',
      brand: '',
      category: '',
      subCategory: '',
      itemType: '',
      unit: 'Piece',
      hsnCode: '',
      gstPercentage: '',
      description: '',
      vendorPrice: '',
      leadTimeDays: '',
      minimumOrderQty: ''
    });
  };

  const handleDelete = (productId) => {
    if (window.confirm('Are you sure you want to delete this vendor product?')) {
      deleteProduct(productId);
      toast.success('Vendor product deleted');
    }
  };

  // Get products with their vendor mappings
  const vendorProducts = data.products.map(product => {
    const mappings = data.vendorProductMappings.filter(m => m.productId === product.id);
    return {
      ...product,
      vendors: mappings.map(m => {
        const vendor = data.vendors.find(v => v.id === m.vendorId);
        return {
          vendorName: vendor?.name || 'N/A',
          vendorId: m.vendorId,
          price: m.vendorPrice,
          leadTime: m.leadTimeDays
        };
      })
    };
  });

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900" style={{ fontFamily: 'Chivo, sans-serif' }}>
            Vendor Products
          </h1>
          <p className="text-sm text-slate-600 mt-2">Create products with vendor information in one place</p>
        </div>
        <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl" data-testid="add-vendor-product-button">
              <Plus size={20} className="mr-2" weight="regular" />
              Add Vendor Product
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add Vendor Product</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6" data-testid="vendor-product-form">
              {/* Vendor Selection */}
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-lg font-semibold text-slate-800 mb-3">Vendor Information</h3>
                <div>
                  <Label htmlFor="vendorId">Select Vendor *</Label>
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
              </div>

              {/* Product Information */}
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-lg font-semibold text-slate-800 mb-3">Product Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Product Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      data-testid="product-name-input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="code">Product Code *</Label>
                    <Input
                      id="code"
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="modelNumber">Model Number *</Label>
                    <Input
                      id="modelNumber"
                      value={formData.modelNumber}
                      onChange={(e) => setFormData({ ...formData, modelNumber: e.target.value })}
                      required
                      data-testid="model-number-input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="brand">Brand *</Label>
                    <Input
                      id="brand"
                      value={formData.brand}
                      onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Input
                      id="category"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="subCategory">Sub Category</Label>
                    <Input
                      id="subCategory"
                      value={formData.subCategory}
                      onChange={(e) => setFormData({ ...formData, subCategory: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="itemType">Item Type</Label>
                    <Input
                      id="itemType"
                      value={formData.itemType}
                      onChange={(e) => setFormData({ ...formData, itemType: e.target.value })}
                      placeholder="e.g., Finished Goods"
                    />
                  </div>
                  <div>
                    <Label htmlFor="unit">Unit</Label>
                    <Input
                      id="unit"
                      value={formData.unit}
                      onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="hsnCode">HSN Code *</Label>
                    <Input
                      id="hsnCode"
                      value={formData.hsnCode}
                      onChange={(e) => setFormData({ ...formData, hsnCode: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="gstPercentage">GST % *</Label>
                    <Input
                      id="gstPercentage"
                      type="number"
                      value={formData.gstPercentage}
                      onChange={(e) => setFormData({ ...formData, gstPercentage: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-span-2">
                    <Label htmlFor="description">Description</Label>
                    <Input
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* Vendor Pricing Information */}
              <div>
                <h3 className="text-lg font-semibold text-slate-800 mb-3">Vendor Pricing & Lead Time</h3>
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
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700" data-testid="submit-vendor-product-button">
                  Create Vendor Product
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Products Table */}
      <div className="bg-white border border-slate-100 rounded-xl overflow-hidden">
        <table className="w-full" data-testid="vendor-products-table">
          <thead className="bg-slate-50">
            <tr>
              <th className="text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">Product Name</th>
              <th className="text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">Model Number</th>
              <th className="text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">Brand</th>
              <th className="text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">HSN Code</th>
              <th className="text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">Vendors</th>
              <th className="text-right text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">GST %</th>
              <th className="text-right text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 py-3 px-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {vendorProducts.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center py-12">
                  <p className="text-sm text-slate-600">No vendor products yet. Create your first vendor product above.</p>
                </td>
              </tr>
            ) : (
              vendorProducts.map((product, idx) => (
                <tr key={product.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'} data-testid={`vendor-product-row-${product.id}`}>
                  <td className="py-3 px-4 text-sm text-slate-900 font-medium">{product.name}</td>
                  <td className="py-3 px-4 text-sm text-slate-600">{product.modelNumber}</td>
                  <td className="py-3 px-4 text-sm text-slate-600">{product.brand}</td>
                  <td className="py-3 px-4 text-sm text-slate-600">{product.hsnCode}</td>
                  <td className="py-3 px-4 text-sm text-slate-600">
                    {product.vendors.length > 0 ? (
                      <div className="space-y-1">
                        {product.vendors.map((v, i) => (
                          <div key={i} className="text-xs">
                            {v.vendorName} - ₹{v.price.toLocaleString('en-IN')} ({v.leadTime}d)
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span className="text-slate-400">No vendors</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-sm text-slate-900 font-semibold text-right">{product.gstPercentage}%</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => handleDelete(product.id)}
                      className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                      data-testid={`delete-vendor-product-${product.id}`}
                    >
                      <Trash size={16} className="text-red-600" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
