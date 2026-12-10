import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Download,
  FileText,
  Package,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  generateSafeId,
  handleFirestoreError,
  OperationType,
  uploadOptimizedMediaAsset,
} from '../../firebase';
import { useApp } from '../../context/AppContext';
import { useAdmin } from './AdminContext';
import { SmartImage } from '../../components/SmartImage';
import {
  downloadOrderPdf,
  downloadPaymentReceiptPdf,
  downloadQuotationPdf,
} from '../../services/pdfService';
import {
  DEFAULT_CATEGORIES,
  GENERATED_IMAGES,
  STARTER_PRODUCTS,
} from '../../data/defaults';
import {
  BOOKING_STATUSES,
  formatNaira,
  formatTimestamp,
  ORDER_STATUSES,
  PRODUCT_CATEGORIES,
  sanitizeStr,
  type BookingRecord,
  type OrderRecord,
  type PaymentRecord,
  type Product,
  type QuotationLineItem,
  type QuotationRecord,
} from '../../types';

function exportToCsv(filename: string, rows: Record<string, unknown>[]) {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(','),
    ...rows.map((r) =>
      headers
        .map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`)
        .join(',')
    ),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// ==========================================
// 1. ADMIN OVERVIEW DASHBOARD
// ==========================================
export const AdminOverviewView: React.FC = () => {
  const { navigate } = useApp();
  const {
    orders,
    bookings,
    payments,
    customers,
    allProducts,
    enquiries,
    allTestimonials,
  } = useAdmin();

  const stats = useMemo(() => {
    const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
    const completedOrders = orders.filter((o) => o.status === 'Completed').length;
    const cancelledOrders = orders.filter((o) => o.status === 'Cancelled').length;
    const pendingBookings = bookings.filter((b) => b.status === 'Pending').length;
    const confirmedBookings = bookings.filter((b) => b.status === 'Confirmed').length;
    const lowStockProducts = allProducts.filter(
      (p) => p.stockStatus === 'low_stock' || p.stockStatus === 'out_of_stock' || p.stockQuantity <= 5
    ).length;
    const recordedPayments = payments
      .filter((p) => p.verifiedByAdmin)
      .reduce((s, p) => s + p.amount, 0);
    const outstandingBalances =
      orders
        .filter((o) => o.status !== 'Cancelled')
        .reduce((s, o) => s + (o.balanceDue || 0), 0) +
      bookings
        .filter((b) => b.status !== 'Cancelled' && b.status !== 'Rejected')
        .reduce((s, b) => s + (b.balanceDue || 0), 0);

    return {
      totalOrders: orders.length,
      pendingOrders,
      completedOrders,
      cancelledOrders,
      totalBookings: bookings.length,
      pendingBookings,
      confirmedBookings,
      totalProducts: allProducts.length,
      lowStockProducts,
      totalCustomers: customers.length,
      newEnquiries: enquiries.filter((e) => e.status === 'New').length,
      pendingReviews: allTestimonials.filter((t) => !t.approved && t.status === 'pending').length,
      recordedPayments,
      outstandingBalances,
    };
  }, [orders, bookings, payments, customers, allProducts, enquiries, allTestimonials]);

  const kpis = [
    { label: 'Total Orders', value: stats.totalOrders, sub: `${stats.pendingOrders} pending · ${stats.completedOrders} completed`, route: '/admin/orders' },
    { label: 'Event Bookings', value: stats.totalBookings, sub: `${stats.pendingBookings} pending · ${stats.confirmedBookings} confirmed`, route: '/admin/bookings' },
    { label: 'Store Products', value: stats.totalProducts, sub: `${stats.lowStockProducts} low/out of stock`, route: '/admin/products' },
    { label: 'Customers & Leads', value: stats.totalCustomers, sub: `${stats.newEnquiries} new enquiries`, route: '/admin/customers' },
    { label: 'Verified Payments', value: formatNaira(stats.recordedPayments), sub: 'Actual recorded NGN receipts', route: '/admin/payments' },
    { label: 'Outstanding Balances', value: formatNaira(stats.outstandingBalances), sub: 'Open orders & bookings', route: '/admin/reports' },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((k) => (
          <button
            key={k.label}
            type="button"
            onClick={() => navigate(k.route)}
            className="bg-white border border-[#C9A35C]/30 rounded-xl p-5 text-left hover:border-[#581D32] transition-colors cursor-pointer"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-[#581D32]/80">
              {k.label}
            </p>
            <p className="font-serif text-3xl font-bold text-[#292323] mt-1 tabular-nums">
              {k.value}
            </p>
            <p className="text-xs text-[#292323]/65 mt-1">{k.sub}</p>
          </button>
        ))}
      </div>

      {/* Quick Action Bar */}
      <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-lg font-bold text-[#581D32]">Quick Actions</h2>
          <p className="text-xs text-[#292323]/70">
            Jump directly to catalogue setup, event calendar, itemized quotes, or payment verification.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigate('/admin/products')}
            className="px-3.5 py-2 rounded-lg bg-[#581D32] text-[#FFF9F0] text-xs font-semibold cursor-pointer"
          >
            Manage Products
          </button>
          <button
            type="button"
            onClick={() => navigate('/admin/quotations')}
            className="px-3.5 py-2 rounded-lg border border-[#C9A35C] text-xs font-semibold cursor-pointer"
          >
            Create Quotation
          </button>
          <button
            type="button"
            onClick={() => navigate('/admin/payments')}
            className="px-3.5 py-2 rounded-lg border border-[#C9A35C] text-xs font-semibold cursor-pointer"
          >
            Record Payment
          </button>
          <button
            type="button"
            onClick={() => navigate('/admin/services')}
            className="px-3.5 py-2 rounded-lg border border-[#C9A35C] text-xs font-semibold cursor-pointer"
          >
            Toggle Educational Services
          </button>
        </div>
      </div>

      {/* Recent Orders & Pending Bookings */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-bold text-[#581D32] flex items-center gap-2">
              <ShoppingCart className="w-4 h-4" />
              Recent Orders
            </h2>
            <button
              type="button"
              onClick={() => navigate('/admin/orders')}
              className="text-xs font-semibold text-[#581D32] hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>
          {orders.length === 0 ? (
            <p className="text-xs text-[#292323]/70 py-4">No orders submitted yet.</p>
          ) : (
            <div className="divide-y divide-[#C9A35C]/20">
              {orders.slice(0, 6).map((o) => (
                <div key={o.id} className="py-2.5 flex items-center justify-between text-xs gap-2">
                  <div>
                    <p className="font-mono font-bold text-[#581D32]">{o.orderRef}</p>
                    <p className="text-[#292323]/75">{o.customerName} · {o.status}</p>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="font-bold">{o.totalAmount > 0 ? formatNaira(o.totalAmount) : 'Quote'}</p>
                    <p className="text-[#581D32]">{o.paymentStatus}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-bold text-[#581D32] flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Recent Event Bookings
            </h2>
            <button
              type="button"
              onClick={() => navigate('/admin/bookings')}
              className="text-xs font-semibold text-[#581D32] hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>
          {bookings.length === 0 ? (
            <p className="text-xs text-[#292323]/70 py-4">No event bookings submitted yet.</p>
          ) : (
            <div className="divide-y divide-[#C9A35C]/20">
              {bookings.slice(0, 6).map((b) => (
                <div key={b.id} className="py-2.5 flex items-center justify-between text-xs gap-2">
                  <div>
                    <p className="font-mono font-bold text-[#581D32]">{b.bookingRef}</p>
                    <p className="text-[#292323]/75">{b.customerName} · {b.eventCategory}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono font-semibold">{b.eventDate}</p>
                    <p className="text-[#581D32]">{b.status}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {stats.pendingReviews > 0 && (
        <div className="bg-[#F4EBDD] border border-[#C9A35C] rounded-xl p-4 flex items-center justify-between">
          <p className="text-xs font-semibold text-[#581D32]">
            {stats.pendingReviews} customer review(s) waiting for approval before public display.
          </p>
          <button
            type="button"
            onClick={() => navigate('/admin/testimonials')}
            className="px-3.5 py-1.5 rounded-lg bg-[#581D32] text-[#FFF9F0] text-xs font-semibold cursor-pointer"
          >
            Review Now
          </button>
        </div>
      )}
    </div>
  );
};

// ==========================================
// 2. PRODUCT MANAGEMENT
// ==========================================
export const AdminProductsView: React.FC = () => {
  const { showToast, logAdminAction } = useApp();
  const { allProducts, allCategories, refreshAdminData } = useAdmin();

  const [editing, setEditing] = useState<Partial<Product> | null>(null);
  const [variationsStr, setVariationsStr] = useState('');
  const [sizesStr, setSizesStr] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const openNew = () => {
    setEditing({
      name: '',
      description: '',
      category: allCategories[0]?.name || 'Cakes',
      mainImage: GENERATED_IMAGES.cake,
      additionalImages: [],
      price: 0,
      discountPrice: 0,
      stockQuantity: 20,
      stockStatus: 'made_to_order',
      preparationTime: '48 hours notice',
      minOrderQty: 1,
      allowCustomisation: true,
      featured: false,
      active: true,
    });
    setVariationsStr('');
    setSizesStr('');
  };

  const openEdit = (p: Product) => {
    setEditing({ ...p });
    setVariationsStr((p.variations || []).join(', '));
    setSizesStr((p.sizes || []).join(', '));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploading(true);
    try {
      const { assetRef } = await uploadOptimizedMediaAsset(file);
      setEditing({ ...editing, mainImage: assetRef });
      showToast('Image compressed & uploaded safely to Firestore.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Image upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name || !editing.description) return;
    setSaving(true);
    const id = editing.id || generateSafeId('prod');
    const variations = variationsStr.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 20);
    const sizes = sizesStr.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 20);

    try {
      const baseData: Record<string, unknown> = {
        name: sanitizeStr(editing.name, 140),
        description: sanitizeStr(editing.description, 2000),
        category: sanitizeStr(editing.category || 'Other', 80),
        mainImage: sanitizeStr(editing.mainImage || GENERATED_IMAGES.cake, 500),
        additionalImages: (editing.additionalImages || []).slice(0, 10),
        price: Math.max(0, Number(editing.price) || 0),
        discountPrice: Math.max(0, Number(editing.discountPrice) || 0),
        variations,
        sizes,
        stockQuantity: Math.max(0, Number(editing.stockQuantity) || 0),
        stockStatus: editing.stockStatus || 'in_stock',
        preparationTime: sanitizeStr(editing.preparationTime || '', 80),
        minOrderQty: Math.max(1, Number(editing.minOrderQty) || 1),
        allowCustomisation: Boolean(editing.allowCustomisation),
        featured: Boolean(editing.featured),
        active: editing.active !== false,
        updatedAt: serverTimestamp(),
      };
      if (editing.maxOrderQty && Number(editing.maxOrderQty) > 0) {
        baseData.maxOrderQty = Number(editing.maxOrderQty);
      }

      if (editing.id) {
        await updateDoc(doc(db, 'products', id), baseData);
        await logAdminAction('update_product', 'products', id, `Updated product ${editing.name}`);
      } else {
        await setDoc(doc(db, 'products', id), { ...baseData, createdAt: serverTimestamp() });
        await logAdminAction('create_product', 'products', id, `Created product ${editing.name}`);
      }
      showToast('Product saved.', 'success');
      setEditing(null);
      await refreshAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `products/${id}`);
    } finally {
      setSaving(false);
    }
  };

  const handlePublishStarter = async () => {
    setSaving(true);
    try {
      const batch = writeBatch(db);
      for (const c of DEFAULT_CATEGORIES) {
        batch.set(doc(db, 'categories', c.id), {
          name: c.name,
          slug: c.slug,
          description: c.description || '',
          sortOrder: c.sortOrder,
          active: c.active,
          updatedAt: serverTimestamp(),
        });
      }
      for (const p of STARTER_PRODUCTS) {
        batch.set(doc(db, 'products', p.id), {
          name: p.name,
          description: p.description,
          category: p.category,
          mainImage: p.mainImage,
          additionalImages: p.additionalImages || [],
          price: p.price,
          discountPrice: p.discountPrice || 0,
          variations: p.variations || [],
          sizes: p.sizes || [],
          stockQuantity: p.stockQuantity,
          stockStatus: p.stockStatus,
          preparationTime: p.preparationTime || '',
          minOrderQty: p.minOrderQty,
          allowCustomisation: p.allowCustomisation,
          featured: p.featured,
          active: p.active,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      await logAdminAction('seed_catalogue', 'products', 'starter_batch', 'Published starter catalogue & categories');
      showToast('Starter catalogue & categories published to Firestore.', 'success');
      await refreshAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'products');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: Product) => {
    try {
      await deleteDoc(doc(db, 'products', p.id));
      await logAdminAction('delete_product', 'products', p.id, `Deleted product ${p.name}`);
      showToast('Product removed.', 'info');
      await refreshAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `products/${p.id}`);
    }
  };

  const categoryChoices = useMemo(() => {
    const names = allCategories.map((c) => c.name);
    for (const c of PRODUCT_CATEGORIES) if (!names.includes(c)) names.push(c);
    return names;
  }, [allCategories]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#581D32]">Product Management</h1>
          <p className="text-xs text-[#292323]/75">
            Set Naira (₦) pricing, upload photos, configure variations/sizes, and manage stock availability.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {allProducts.length === 0 && (
            <button
              type="button"
              onClick={handlePublishStarter}
              disabled={saving}
              className="px-4 py-2 rounded-lg border border-[#581D32] text-[#581D32] text-xs font-semibold hover:bg-[#F4EBDD] cursor-pointer"
            >
              Publish Starter Catalogue to Firestore
            </button>
          )}
          <button
            type="button"
            onClick={openNew}
            className="px-4 py-2 rounded-lg bg-[#581D32] text-[#FFF9F0] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </button>
        </div>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="bg-white border border-[#C9A35C]/50 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-bold text-[#581D32]">
              {editing.id ? 'Edit Product' : 'New Product'}
            </h2>
            <button type="button" onClick={() => setEditing(null)} className="p-1">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">Product Name *</label>
              <input
                type="text"
                required
                value={editing.name || ''}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Category *</label>
              <select
                value={editing.category || ''}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
              >
                {categoryChoices.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Price (NGN ₦, 0 = Owner Quote)</label>
              <input
                type="number"
                min={0}
                value={editing.price ?? 0}
                onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Discount Price (NGN ₦, 0 = None)</label>
              <input
                type="number"
                min={0}
                value={editing.discountPrice ?? 0}
                onChange={(e) => setEditing({ ...editing, discountPrice: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Stock Status</label>
              <select
                value={editing.stockStatus || 'in_stock'}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    stockStatus: e.target.value as Product['stockStatus'],
                  })
                }
                className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
              >
                <option value="in_stock">In Stock</option>
                <option value="made_to_order">Made to Order</option>
                <option value="low_stock">Low Stock</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Stock Quantity</label>
              <input
                type="number"
                min={0}
                value={editing.stockQuantity ?? 0}
                onChange={(e) => setEditing({ ...editing, stockQuantity: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Min Order Qty</label>
              <input
                type="number"
                min={1}
                value={editing.minOrderQty ?? 1}
                onChange={(e) => setEditing({ ...editing, minOrderQty: Math.max(1, Number(e.target.value)) })}
                className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Preparation Time</label>
              <input
                type="text"
                value={editing.preparationTime || ''}
                onChange={(e) => setEditing({ ...editing, preparationTime: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Sizes (comma-separated)</label>
              <input
                type="text"
                value={sizesStr}
                onChange={(e) => setSizesStr(e.target.value)}
                placeholder="6-inch, 8-inch, Pack of 12"
                className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Variations / Flavours (comma-separated)</label>
              <input
                type="text"
                value={variationsStr}
                onChange={(e) => setVariationsStr(e.target.value)}
                placeholder="Vanilla, Red Velvet, Chocolate"
                className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-12 gap-4 items-end">
            <div className="sm:col-span-8">
              <label className="block text-xs font-semibold mb-1">Main Image URL or Uploaded Asset Ref *</label>
              <input
                type="text"
                required
                value={editing.mainImage || ''}
                onChange={(e) => setEditing({ ...editing, mainImage: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="inline-flex items-center justify-center gap-2 w-full px-3 py-2 rounded-lg border border-[#C9A35C] text-xs font-semibold cursor-pointer hover:bg-[#F4EBDD]">
                <Upload className="w-4 h-4 text-[#581D32]" />
                {uploading ? 'Optimizing...' : 'Upload Image File'}
                <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleImageUpload} />
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Description *</label>
            <textarea
              required
              rows={3}
              value={editing.description || ''}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
            />
          </div>

          <div className="flex flex-wrap gap-6 text-xs font-semibold">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={editing.active !== false}
                onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                className="accent-[#581D32]"
              />
              Visible in Public Store
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.featured)}
                onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                className="accent-[#581D32]"
              />
              Featured Product
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.allowCustomisation)}
                onChange={(e) => setEditing({ ...editing, allowCustomisation: e.target.checked })}
                className="accent-[#581D32]"
              />
              Allow Custom Notes
            </label>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-lg bg-[#581D32] text-[#FFF9F0] text-xs font-semibold cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Product'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-5 py-2.5 rounded-lg border border-[#C9A35C] text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {allProducts.map((p) => (
          <div key={p.id} className="bg-white border border-[#C9A35C]/30 rounded-xl overflow-hidden flex flex-col justify-between">
            <div>
              <SmartImage src={p.mainImage} alt={p.name} className="w-full h-40 object-cover" />
              <div className="p-4 space-y-1">
                <p className="text-[11px] font-semibold text-[#581D32]">
                  {p.category} · {p.active ? 'Active' : 'Hidden'} · Stock: {p.stockQuantity}
                </p>
                <h3 className="font-serif text-lg font-bold">{p.name}</h3>
                <p className="text-sm font-bold text-[#581D32] tabular-nums">
                  {p.price > 0 ? formatNaira(p.price) : 'Owner Quote (₦0)'}
                </p>
              </div>
            </div>
            <div className="px-4 pb-4 flex gap-2">
              <button
                type="button"
                onClick={() => openEdit(p)}
                className="flex-1 py-2 rounded-lg border border-[#C9A35C] text-xs font-semibold hover:bg-[#F4EBDD] cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(p)}
                className="px-3 py-2 rounded-lg border border-[#581D32]/30 text-[#581D32] hover:bg-[#581D32] hover:text-white cursor-pointer"
                aria-label={`Delete ${p.name}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ==========================================
// 3. CATEGORY MANAGEMENT
// ==========================================
export const AdminCategoriesView: React.FC = () => {
  const { showToast, logAdminAction } = useApp();
  const { allCategories, refreshAdminData } = useAdmin();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [sortOrder, setSortOrder] = useState(1);
  const [saving, setSaving] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'category';
    const id = `cat_${slug.replace(/-/g, '_')}`;
    try {
      await setDoc(doc(db, 'categories', id), {
        name: sanitizeStr(name, 80),
        slug,
        description: sanitizeStr(description, 500),
        sortOrder: Math.max(0, Number(sortOrder) || 0),
        active: true,
        updatedAt: serverTimestamp(),
      });
      await logAdminAction('save_category', 'categories', id, `Saved category ${name}`);
      showToast('Category saved.', 'success');
      setName('');
      setDescription('');
      await refreshAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `categories/${id}`);
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (id: string, active: boolean) => {
    try {
      await updateDoc(doc(db, 'categories', id), { active: !active, updatedAt: serverTimestamp() });
      await refreshAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `categories/${id}`);
    }
  };

  const remove = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'categories', id));
      await refreshAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `categories/${id}`);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="font-serif text-2xl font-bold text-[#581D32]">Category Management</h1>
      <form onSubmit={handleAdd} className="bg-white border border-[#C9A35C]/30 rounded-xl p-5 grid sm:grid-cols-12 gap-3 items-end">
        <div className="sm:col-span-4">
          <label className="block text-xs font-semibold mb-1">Category Name *</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
          />
        </div>
        <div className="sm:col-span-5">
          <label className="block text-xs font-semibold mb-1">Description</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
          />
        </div>
        <div className="sm:col-span-1">
          <label className="block text-xs font-semibold mb-1">Order</label>
          <input
            type="number"
            min={0}
            value={sortOrder}
            onChange={(e) => setSortOrder(Number(e.target.value))}
            className="w-full px-2 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="w-full py-2 rounded-lg bg-[#581D32] text-[#FFF9F0] text-xs font-semibold cursor-pointer"
          >
            Save
          </button>
        </div>
      </form>

      <div className="bg-white border border-[#C9A35C]/30 rounded-xl divide-y divide-[#C9A35C]/20">
        {allCategories.map((c) => (
          <div key={c.id} className="p-4 flex items-center justify-between gap-4 text-sm">
            <div>
              <p className="font-semibold text-[#581D32]">{c.name}</p>
              <p className="text-xs text-[#292323]/70">{c.description || c.slug}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleActive(c.id, c.active)}
                className="px-3 py-1 rounded border border-[#C9A35C] text-xs font-semibold cursor-pointer"
              >
                {c.active ? 'Active' : 'Inactive'}
              </button>
              <button
                type="button"
                onClick={() => remove(c.id)}
                className="p-1.5 text-[#581D32] hover:bg-[#F4EBDD] rounded cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ==========================================
// 4. ORDER MANAGEMENT
// ==========================================
export const AdminOrdersView: React.FC = () => {
  const { settings, showToast, logAdminAction } = useApp();
  const { orders, orderItems, refreshAdminData } = useAdmin();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState<OrderRecord | null>(null);
  const [editTotal, setEditTotal] = useState(0);
  const [editStatus, setEditStatus] = useState<OrderRecord['status']>('Pending');
  const [editNotes, setEditNotes] = useState('');

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          o.orderRef.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.phone.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, statusFilter, search]);

  const openOrder = (o: OrderRecord) => {
    const items = orderItems.filter((i) => i.orderId === o.id || i.orderRef === o.orderRef);
    setSelected({ ...o, items });
    setEditTotal(o.totalAmount);
    setEditStatus(o.status);
    setEditNotes(o.adminNotes || '');
  };

  const saveOrderUpdate = async () => {
    if (!selected) return;
    const total = Math.max(0, Number(editTotal) || 0);
    const paid = selected.amountPaid || 0;
    const balanceDue = Math.max(0, total - paid);
    try {
      await updateDoc(doc(db, 'orders', selected.id), {
        status: editStatus,
        totalAmount: total,
        balanceDue,
        adminNotes: sanitizeStr(editNotes, 1000),
        updatedAt: serverTimestamp(),
      });
      await logAdminAction('update_order', 'orders', selected.id, `Updated ${selected.orderRef} to ${editStatus}`);
      showToast(`Order ${selected.orderRef} updated.`, 'success');
      setSelected(null);
      await refreshAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${selected.id}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-2xl font-bold text-[#581D32]">Order Management</h1>
        <button
          type="button"
          onClick={() =>
            exportToCsv(
              'miss-daily-kay-orders.csv',
              filtered.map((o) => ({
                orderRef: o.orderRef,
                customerName: o.customerName,
                phone: o.phone,
                status: o.status,
                paymentStatus: o.paymentStatus,
                totalAmount: o.totalAmount,
                amountPaid: o.amountPaid,
                balanceDue: o.balanceDue,
                preferredDate: o.preferredDate,
              }))
            )
          }
          className="px-4 py-2 rounded-lg border border-[#C9A35C] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#581D32]/60 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference, customer, phone..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-white"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-white"
        >
          <option value="All">All Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {selected && (
        <div className="bg-white border border-[#581D32]/40 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-bold text-[#581D32]">
              Order {selected.orderRef} — {selected.customerName}
            </h2>
            <button type="button" onClick={() => setSelected(null)} className="p-1">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="text-xs text-[#292323]/80 space-y-1">
            <p>Phone: {selected.phone} · WhatsApp: {selected.whatsapp} · Fulfilment: {selected.fulfilmentType} ({selected.preferredDate} {selected.preferredTime})</p>
            {selected.deliveryAddress && <p>Address: {selected.deliveryAddress}</p>}
            {selected.instructions && <p>Customer Instructions: {selected.instructions}</p>}
          </div>
          <div className="bg-[#FFF9F0] rounded-lg p-3 space-y-1 text-xs">
            {(selected.items || []).map((it) => (
              <div key={it.id} className="flex justify-between">
                <span>{it.quantity}× {it.productName} {it.size ? `(${it.size})` : ''} {it.variation ? `· ${it.variation}` : ''}</span>
                <span className="font-semibold tabular-nums">{it.lineTotal > 0 ? formatNaira(it.lineTotal) : 'Owner Quote'}</span>
              </div>
            ))}
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Order Status</label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as OrderRecord['status'])}
                className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
              >
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Confirmed Total (NGN ₦)</label>
              <input
                type="number"
                min={0}
                value={editTotal}
                onChange={(e) => setEditTotal(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Admin Notes</label>
              <input
                type="text"
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={saveOrderUpdate}
              className="px-4 py-2 rounded-lg bg-[#581D32] text-[#FFF9F0] text-xs font-semibold cursor-pointer"
            >
              Save Changes
            </button>
            <button
              type="button"
              onClick={() => downloadOrderPdf(selected, settings)}
              className="px-4 py-2 rounded-lg border border-[#C9A35C] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download PDF Invoice
            </button>
          </div>
        </div>
      )}

      <div className="bg-white border border-[#C9A35C]/30 rounded-xl overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F4EBDD] text-[#581D32] uppercase">
            <tr>
              <th className="p-3">Reference</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Fulfilment</th>
              <th className="p-3">Total (₦)</th>
              <th className="p-3">Payment</th>
              <th className="p-3">Status</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#C9A35C]/20">
            {filtered.map((o) => (
              <tr key={o.id}>
                <td className="p-3 font-mono font-bold text-[#581D32]">{o.orderRef}</td>
                <td className="p-3">
                  <p className="font-semibold">{o.customerName}</p>
                  <p className="text-[#292323]/65">{o.phone}</p>
                </td>
                <td className="p-3 capitalize">{o.fulfilmentType} · {o.preferredDate}</td>
                <td className="p-3 tabular-nums font-semibold">
                  {o.totalAmount > 0 ? formatNaira(o.totalAmount) : 'Quote'}
                </td>
                <td className="p-3">{o.paymentStatus}</td>
                <td className="p-3 font-semibold">{o.status}</td>
                <td className="p-3">
                  <button
                    type="button"
                    onClick={() => openOrder(o)}
                    className="px-3 py-1 rounded bg-[#581D32] text-[#FFF9F0] font-semibold cursor-pointer"
                  >
                    Manage
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ==========================================
// 5. EVENT BOOKING & CALENDAR MANAGEMENT
// ==========================================
export const AdminBookingsView: React.FC = () => {
  const { bookedDates, showToast, logAdminAction } = useApp();
  const { bookings, refreshAdminData } = useAdmin();

  const [selected, setSelected] = useState<BookingRecord | null>(null);
  const [status, setStatus] = useState<BookingRecord['status']>('Pending');
  const [quotedTotal, setQuotedTotal] = useState(0);
  const [adminNotes, setAdminNotes] = useState('');

  const openBooking = (b: BookingRecord) => {
    setSelected(b);
    setStatus(b.status);
    setQuotedTotal(b.quotedTotal || 0);
    setAdminNotes(b.adminNotes || '');
  };

  const saveBooking = async () => {
    if (!selected) return;
    const total = Math.max(0, Number(quotedTotal) || 0);
    const balanceDue = Math.max(0, total - (selected.depositPaid || 0));

    try {
      await updateDoc(doc(db, 'bookings', selected.id), {
        status,
        quotedTotal: total,
        balanceDue,
        adminNotes: sanitizeStr(adminNotes, 1000),
        updatedAt: serverTimestamp(),
      });

      // Sync bookedDates anti-double-booking collection
      if (status === 'Confirmed') {
        await setDoc(doc(db, 'bookedDates', selected.eventDate), {
          eventDate: selected.eventDate,
          bookingId: selected.id,
          eventCategory: selected.eventCategory,
          updatedAt: serverTimestamp(),
        });
      } else if (status === 'Cancelled' || status === 'Rejected') {
        const existingLock = bookedDates.find((d) => d.eventDate === selected.eventDate && d.bookingId === selected.id);
        if (existingLock) {
          await deleteDoc(doc(db, 'bookedDates', selected.eventDate));
        }
      }

      await logAdminAction('update_booking', 'bookings', selected.id, `Updated ${selected.bookingRef} to ${status}`);
      showToast(`Booking ${selected.bookingRef} updated.`, 'success');
      setSelected(null);
      await refreshAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `bookings/${selected.id}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#581D32]">Event Booking & Calendar</h1>
          <p className="text-xs text-[#292323]/75">
            Setting status to Confirmed automatically locks the date on the public calendar to prevent double-booking.
          </p>
        </div>
        <span className="text-xs font-semibold text-[#581D32] bg-[#F4EBDD] px-3 py-1.5 rounded-lg">
          {bookedDates.length} Locked Date(s)
        </span>
      </div>

      {selected && (
        <div className="bg-white border border-[#581D32]/40 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-bold text-[#581D32]">
              {selected.bookingRef} — {selected.eventCategory} ({selected.eventDate})
            </h2>
            <button type="button" onClick={() => setSelected(null)}><X className="w-5 h-5" /></button>
          </div>
          <p className="text-xs text-[#292323]/80">
            Client: {selected.customerName} ({selected.phone}) · Location: {selected.eventLocation} · Guests: {selected.guestCount}
          </p>
          <p className="text-xs bg-[#FFF9F0] p-3 rounded-lg">{selected.description}</p>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Booking Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as BookingRecord['status'])}
                className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
              >
                {BOOKING_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Agreed Quote Total (NGN ₦)</label>
              <input
                type="number"
                min={0}
                value={quotedTotal}
                onChange={(e) => setQuotedTotal(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Admin Notes</label>
              <input
                type="text"
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
              />
            </div>
          </div>
          <button
            type="button"
            onClick={saveBooking}
            className="px-5 py-2 rounded-lg bg-[#581D32] text-[#FFF9F0] text-xs font-semibold cursor-pointer"
          >
            Save Booking & Sync Calendar Lock
          </button>
        </div>
      )}

      <div className="bg-white border border-[#C9A35C]/30 rounded-xl overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F4EBDD] text-[#581D32] uppercase">
            <tr>
              <th className="p-3">Ref</th>
              <th className="p-3">Event & Date</th>
              <th className="p-3">Client</th>
              <th className="p-3">Quoted / Deposit (₦)</th>
              <th className="p-3">Status</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#C9A35C]/20">
            {bookings.map((b) => (
              <tr key={b.id}>
                <td className="p-3 font-mono font-bold text-[#581D32]">{b.bookingRef}</td>
                <td className="p-3">
                  <p className="font-semibold">{b.eventCategory}</p>
                  <p className="font-mono">{b.eventDate} · {b.eventLocation}</p>
                </td>
                <td className="p-3">{b.customerName} ({b.phone})</td>
                <td className="p-3 tabular-nums">
                  Quote: {formatNaira(b.quotedTotal || 0)} · Paid: {formatNaira(b.depositPaid || 0)}
                </td>
                <td className="p-3 font-semibold">{b.status}</td>
                <td className="p-3">
                  <button
                    type="button"
                    onClick={() => openBooking(b)}
                    className="px-3 py-1 rounded bg-[#581D32] text-[#FFF9F0] font-semibold cursor-pointer"
                  >
                    Manage
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ==========================================
// 6. QUOTATION & COST ESTIMATION MODULE
// ==========================================
export const AdminQuotationsView: React.FC = () => {
  const { settings, showToast, logAdminAction } = useApp();
  const { quotations, refreshAdminData } = useAdmin();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [items, setItems] = useState<QuotationLineItem[]>([
    { description: 'Event Decoration / Cake / Small Chops Item', quantity: 1, unitPrice: 0, lineTotal: 0 },
  ]);
  const [labourCharge, setLabourCharge] = useState(0);
  const [transportCharge, setTransportCharge] = useState(0);
  const [additionalCosts, setAdditionalCosts] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [validityDate, setValidityDate] = useState('');
  const [terms, setTerms] = useState('50% booking deposit required to lock event date.');
  const [saving, setSaving] = useState(false);

  const itemsTotal = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
  const grandTotal = Math.max(0, itemsTotal + labourCharge + transportCharge + additionalCosts - discount);

  const updateItem = (idx: number, field: keyof QuotationLineItem, value: string | number) => {
    setItems((prev) =>
      prev.map((it, i) => {
        if (i !== idx) return it;
        const next = { ...it, [field]: value };
        next.lineTotal = (Number(next.quantity) || 0) * (Number(next.unitPrice) || 0);
        return next;
      })
    );
  };

  const saveQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const id = generateSafeId('qte');
    const quoteRef = `QTE-${Date.now().toString(36).toUpperCase()}`;
    try {
      await setDoc(doc(db, 'quotations', id), {
        quoteRef,
        customerName: sanitizeStr(customerName, 120),
        phone: sanitizeStr(phone, 30),
        email: sanitizeStr(email, 160),
        eventTitle: sanitizeStr(eventTitle, 160),
        eventDate: sanitizeStr(eventDate, 20),
        items: items.map((i) => ({
          description: sanitizeStr(i.description, 160),
          quantity: Math.max(1, Number(i.quantity) || 1),
          unitPrice: Math.max(0, Number(i.unitPrice) || 0),
          lineTotal: Math.max(0, Number(i.quantity) * Number(i.unitPrice) || 0),
        })),
        labourCharge: Math.max(0, labourCharge),
        transportCharge: Math.max(0, transportCharge),
        additionalCosts: Math.max(0, additionalCosts),
        discount: Math.max(0, discount),
        grandTotal,
        validityDate: sanitizeStr(validityDate || '14 Days', 20),
        terms: sanitizeStr(terms, 2000),
        status: 'Sent',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await logAdminAction('create_quotation', 'quotations', id, `Created quotation ${quoteRef}`);
      showToast(`Quotation ${quoteRef} saved!`, 'success');
      setCustomerName('');
      setPhone('');
      setEventTitle('');
      await refreshAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `quotations/${id}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="font-serif text-2xl font-bold text-[#581D32]">Quotations & Cost Estimation</h1>

      <form onSubmit={saveQuote} className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 space-y-5">
        <h2 className="font-serif text-xl font-bold text-[#581D32]">Create Official Quotation</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <input type="text" required placeholder="Customer Name *" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          <input type="tel" required placeholder="Phone / WhatsApp *" value={phone} onChange={(e) => setPhone(e.target.value)} className="px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          <input type="email" placeholder="Email (Optional)" value={email} onChange={(e) => setEmail(e.target.value)} className="px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          <input type="text" required placeholder="Event / Package Title *" value={eventTitle} onChange={(e) => setEventTitle(e.target.value)} className="px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          <input type="text" required placeholder="Validity Date (e.g. 2026-12-31) *" value={validityDate} onChange={(e) => setValidityDate(e.target.value)} className="px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#581D32]">Line Items</span>
            <button
              type="button"
              onClick={() => setItems([...items, { description: '', quantity: 1, unitPrice: 0, lineTotal: 0 }])}
              className="text-xs font-semibold text-[#581D32] hover:underline cursor-pointer"
            >
              + Add Line Item
            </button>
          </div>
          {items.map((it, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 items-center">
              <input type="text" required placeholder="Description" value={it.description} onChange={(e) => updateItem(idx, 'description', e.target.value)} className="col-span-6 px-3 py-2 text-xs border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
              <input type="number" min={1} value={it.quantity} onChange={(e) => updateItem(idx, 'quantity', Number(e.target.value))} className="col-span-2 px-2 py-2 text-xs border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
              <input type="number" min={0} value={it.unitPrice} onChange={(e) => updateItem(idx, 'unitPrice', Number(e.target.value))} className="col-span-3 px-2 py-2 text-xs border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
              <button type="button" onClick={() => setItems(items.filter((_, i) => i !== idx))} className="col-span-1 text-[#581D32]"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Labour (₦)</label>
            <input type="number" min={0} value={labourCharge} onChange={(e) => setLabourCharge(Number(e.target.value))} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Transport (₦)</label>
            <input type="number" min={0} value={transportCharge} onChange={(e) => setTransportCharge(Number(e.target.value))} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Additional Costs (₦)</label>
            <input type="number" min={0} value={additionalCosts} onChange={(e) => setAdditionalCosts(Number(e.target.value))} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Discount (₦)</label>
            <input type="number" min={0} value={discount} onChange={(e) => setDiscount(Number(e.target.value))} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          </div>
        </div>

        <textarea rows={2} value={terms} onChange={(e) => setTerms(e.target.value)} className="w-full px-3 py-2 text-xs border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#C9A35C]/25">
          <p className="font-serif text-2xl font-bold text-[#581D32] tabular-nums">
            Grand Total: {formatNaira(grandTotal)}
          </p>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-lg bg-[#581D32] text-[#FFF9F0] text-xs font-semibold cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Quotation'}
          </button>
        </div>
      </form>

      <div className="bg-white border border-[#C9A35C]/30 rounded-xl divide-y divide-[#C9A35C]/20">
        {quotations.map((q) => (
          <div key={q.id} className="p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div>
              <p className="font-mono font-bold text-[#581D32]">{q.quoteRef} · {q.eventTitle}</p>
              <p className="text-[#292323]/75">{q.customerName} ({q.phone}) · Valid until {q.validityDate}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-bold text-sm tabular-nums text-[#581D32]">{formatNaira(q.grandTotal)}</span>
              <button
                type="button"
                onClick={() => downloadQuotationPdf(q, settings)}
                className="px-3 py-1.5 rounded-lg bg-[#581D32] text-[#FFF9F0] font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                PDF
              </button>
              <a
                href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(
                  `Quotation ${q.quoteRef} for ${q.customerName} (${q.eventTitle}): Total ${formatNaira(q.grandTotal)}. Valid until ${q.validityDate}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-[#1B6B3A] text-white font-semibold"
              >
                WhatsApp
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ==========================================
// 7. PAYMENT TRACKING & RECEIPTS
// ==========================================
export const AdminPaymentsView: React.FC = () => {
  const { settings, showToast, logAdminAction } = useApp();
  const { payments, orders, bookings, refreshAdminData } = useAdmin();

  const [targetType, setTargetType] = useState<'order' | 'booking'>('order');
  const [targetId, setTargetId] = useState('');
  const [amount, setAmount] = useState(0);
  const [method, setMethod] = useState<PaymentRecord['method']>('Bank Transfer');
  const [paymentKind, setPaymentKind] = useState<PaymentRecord['paymentKind']>('Full Payment');
  const [referenceNote, setReferenceNote] = useState('');
  const [verifiedByAdmin, setVerifiedByAdmin] = useState(true);
  const [saving, setSaving] = useState(false);

  const targets = targetType === 'order' ? orders : bookings;

  const recordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const uid = auth.currentUser?.uid;
    if (!uid || !targetId || amount <= 0) return;

    const chosenOrder = targetType === 'order' ? orders.find((o) => o.id === targetId) : undefined;
    const chosenBooking = targetType === 'booking' ? bookings.find((b) => b.id === targetId) : undefined;
    const targetRef = chosenOrder ? chosenOrder.orderRef : chosenBooking ? chosenBooking.bookingRef : targetId;
    const customerName = chosenOrder ? chosenOrder.customerName : chosenBooking ? chosenBooking.customerName : 'Client';

    setSaving(true);
    const id = generateSafeId('pay');
    const receiptRef = `RCT-${Date.now().toString(36).toUpperCase()}`;

    try {
      await setDoc(doc(db, 'payments', id), {
        receiptRef,
        targetType,
        targetId,
        targetRef,
        customerName: sanitizeStr(customerName, 120),
        amount: Number(amount),
        method,
        paymentKind,
        verifiedByAdmin,
        referenceNote: sanitizeStr(referenceNote, 300),
        recordedByUid: uid,
        createdAt: serverTimestamp(),
      });

      if (verifiedByAdmin && chosenOrder) {
        const nextPaid = (chosenOrder.amountPaid || 0) + Number(amount);
        const nextBalance = Math.max(0, (chosenOrder.totalAmount || 0) - nextPaid);
        await updateDoc(doc(db, 'orders', chosenOrder.id), {
          amountPaid: nextPaid,
          balanceDue: nextBalance,
          paymentStatus: nextBalance === 0 && chosenOrder.totalAmount > 0 ? 'Paid' : 'Part Paid',
          updatedAt: serverTimestamp(),
        });
      } else if (verifiedByAdmin && chosenBooking) {
        const nextDeposit = (chosenBooking.depositPaid || 0) + Number(amount);
        const nextBalance = Math.max(0, (chosenBooking.quotedTotal || 0) - nextDeposit);
        await updateDoc(doc(db, 'bookings', chosenBooking.id), {
          depositPaid: nextDeposit,
          balanceDue: nextBalance,
          updatedAt: serverTimestamp(),
        });
      }

      await logAdminAction('record_payment', 'payments', id, `Recorded ${formatNaira(amount)} (${receiptRef}) for ${targetRef}`);
      showToast(`Receipt ${receiptRef} recorded.`, 'success');
      setAmount(0);
      setReferenceNote('');
      await refreshAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `payments/${id}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl font-bold text-[#581D32]">Payment Tracking & Receipts</h1>
        <p className="text-xs text-[#292323]/75">
          All bank transfer alerts or cash payments require manual administrator verification before being counted as confirmed revenue.
        </p>
      </div>

      <form onSubmit={recordPayment} className="bg-white border border-[#C9A35C]/30 rounded-xl p-6 space-y-4">
        <h2 className="font-serif text-xl font-bold text-[#581D32]">Record Verified / Pending Payment</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Target Type</label>
            <select value={targetType} onChange={(e) => { setTargetType(e.target.value as 'order' | 'booking'); setTargetId(''); }} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]">
              <option value="order">Shop Order</option>
              <option value="booking">Event Booking</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Select Reference *</label>
            <select required value={targetId} onChange={(e) => setTargetId(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]">
              <option value="">Select {targetType}...</option>
              {targets.map((t) => (
                <option key={t.id} value={t.id}>
                  {'orderRef' in t ? `${t.orderRef} — ${t.customerName}` : `${t.bookingRef} — ${t.customerName}`}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Amount (NGN ₦) *</label>
            <input type="number" required min={1} value={amount || ''} onChange={(e) => setAmount(Number(e.target.value))} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Method</label>
            <select value={method} onChange={(e) => setMethod(e.target.value as PaymentRecord['method'])} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]">
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Cash">Cash</option>
              <option value="POS">POS</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Payment Kind</label>
            <select value={paymentKind} onChange={(e) => setPaymentKind(e.target.value as PaymentRecord['paymentKind'])} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]">
              <option value="Deposit">Deposit</option>
              <option value="Part Payment">Part Payment</option>
              <option value="Balance">Balance</option>
              <option value="Full Payment">Full Payment</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Bank / Reference Note</label>
            <input type="text" value={referenceNote} onChange={(e) => setReferenceNote(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]" />
          </div>
        </div>
        <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
          <input type="checkbox" checked={verifiedByAdmin} onChange={(e) => setVerifiedByAdmin(e.target.checked)} className="accent-[#581D32]" />
          Confirmed in Bank / Cash Register (Verified by Admin)
        </label>
        <div>
          <button type="submit" disabled={saving} className="px-6 py-2.5 rounded-lg bg-[#581D32] text-[#FFF9F0] text-xs font-semibold cursor-pointer">
            {saving ? 'Recording...' : 'Record Payment & Generate Receipt'}
          </button>
        </div>
      </form>

      <div className="bg-white border border-[#C9A35C]/30 rounded-xl divide-y divide-[#C9A35C]/20">
        {payments.map((p) => (
          <div key={p.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div>
              <p className="font-mono font-bold text-[#581D32]">{p.receiptRef} · {p.targetRef}</p>
              <p className="text-[#292323]/75">{p.customerName} · {p.paymentKind} via {p.method} · {formatTimestamp(p.createdAt)}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-bold text-sm tabular-nums text-[#1B6B3A]">{formatNaira(p.amount)}</span>
              <span className="text-[11px] font-semibold">
                {p.verifiedByAdmin ? 'Verified' : 'Unverified'}
              </span>
              <button
                type="button"
                onClick={() => downloadPaymentReceiptPdf(p, settings)}
                className="px-3 py-1.5 rounded-lg bg-[#581D32] text-[#FFF9F0] font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Receipt PDF
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
