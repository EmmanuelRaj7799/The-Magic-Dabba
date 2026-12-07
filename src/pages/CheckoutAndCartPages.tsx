import { useState, type FormEvent } from 'react';
import {
  Plus,
  Minus,
  Trash2,
  MessageCircle,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Phone,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { buildCartWhatsAppUrl, CONTACT_CONFIG } from '../config/contact';
import type { OrderRecord } from '../types/commerce';

interface CartCheckoutProps {
  onNavigate: (path: string) => void;
}

export function CartPage({ onNavigate }: CartCheckoutProps) {
  const cart = useStore((s) => s.cart);
  const updateCartQuantity = useStore((s) => s.updateCartQuantity);
  const removeFromCart = useStore((s) => s.removeFromCart);
  const discountCode = useStore((s) => s.discountCode);
  const discountPercent = useStore((s) => s.discountPercent);

  const allPriced =
    cart.length > 0 && cart.every((i) => typeof i.priceInr === 'number' && i.priceInr > 0);
  const subtotal = allPriced
    ? cart.reduce((sum, i) => sum + (i.priceInr || 0) * i.quantity, 0)
    : null;
  const discountAmt =
    subtotal !== null && discountPercent > 0 ? Math.round((subtotal * discountPercent) / 100) : 0;
  const total = subtotal !== null ? Math.max(0, subtotal - discountAmt) : null;

  const whatsappUrl = buildCartWhatsAppUrl(
    cart.map((c) => ({
      name: c.name,
      quantity: c.quantity,
      packSize: c.packSize,
      priceInr: c.priceInr,
    })),
    discountCode
  );

  return (
    <div className="py-8 md:py-12 pb-20 bg-[#FFF8EB] min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#241A17] mb-6 sm:mb-8">
          Shopping Bag
        </h1>

        {cart.length === 0 ? (
          <div className="rounded-2xl bg-[#FFF0D1]/55 border border-[#B98750]/30 p-12 text-center">
            <p className="font-display text-2xl font-semibold text-[#981B27]">
              Your Dabba is currently empty
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/shop')}
              className="mt-5 px-6 py-3 rounded-xl bg-[#981B27] text-[#FFF8EB] text-sm font-semibold"
            >
              Browse Our Delights
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              {cart.map((item) => (
                <div
                  key={item.uid}
                  className="p-4 rounded-2xl bg-[#FFF0D1]/50 border border-[#B98750]/30 flex flex-col sm:flex-row sm:items-center gap-4"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-24 h-24 rounded-xl object-cover shrink-0 border border-[#B98750]/25"
                  />
                  <div className="flex-1 min-w-0">
                    <h2 className="font-display text-2xl font-bold text-[#241A17]">
                      {item.name}
                    </h2>
                    <p className="text-xs text-[#241A17]/70 mt-0.5">{item.packSize}</p>
                    {item.customBoxDetails && (
                      <p className="text-xs text-[#65151D] mt-1">
                        {item.customBoxDetails.contents
                          .map((c) => `${c.name} ×${c.quantity}`)
                          .join(' · ')}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#B98750]/20">
                    <div className="inline-flex items-center border border-[#B98750]/45 rounded-xl bg-[#FFF8EB]">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.uid, item.quantity - 1)}
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center hover:text-[#981B27]"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-sm font-bold tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.uid, item.quantity + 1)}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center hover:text-[#981B27]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="font-bold tabular-nums text-[#981B27] min-w-[85px] text-right">
                      {typeof item.priceInr === 'number' && item.priceInr > 0
                        ? `₹${(item.priceInr * item.quantity).toLocaleString('en-IN')}`
                        : 'On Enquiry'}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.uid)}
                      aria-label={`Remove ${item.name}`}
                      className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-[#241A17]/50 hover:text-[#981B27]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4 rounded-2xl bg-[#FFF0D1]/70 border border-[#B98750]/35 p-6 space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#981B27]">Summary</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold tabular-nums">
                    {subtotal !== null ? `₹${subtotal.toLocaleString('en-IN')}` : 'On Enquiry'}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-base pt-2 border-t border-[#B98750]/25 text-[#981B27]">
                  <span>Estimated Total</span>
                  <span className="tabular-nums">
                    {total !== null ? `₹${total.toLocaleString('en-IN')}` : 'Confirmed on Enquiry'}
                  </span>
                </div>
              </div>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#FFC83D] text-[#65151D] font-bold text-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Order Cart on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => onNavigate('/checkout')}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#981B27] text-[#FFF8EB] font-semibold text-sm"
              >
                <span>Continue to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function CheckoutPage({ onNavigate }: CartCheckoutProps) {
  const cart = useStore((s) => s.cart);
  const discountCode = useStore((s) => s.discountCode);
  const discountPercent = useStore((s) => s.discountPercent);
  const customerUser = useStore((s) => s.customerUser);
  const razorpayConfigured = useStore((s) => s.razorpayConfigured);
  const clearCart = useStore((s) => s.clearCart);
  const addLocalOrder = useStore((s) => s.addLocalOrder);

  const [customerName, setCustomerName] = useState(customerUser?.name || '');
  const [phone, setPhone] = useState(customerUser?.phone || '');
  const [email, setEmail] = useState(customerUser?.email || '');
  const [line1, setLine1] = useState(customerUser?.savedAddress?.line1 || '');
  const [city, setCity] = useState(customerUser?.savedAddress?.city || '');
  const [stateName, setStateName] = useState(customerUser?.savedAddress?.state || '');
  const [pincode, setPincode] = useState(customerUser?.savedAddress?.pincode || '');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedOrder, setSubmittedOrder] = useState<OrderRecord | null>(null);

  const allPriced =
    cart.length > 0 && cart.every((i) => typeof i.priceInr === 'number' && i.priceInr > 0);
  const subtotal = allPriced
    ? cart.reduce((sum, i) => sum + (i.priceInr || 0) * i.quantity, 0)
    : null;
  const discountAmt =
    subtotal !== null && discountPercent > 0 ? Math.round((subtotal * discountPercent) / 100) : 0;
  const finalTotal = subtotal !== null ? Math.max(0, subtotal - discountAmt) : null;

  const whatsappUrl = buildCartWhatsAppUrl(
    cart.map((c) => ({
      name: c.name,
      quantity: c.quantity,
      packSize: c.packSize,
      priceInr: c.priceInr,
    })),
    discountCode
  );

  const handleOrderEnquirySubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/orders/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          phone,
          email,
          shippingAddress: { line1, city, state: stateName, pincode },
          items: cart,
          discountCode: discountCode || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit order enquiry.');
        return;
      }
      addLocalOrder(data.order);
      setSubmittedOrder(data.order);
      clearCart();
    } catch {
      setError('Unable to reach server. You can complete your order directly on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRazorpayInit = async () => {
    setError('');
    if (!razorpayConfigured) {
      setError(
        'Online Razorpay payment requires RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to be configured in server Secrets. Please submit an Order Request or order via WhatsApp.'
      );
      return;
    }
    if (finalTotal === null || finalTotal <= 0) {
      setError('Online payment requires configured item prices. Please order via WhatsApp or Order Request.');
      return;
    }
    try {
      const res = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amountInr: finalTotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to initiate Razorpay checkout.');
        return;
      }
      setError(
        `Razorpay Order ${data.orderId} created on server. Complete payment verification in the live Razorpay script integration.`
      );
    } catch {
      setError('Unable to connect to Razorpay order endpoint.');
    }
  };

  if (submittedOrder) {
    return (
      <div className="py-8 md:py-12 pb-20 bg-[#FFF8EB] min-h-screen px-4">
        <div className="max-w-2xl mx-auto rounded-2xl bg-[#FFF0D1]/70 border border-[#B98750]/40 p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3 text-[#667447]">
            <CheckCircle2 className="w-8 h-8 shrink-0" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider">
                Order Enquiry Received · Pending Confirmation
              </p>
              <h1 className="font-display text-3xl font-bold text-[#241A17]">
                Reference {submittedOrder.orderNumber}
              </h1>
            </div>
          </div>

          <p className="text-sm text-[#241A17]/80 leading-relaxed">
            Your order request has been saved. Payment has not been charged—our team will confirm
            fresh-batch availability, shipping charges, and payment link on{' '}
            <strong>{submittedOrder.phone}</strong>.
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            <a
              href={buildCartWhatsAppUrl(
                submittedOrder.items.map((i) => ({
                  name: i.name,
                  quantity: i.quantity,
                  packSize: i.packSize,
                  priceInr: i.priceInr,
                }))
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FFC83D] text-[#65151D] text-sm font-bold"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Follow Up on WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={() => onNavigate('/orders')}
              className="px-5 py-3 rounded-xl bg-[#981B27] text-[#FFF8EB] text-sm font-semibold"
            >
              View Order History
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-8 md:py-12 pb-20 bg-[#FFF8EB] min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#241A17] mb-6 sm:mb-8">
          Checkout
        </h1>

        {cart.length === 0 ? (
          <div className="rounded-2xl bg-[#FFF0D1]/50 border border-[#B98750]/30 p-10 text-center">
            <p className="font-display text-2xl text-[#981B27]">Your cart is empty</p>
            <button
              type="button"
              onClick={() => onNavigate('/shop')}
              className="mt-4 px-5 py-2.5 rounded-xl bg-[#981B27] text-[#FFF8EB] text-sm font-semibold"
            >
              Explore Products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleOrderEnquirySubmit}
              className="lg:col-span-7 rounded-2xl bg-[#FFF0D1]/45 border border-[#B98750]/35 p-6 sm:p-8 space-y-5"
            >
              <h2 className="font-display text-2xl font-bold text-[#981B27]">
                Delivery & Contact Details
              </h2>

              {error && (
                <div className="p-3.5 rounded-xl bg-[#981B27]/10 border border-[#981B27]/40 text-sm text-[#981B27]">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="co-name" className="block text-xs font-semibold mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="co-name"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#B98750]/45 bg-[#FFF8EB] text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="co-phone" className="block text-xs font-semibold mb-1.5">
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    id="co-phone"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#B98750]/45 bg-[#FFF8EB] text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="co-email" className="block text-xs font-semibold mb-1.5">
                  Email Address *
                </label>
                <input
                  id="co-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#B98750]/45 bg-[#FFF8EB] text-sm"
                />
              </div>

              <div>
                <label htmlFor="co-line1" className="block text-xs font-semibold mb-1.5">
                  Street Address *
                </label>
                <input
                  id="co-line1"
                  required
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  placeholder="House/Flat no., Street, Landmark"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#B98750]/45 bg-[#FFF8EB] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="co-city" className="block text-xs font-semibold mb-1.5">
                    City *
                  </label>
                  <input
                    id="co-city"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#B98750]/45 bg-[#FFF8EB] text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="co-state" className="block text-xs font-semibold mb-1.5">
                    State *
                  </label>
                  <input
                    id="co-state"
                    required
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#B98750]/45 bg-[#FFF8EB] text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="co-pin" className="block text-xs font-semibold mb-1.5">
                    PIN Code *
                  </label>
                  <input
                    id="co-pin"
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#B98750]/45 bg-[#FFF8EB] text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="pt-2 space-y-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-5 rounded-xl bg-[#981B27] text-[#FFF8EB] text-sm font-semibold hover:bg-[#65151D] transition-colors"
                >
                  {submitting
                    ? 'Submitting Order Request...'
                    : 'Submit Order Request (Confirm Availability First)'}
                </button>

                <button
                  type="button"
                  onClick={handleRazorpayInit}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl border border-[#981B27] text-[#981B27] text-sm font-semibold hover:bg-[#FFC83D]/25 transition-colors"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>
                    Pay Online via Razorpay (UPI / Cards)
                    {!razorpayConfigured ? ' — Gateway Setup Pending' : ''}
                  </span>
                </button>
              </div>
            </form>

            {/* Order Summary + WhatsApp Fast Track */}
            <div className="lg:col-span-5 rounded-2xl bg-[#FFF0D1]/65 border border-[#B98750]/35 p-6 space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#981B27]">Order Summary</h2>
              <ul className="space-y-2.5 text-sm">
                {cart.map((item) => (
                  <li
                    key={item.uid}
                    className="flex justify-between gap-2 pb-2 border-b border-[#B98750]/20"
                  >
                    <span>
                      {item.name} ({item.packSize}) × {item.quantity}
                    </span>
                    <span className="font-semibold tabular-nums">
                      {typeof item.priceInr === 'number' && item.priceInr > 0
                        ? `₹${(item.priceInr * item.quantity).toLocaleString('en-IN')}`
                        : 'On Enquiry'}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="flex justify-between text-base font-bold text-[#981B27] pt-2">
                <span>Estimated Total</span>
                <span className="tabular-nums">
                  {finalTotal !== null
                    ? `₹${finalTotal.toLocaleString('en-IN')}`
                    : 'Confirmed on Enquiry'}
                </span>
              </div>

              <div className="pt-3 border-t border-[#B98750]/25 space-y-2.5">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#FFC83D] text-[#65151D] text-sm font-bold"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Order via WhatsApp Instead</span>
                </a>
                <a
                  href={CONTACT_CONFIG.telUri}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-[#B98750]/50 text-[#241A17] text-xs font-semibold"
                >
                  <Phone className="w-3.5 h-3.5 text-[#981B27]" />
                  <span>Call {CONTACT_CONFIG.displayPhone}</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
