import { useEffect, useState, type FormEvent } from 'react';
import { Lock, Save, PlusCircle } from 'lucide-react';
import { useStore } from '../store/useStore';
import type { ContactEnquiry, OrderRecord, Product } from '../types/commerce';

export function AdminCatalogPage() {
  const adminToken = useStore((s) => s.adminToken);
  const setAdminToken = useStore((s) => s.setAdminToken);
  const updateProductInState = useStore((s) => s.updateProductInState);
  const fetchCatalog = useStore((s) => s.fetchCatalog);

  const [configured, setConfigured] = useState<boolean | null>(null);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');

  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [enquiries, setEnquiries] = useState<ContactEnquiry[]>([]);
  const [tab, setTab] = useState<'products' | 'orders' | 'enquiries' | 'marketing'>('products');

  // Quick edit draft per product ID
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftPrice, setDraftPrice] = useState('');
  const [draftStock, setDraftStock] = useState('');
  const [draftIngredients, setDraftIngredients] = useState('');
  const [draftShelfLife, setDraftShelfLife] = useState('');
  const [draftAllergens, setDraftAllergens] = useState('');
  const [saveNote, setSaveNote] = useState('');

  // Marketing / Review / Discount forms
  const [discCode, setDiscCode] = useState('');
  const [discPct, setDiscPct] = useState('10');
  const [bannerText, setBannerText] = useState('');
  const [revName, setRevName] = useState('');
  const [revProduct, setRevProduct] = useState('Besan Laddu');
  const [revText, setRevText] = useState('');

  useEffect(() => {
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((d) => setConfigured(Boolean(d.configured)))
      .catch(() => setConfigured(true));
  }, []);

  const loadDashboard = async (token: string) => {
    const res = await fetch('/api/admin/dashboard', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      setAdminToken(null);
      return;
    }
    const data = await res.json();
    setProducts(data.products || []);
    setOrders(data.orders || []);
    setEnquiries(data.enquiries || []);
  };

  useEffect(() => {
    if (adminToken) {
      loadDashboard(adminToken);
    }
  }, [adminToken]);

  const handleAuth = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const endpoint = configured ? '/api/admin/login' : '/api/admin/claim';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setAdminToken(data.token);
      setConfigured(true);
      setPasscode('');
    } catch {
      setAuthError('Unable to reach server.');
    }
  };

  const startEdit = (p: Product) => {
    setEditingId(p.id);
    setDraftPrice(p.priceInr !== null ? String(p.priceInr) : '');
    setDraftStock(p.stock !== null ? String(p.stock) : '');
    setDraftIngredients(p.ingredients || '');
    setDraftShelfLife(p.shelfLife || '');
    setDraftAllergens(p.allergens || '');
    setSaveNote('');
  };

  const saveProduct = async (id: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        priceInr: draftPrice.trim() === '' ? null : Number(draftPrice),
        stock: draftStock.trim() === '' ? null : Number(draftStock),
        ingredients: draftIngredients,
        shelfLife: draftShelfLife,
        allergens: draftAllergens,
      }),
    });
    const data = await res.json();
    if (res.ok && data.product) {
      setProducts((prev) => prev.map((p) => (p.id === id ? data.product : p)));
      updateProductInState(data.product);
      setEditingId(null);
      setSaveNote(`Saved updates for ${data.product.name}.`);
    }
  };

  const createDiscount = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const res = await fetch('/api/admin/discounts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ code: discCode, percentOff: Number(discPct) }),
    });
    if (res.ok) {
      setDiscCode('');
      setSaveNote('Discount code saved.');
    }
  };

  const updateBanner = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const res = await fetch('/api/admin/banners', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ text: bannerText, active: true }),
    });
    if (res.ok) {
      setBannerText('');
      fetchCatalog();
      setSaveNote('Promotional banner updated.');
    }
  };

  const addApprovedReview = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const res = await fetch('/api/admin/reviews', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        customerName: revName,
        productPurchased: revProduct,
        reviewText: revText,
        rating: 5,
      }),
    });
    if (res.ok) {
      setRevName('');
      setRevText('');
      fetchCatalog();
      setSaveNote('Verified review published.');
    }
  };

  if (!adminToken) {
    return (
      <div className="py-10 md:py-14 pb-20 bg-[#FFF8EB] min-h-screen px-4">
        <div className="max-w-md mx-auto rounded-2xl bg-[#FFF0D1]/70 border border-[#B98750]/40 p-6 sm:p-7 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#981B27] text-[#FFC83D] flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#241A17]">
                {configured === false ? 'Set Up Admin Passcode' : 'Catalog & Order Manager'}
              </h1>
              <p className="text-xs text-[#241A17]/70">
                {configured === false
                  ? 'First-run setup: claim your admin passcode (min 8 characters) to manage prices & stock.'
                  : 'Enter your admin passcode to update catalog prices, stock, orders, and enquiries.'}
              </p>
            </div>
          </div>

          {authError && (
            <p className="p-3 rounded-xl bg-[#981B27]/10 text-xs text-[#981B27] font-medium">
              {authError}
            </p>
          )}

          <form onSubmit={handleAuth} className="space-y-3">
            <input
              type="password"
              required
              minLength={configured === false ? 8 : 1}
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder={configured === false ? 'Choose admin passcode (min 8 chars)' : 'Enter admin passcode'}
              className="w-full px-4 py-2.5 rounded-xl border border-[#B98750]/45 bg-[#FFF8EB] text-sm"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#981B27] text-[#FFF8EB] text-sm font-semibold hover:bg-[#65151D]"
            >
              {configured === false ? 'Claim & Open Manager' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="py-8 md:py-12 pb-20 bg-[#FFF8EB] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#B98750]/25 pb-5">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#981B27]">
              Store & Catalog Manager
            </h1>
            <p className="text-xs text-[#241A17]/70">
              Configure real INR prices, ingredients, shelf life, stock, orders, and verified reviews.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAdminToken(null)}
            className="px-4 py-2 rounded-xl border border-[#981B27] text-[#981B27] text-xs font-semibold"
          >
            Lock Manager
          </button>
        </div>

        {saveNote && (
          <p className="p-3 rounded-xl bg-[#667447]/15 border border-[#667447] text-xs font-semibold text-[#241A17]">
            {saveNote}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'products', label: `Products (${products.length})` },
              { id: 'orders', label: `Orders (${orders.length})` },
              { id: 'enquiries', label: `Enquiries (${enquiries.length})` },
              { id: 'marketing', label: 'Discounts, Banners & Reviews' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold ${
                tab === t.id
                  ? 'bg-[#981B27] text-[#FFF8EB]'
                  : 'bg-[#FFF0D1] text-[#241A17] border border-[#B98750]/35'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'products' && (
          <div className="space-y-3">
            {products.map((p) => (
              <div
                key={p.id}
                className="p-4 rounded-xl bg-[#FFF0D1]/45 border border-[#B98750]/30 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#241A17]">{p.name}</h2>
                    <p className="text-xs text-[#241A17]/65">
                      {p.categoryLabel} · Price:{' '}
                      {p.priceInr !== null ? `₹${p.priceInr}` : 'Unset (On Enquiry)'} · Stock:{' '}
                      {p.stock !== null ? p.stock : 'Unset'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => (editingId === p.id ? setEditingId(null) : startEdit(p))}
                    className="px-3.5 py-1.5 rounded-lg bg-[#981B27] text-[#FFF8EB] text-xs font-semibold"
                  >
                    {editingId === p.id ? 'Cancel' : 'Edit Details'}
                  </button>
                </div>

                {editingId === p.id && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-3 border-t border-[#B98750]/20">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#241A17]/70 mb-1">
                        Price (INR)
                      </label>
                      <input
                        type="number"
                        placeholder="e.g. 420"
                        value={draftPrice}
                        onChange={(e) => setDraftPrice(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg border border-[#B98750]/45 bg-[#FFF8EB] text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#241A17]/70 mb-1">
                        Stock Qty
                      </label>
                      <input
                        type="number"
                        placeholder="e.g. 25"
                        value={draftStock}
                        onChange={(e) => setDraftStock(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg border border-[#B98750]/45 bg-[#FFF8EB] text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#241A17]/70 mb-1">
                        Ingredients
                      </label>
                      <input
                        type="text"
                        placeholder="Ingredients"
                        value={draftIngredients}
                        onChange={(e) => setDraftIngredients(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg border border-[#B98750]/45 bg-[#FFF8EB] text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#241A17]/70 mb-1">
                        Shelf Life
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 15 days"
                        value={draftShelfLife}
                        onChange={(e) => setDraftShelfLife(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg border border-[#B98750]/45 bg-[#FFF8EB] text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#241A17]/70 mb-1">
                        Allergens
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Allergens"
                          value={draftAllergens}
                          onChange={(e) => setDraftAllergens(e.target.value)}
                          className="flex-1 min-w-0 px-3 py-2.5 rounded-lg border border-[#B98750]/45 bg-[#FFF8EB] text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => saveProduct(p.id)}
                          className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-lg bg-[#667447] text-white text-xs font-semibold shrink-0"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Save</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === 'orders' && (
          <div className="space-y-3">
            {orders.length === 0 ? (
              <p className="text-sm text-[#241A17]/70">No order enquiries submitted yet.</p>
            ) : (
              orders.map((o) => (
                <div
                  key={o.id}
                  className="p-4 rounded-xl bg-[#FFF0D1]/45 border border-[#B98750]/30 text-sm space-y-1"
                >
                  <p className="font-bold text-[#981B27]">
                    {o.orderNumber} · {o.customerName} ({o.phone})
                  </p>
                  <p className="text-xs text-[#241A17]/70">
                    {o.shippingAddress.line1}, {o.shippingAddress.city} - {o.shippingAddress.pincode}
                  </p>
                  <p className="text-xs">
                    Items: {o.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'enquiries' && (
          <div className="space-y-3">
            {enquiries.length === 0 ? (
              <p className="text-sm text-[#241A17]/70">No contact enquiries submitted yet.</p>
            ) : (
              enquiries.map((enq) => (
                <div
                  key={enq.id}
                  className="p-4 rounded-xl bg-[#FFF0D1]/45 border border-[#B98750]/30 text-sm space-y-1"
                >
                  <p className="font-bold text-[#981B27]">
                    {enq.id} · {enq.enquiryType} · {enq.fullName}
                  </p>
                  <p className="text-xs text-[#241A17]/75">
                    {enq.phoneNumber} · {enq.emailAddress}
                  </p>
                  <p className="text-sm pt-1">{enq.message}</p>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'marketing' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <form
              onSubmit={createDiscount}
              className="p-5 rounded-2xl bg-[#FFF0D1]/50 border border-[#B98750]/30 space-y-3"
            >
              <h3 className="font-display text-xl font-bold text-[#981B27]">Add Discount Code</h3>
              <input
                required
                placeholder="Code (e.g. FESTIVE10)"
                value={discCode}
                onChange={(e) => setDiscCode(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#B98750]/45 bg-[#FFF8EB] text-xs"
              />
              <input
                type="number"
                min={1}
                max={90}
                value={discPct}
                onChange={(e) => setDiscPct(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#B98750]/45 bg-[#FFF8EB] text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#981B27] text-[#FFF8EB] text-xs font-semibold"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Create Code</span>
              </button>
            </form>

            <form
              onSubmit={updateBanner}
              className="p-5 rounded-2xl bg-[#FFF0D1]/50 border border-[#B98750]/30 space-y-3"
            >
              <h3 className="font-display text-xl font-bold text-[#981B27]">Promotional Banner</h3>
              <input
                required
                placeholder="Banner announcement text..."
                value={bannerText}
                onChange={(e) => setBannerText(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#B98750]/45 bg-[#FFF8EB] text-xs"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#981B27] text-[#FFF8EB] text-xs font-semibold"
              >
                Publish Banner
              </button>
            </form>

            <form
              onSubmit={addApprovedReview}
              className="p-5 rounded-2xl bg-[#FFF0D1]/50 border border-[#B98750]/30 space-y-3"
            >
              <h3 className="font-display text-xl font-bold text-[#981B27]">
                Publish Verified Review
              </h3>
              <input
                required
                placeholder="Customer Name"
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#B98750]/45 bg-[#FFF8EB] text-xs"
              />
              <input
                required
                placeholder="Product Purchased"
                value={revProduct}
                onChange={(e) => setRevProduct(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#B98750]/45 bg-[#FFF8EB] text-xs"
              />
              <textarea
                required
                rows={2}
                placeholder="Verified customer review text..."
                value={revText}
                onChange={(e) => setRevText(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#B98750]/45 bg-[#FFF8EB] text-xs"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#981B27] text-[#FFF8EB] text-xs font-semibold"
              >
                Publish Review
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
