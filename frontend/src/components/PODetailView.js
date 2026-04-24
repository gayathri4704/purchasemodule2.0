import React from 'react';

export const PODetailView = ({ po, vendor, billingLocation, shippingLocation }) => {
  if (!po || !vendor || !billingLocation || !shippingLocation) return null;

  const numberToWords = (num) => {
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    
    const convertToWords = (n) => {
      if (n === 0) return 'Zero';
      if (n < 10) return ones[n];
      if (n < 20) return teens[n - 10];
      if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + ones[n % 10] : '');
      if (n < 1000) return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 !== 0 ? ' ' + convertToWords(n % 100) : '');
      if (n < 100000) return convertToWords(Math.floor(n / 1000)) + ' Thousand' + (n % 1000 !== 0 ? ' ' + convertToWords(n % 1000) : '');
      if (n < 10000000) return convertToWords(Math.floor(n / 100000)) + ' Lakh' + (n % 100000 !== 0 ? ' ' + convertToWords(n % 100000) : '');
      return convertToWords(Math.floor(n / 10000000)) + ' Crore' + (n % 10000000 !== 0 ? ' ' + convertToWords(n % 10000000) : '');
    };
    
    const rupees = Math.floor(num);
    const paise = Math.round((num - rupees) * 100);
    let words = 'Indian Rupees: ' + convertToWords(rupees);
    if (paise > 0) {
      words += ' and ' + convertToWords(paise) + ' paise';
    }
    words += ' Only';
    return words;
  };

  const cgst = po.tax / 2;
  const sgst = po.tax / 2;
  const vendorLocation = po.vendorLocation || vendor.locations[0];

  return (
    <div className="bg-white p-8 text-sm" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }}>
      {/* Header Section */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        {/* Invoice To (Billing Location) */}
        <div className="border border-slate-300 p-4">
          <h3 className="font-bold text-slate-900 mb-2">Invoice To:</h3>
          <p className="font-bold">{billingLocation.name}</p>
          <p>{billingLocation.address}</p>
          <p>{billingLocation.city}, Pin Code - {billingLocation.pincode}</p>
          <p className="mt-2">State Name: {billingLocation.state}, Code: {billingLocation.stateCode}</p>
          {billingLocation.msmeNo && <p>MSME No: {billingLocation.msmeNo}</p>}
          <p>GSTIN/UIN: {billingLocation.gstin}</p>
          {billingLocation.cin && <p>CIN: {billingLocation.cin}</p>}
          <p>Email: {billingLocation.email}</p>
        </div>

        {/* Consignee (Shipping Location) */}
        <div className="border border-slate-300 p-4">
          <h3 className="font-bold text-slate-900 mb-2">Consignee (Ship to):</h3>
          <p className="font-bold">{shippingLocation.name}</p>
          <p>{shippingLocation.address}</p>
          <p>{shippingLocation.city}, Pin Code - {shippingLocation.pincode}</p>
          {shippingLocation.msmeNo && <p>MSME No: {shippingLocation.msmeNo}</p>}
          <p>Email: {shippingLocation.email}</p>
          <p>GSTIN/UIN: {shippingLocation.gstin}</p>
        </div>
      </div>

      {/* Supplier Details */}
      <div className="border border-slate-300 p-4 mb-6">
        <h3 className="font-bold text-slate-900 mb-2">Supplier:</h3>
        <p className="font-bold">{vendor.name}</p>
        {vendorLocation && (
          <>
            <p>{vendorLocation.address}</p>
            <p>{vendorLocation.city}, {vendorLocation.state} - {vendorLocation.pincode}</p>
          </>
        )}
        {vendor.mobile && <p>Phone: {vendor.mobile}</p>}
        <p>GSTIN/UIN: {vendor.gstNumber}</p>
      </div>

      {/* PO Details */}
      <div className="grid grid-cols-2 gap-4 mb-6 border border-slate-300 p-4">
        <div>
          <p><span className="font-semibold">Voucher No:</span> {po.poNumber}</p>
          <p><span className="font-semibold">Dated:</span> {new Date(po.poDate).toLocaleDateString('en-GB')}</p>
          {po.prNumber && <p><span className="font-semibold">PR Reference:</span> {po.prNumber}</p>}
          {po.paymentTerms?.paymentType ? (
            <p><span className="font-semibold">Mode/Terms of Payment:</span> {po.paymentTerms.paymentType}{po.paymentTerms.paymentType === 'Credit Days' && po.paymentTerms.creditDays ? ` — ${po.paymentTerms.creditDays} days` : ''}</p>
          ) : (
            vendor.paymentTerms && <p><span className="font-semibold">Mode/Terms of Payment:</span> {vendor.paymentTerms}</p>
          )}
        </div>
        <div>
          <p><span className="font-semibold">Reference No & Date:</span> {po.poNumber}</p>
          {po.paymentTerms?.otherCharges && <p><span className="font-semibold">Other Charges:</span> ₹{po.paymentTerms.otherCharges}</p>}
          {po.paymentTerms?.notes && <p><span className="font-semibold">Notes:</span> {po.paymentTerms.notes}</p>}
        </div>
      </div>

      {/* Items Table */}
      <table className="w-full border-collapse border border-slate-300 mb-6">
        <thead className="bg-slate-100">
          <tr>
            <th className="border border-slate-300 p-2 text-left text-xs font-bold">Sl No</th>
            <th className="border border-slate-300 p-2 text-left text-xs font-bold">Description of Goods</th>
            <th className="border border-slate-300 p-2 text-left text-xs font-bold">HSN/SAC</th>
            <th className="border border-slate-300 p-2 text-right text-xs font-bold">Quantity</th>
            <th className="border border-slate-300 p-2 text-center text-xs font-bold">Unit</th>
            <th className="border border-slate-300 p-2 text-right text-xs font-bold">Rate</th>
            <th className="border border-slate-300 p-2 text-right text-xs font-bold">Amount</th>
          </tr>
        </thead>
        <tbody>
          {po.items.map((item, idx) => (
            <tr key={idx}>
              <td className="border border-slate-300 p-2 text-center">{idx + 1}</td>
              <td className="border border-slate-300 p-2">
                <div className="font-medium">{item.productName}</div>
                <div className="text-xs text-slate-600">{item.brand}: {item.modelNumber}</div>
              </td>
              <td className="border border-slate-300 p-2 text-center">{item.hsnCode}</td>
              <td className="border border-slate-300 p-2 text-right">{item.quantity.toFixed(4)}</td>
              <td className="border border-slate-300 p-2 text-center">nos</td>
              <td className="border border-slate-300 p-2 text-right">{item.rate.toLocaleString('en-IN', { minimumFractionDigits: 4 })}</td>
              <td className="border border-slate-300 p-2 text-right">{item.amount.toLocaleString('en-IN', { minimumFractionDigits: 4 })}</td>
            </tr>
          ))}
          <tr className="bg-slate-50">
            <td colSpan="3" className="border border-slate-300 p-2 text-right font-bold">Total</td>
            <td className="border border-slate-300 p-2 text-right font-bold">{po.totalQuantity.toFixed(4)}</td>
            <td className="border border-slate-300 p-2"></td>
            <td className="border border-slate-300 p-2"></td>
            <td className="border border-slate-300 p-2"></td>
          </tr>
        </tbody>
      </table>

      {/* Tax Details */}
      <div className="flex justify-end mb-6">
        <table className="border-collapse border border-slate-300 w-1/2">
          <tbody>
            <tr>
              <td className="border border-slate-300 p-2 font-semibold">Input CGST @</td>
              <td className="border border-slate-300 p-2 text-right">{cgst.toLocaleString('en-IN', { minimumFractionDigits: 4 })}</td>
            </tr>
            <tr>
              <td className="border border-slate-300 p-2 font-semibold">Input SGST @</td>
              <td className="border border-slate-300 p-2 text-right">{sgst.toLocaleString('en-IN', { minimumFractionDigits: 4 })}</td>
            </tr>
            <tr className="bg-slate-100">
              <td className="border border-slate-300 p-2 font-bold">Grand Total</td>
              <td className="border border-slate-300 p-2 text-right font-bold">{po.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 4 })}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Amount in Words */}
      <div className="border border-slate-300 p-3 mb-6 bg-slate-50">
        <p className="font-semibold">Amount Chargeable (in words):</p>
        <p className="text-sm">{numberToWords(po.totalAmount)}</p>
      </div>

      {/* Footer */}
      <div className="mt-8 pt-6 border-t border-slate-300">
        <div className="grid grid-cols-2 gap-6">
          <div>
            <p className="text-xs mb-2">Company PAN: {billingLocation.pan}</p>
            <p className="text-xs italic">
              We declare that this purchase order shows the actual price of the goods described 
              and that all particulars are true and correct.
            </p>
          </div>
          <div className="text-right">
            <p className="font-bold mb-12">for {billingLocation.name}</p>
            <p className="font-semibold">Authorised Signatory</p>
          </div>
        </div>
        <p className="text-xs text-center mt-4">E. & O.E</p>
      </div>
    </div>
  );
};
