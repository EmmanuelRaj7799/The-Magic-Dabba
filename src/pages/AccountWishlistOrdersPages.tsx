import { useEffect, useState, type FormEvent } from 'react';
import { LogOut, Package, UserCheck } from 'lucide-react';
import { useStore } from '../store/useStore';
import { ProductCard } from '../components/ProductCard';
import type { OrderRecord } from '../types/commerce';

interface PageProps {
  onNavigate: (path: string) => void;
}

export function WishlistPage({ onNavigate }: PageProps) {
  const products = useStore((s) => s.products);
  const wishlistIds = useStore((s) => s.wishlistIds);
  const saved = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="py-8 md:py-12 pb-20 bg-[#FFF8EB] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 border-b border-[#B98750]/25 pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#981B27]">
            Saved Delights
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#241A17] mt-1">
            Your Wishlist
          </h1>
        </div>

        {saved.length === 0 ? (
          <div className="rounded-2xl bg-[#FFF0D1]/50 border border-[#B98750]/30 p-12 text-center">
            <p className="font-display text-2xl text-[#981B27]">No items saved yet</p>
            <p className="text-sm text-[#241A17]/75 mt-2">
              Tap the heart icon on any sweet, savoury, or podi to save it here.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/shop')}
              className="mt-5 px-5 py-2.5 rounded-xl bg-[#981B27] text-[#FFF8EB] text-sm font-semibold"
            >
              Explore Menu
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {saved.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpenDetail={(s) => onNavigate(`/product/${s}`)}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function AccountPage({ onNavigate }: PageProps) {
  const customerToken = useStore((s) => s.customerToken);
  const customerUser = useStore((s) => s.customerUser);
  const setCustomerAuth = useStore((s) => s.setCustomerAuth);

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body = mode === 'login' ? { email, password } : { name, email, phone, password };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
        return;
      }
      setCustomerAuth(data.token, data.user);
    } catch {
      setError('Unable to reach server.');
    } finally {
      setBusy(false);
    }
  };

  if (customerToken && customerUser) {
    return (
      <div className="py-8 md:py-12 pb-20 bg-[#FFF8EB] min-h-screen">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="rounded-2xl bg-[#FFF0D1]/65 border border-[#B98750]/35 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#981B27] text-[#FFC83D] flex items-center justify-center">
                <UserCheck className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-display text-3xl font-bold text-[#241A17]">
                  {customerUser.name}
                </h1>
                <p className="text-sm text-[#241A17]/75">
                  {customerUser.email} {customerUser.phone ? `· ${customerUser.phone}` : ''}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCustomerAuth(null, null)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#981B27] text-[#981B27] text-xs font-semibold hover:bg-[#981B27] hover:text-[#FFF8EB] transition-colors self-start sm:self-auto"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/orders')}
              className="p-6 rounded-2xl bg-[#FFF0D1]/45 border border-[#B98750]/30 text-left hover:border-[#981B27] transition-colors"
            >
              <Package className="w-6 h-6 text-[#981B27] mb-2" />
              <h2 className="font-display text-2xl font-bold text-[#241A17]">Order History</h2>
              <p className="text-xs text-[#241A17]/75 mt-1">View submitted orders & enquiry statuses</p>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/wishlist')}
              className="p-6 rounded-2xl bg-[#FFF0D1]/45 border border-[#B98750]/30 text-left hover:border-[#981B27] transition-colors"
            >
              <h2 className="font-display text-2xl font-bold text-[#241A17] mt-8">Saved Wishlist</h2>
              <p className="text-xs text-[#241A17]/75 mt-1">Quick access to your favourite treats</p>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-8 md:py-12 pb-20 bg-[#FFF8EB] min-h-screen px-4">
      <div className="max-w-md mx-auto rounded-2xl bg-[#FFF0D1]/60 border border-[#B98750]/35 p-6 sm:p-8 space-y-5">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#981B27]">
            {mode === 'login' ? 'Customer Sign In' : 'Create Account'}
          </h1>
          <p className="text-xs text-[#241A17]/70 mt-1">
            Track your Magic Dabba order enquiries or checkout faster.
          </p>
        </div>

        <div className="flex gap-1 bg-[#FFF8EB] p-1 rounded-xl border border-[#B98750]/30">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg ${
              mode === 'login' ? 'bg-[#981B27] text-[#FFF8EB]' : 'text-[#241A17]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg ${
              mode === 'register' ? 'bg-[#981B27] text-[#FFF8EB]' : 'text-[#241A17]'
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <p className="p-3 rounded-xl bg-[#981B27]/10 text-xs text-[#981B27] font-medium">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-semibold mb-1">Full Name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#B98750]/45 bg-[#FFF8EB] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Phone Number</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#B98750]/45 bg-[#FFF8EB] text-sm"
                />
              </div>
            </>
          )}
          <div>
            <label className="block text-xs font-semibold mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#B98750]/45 bg-[#FFF8EB] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#B98750]/45 bg-[#FFF8EB] text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 rounded-xl bg-[#981B27] text-[#FFF8EB] text-sm font-semibold hover:bg-[#65151D]"
          >
            {busy ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <button
          type="button"
          onClick={() => onNavigate('/orders')}
          className="w-full text-center text-xs font-semibold text-[#981B27] hover:underline"
        >
          View Guest Order History &rarr;
        </button>
      </div>
    </div>
  );
}

export function OrderHistoryPage({ onNavigate }: PageProps) {
  const customerToken = useStore((s) => s.customerToken);
  const localOrders = useStore((s) => s.localOrders);
  const [serverOrders, setServerOrders] = useState<OrderRecord[]>([]);

  useEffect(() => {
    if (!customerToken) return;
    fetch('/api/account/orders', {
      headers: { Authorization: `Bearer ${customerToken}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.orders) setServerOrders(d.orders);
      })
      .catch(() => {});
  }, [customerToken]);

  const combined = [...serverOrders, ...localOrders.filter((l) => !serverOrders.some((s) => s.id === l.id))];

  return (
    <div className="py-8 md:py-12 pb-20 bg-[#FFF8EB] min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#241A17] mb-8">
          Order History
        </h1>

        {combined.length === 0 ? (
          <div className="rounded-2xl bg-[#FFF0D1]/50 border border-[#B98750]/30 p-10 text-center">
            <p className="font-display text-2xl text-[#981B27]">No orders recorded yet</p>
            <button
              type="button"
              onClick={() => onNavigate('/shop')}
              className="mt-4 px-5 py-2.5 rounded-xl bg-[#981B27] text-[#FFF8EB] text-sm font-semibold"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {combined.map((order) => (
              <div
                key={order.id}
                className="p-6 rounded-2xl bg-[#FFF0D1]/55 border border-[#B98750]/30 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-display text-2xl font-bold text-[#981B27]">
                      {order.orderNumber}
                    </p>
                    <p className="text-xs text-[#241A17]/65">
                      {new Date(order.createdAt).toLocaleString('en-IN')} · {order.customerName}
                    </p>
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#65151D]">
                    {order.paymentStatus.replace('_', ' ')}
                  </span>
                </div>
                <ul className="text-sm text-[#241A17]/85 space-y-1">
                  {order.items.map((i) => (
                    <li key={i.uid}>
                      {i.name} ({i.packSize}) × {i.quantity}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
