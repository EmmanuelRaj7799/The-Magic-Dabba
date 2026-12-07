import { useEffect, useState } from 'react';
import { X, Plus, Minus, Trash2, MessageCircle, ArrowRight, Tag } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { buildCartWhatsAppUrl } from '../config/contact';
import { useStore } from '../store/useStore';

interface CartDrawerProps {
  onNavigate: (path: string) => void;
}

export function CartDrawer({ onNavigate }: CartDrawerProps) {
  const isOpen = useStore((s) => s.isCartOpen);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const cart = useStore((s) => s.cart);
  const updateCartQuantity = useStore((s) => s.updateCartQuantity);
  const removeFromCart = useStore((s) => s.removeFromCart);
  const discountCode = useStore((s) => s.discountCode);
  const discountPercent = useStore((s) => s.discountPercent);
  const setDiscount = useStore((s) => s.setDiscount);

  const [codeInput, setCodeInput] = useState(discountCode);
  const [discountError, setDiscountError] = useState('');
  const [validatingCode, setValidatingCode] = useState(false);

  useEffect(() => {
    setCodeInput(discountCode);
  }, [discountCode]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCartOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, setCartOpen]);

  const allPriced = cart.length > 0 && cart.every((i) => typeof i.priceInr === 'number' && i.priceInr > 0);
  const subtotal = allPriced
    ? cart.reduce((sum, i) => sum + (i.priceInr || 0) * i.quantity, 0)
    : null;
  const discountAmt =
    subtotal !== null && discountPercent > 0 ? Math.round((subtotal * discountPercent) / 100) : 0;
  const finalTotal = subtotal !== null ? Math.max(0, subtotal - discountAmt) : null;

  const handleApplyDiscount = async () => {
    setDiscountError('');
    if (!codeInput.trim()) {
      setDiscount('', 0);
      return;
    }
    setValidatingCode(true);
    try {
      const res = await fetch('/api/discounts/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: codeInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setDiscountError(data.error || 'Invalid code');
        setDiscount('', 0);
      } else {
        setDiscount(data.code, data.percentOff);
      }
    } catch {
      setDiscountError('Unable to verify discount code right now.');
    } finally {
      setValidatingCode(false);
    }
  };

  const cartWhatsappUrl = buildCartWhatsAppUrl(
    cart.map((c) => ({
      name: c.name,
      quantity: c.quantity,
      packSize: c.packSize,
      priceInr: c.priceInr,
    })),
    discountCode
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-label="Shopping Cart">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 bg-[#241A17]/55"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md bg-[#FFF8EB] text-[#241A17] h-full flex flex-col shadow-2xl border-l border-[#B98750]/35"
          >
            {/* Header */}
            <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-[#B98750]/25 flex items-center justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#981B27]">Your Magic Dabba</h2>
                <p className="text-xs text-[#241A17]/65 tabular-nums">
                  {cart.reduce((s, i) => s + i.quantity, 0)} item(s) selected
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close shopping cart"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg hover:bg-[#FFF0D1] text-[#241A17]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto custom-scroll p-4 sm:p-6 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-14">
                  <p className="font-display text-2xl text-[#981B27]">Your Dabba is Empty</p>
                  <p className="text-sm text-[#241A17]/70 mt-2">
                    Explore our homemade sweets, crispy savouries, and aromatic podis to begin.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      onNavigate('/shop');
                    }}
                    className="mt-6 px-5 py-3 rounded-lg bg-[#981B27] text-[#FFF8EB] text-sm font-semibold hover:bg-[#65151D] transition-colors"
                  >
                    Explore All Delights
                  </button>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.uid}
                    className="flex gap-3 p-3.5 rounded-xl bg-[#FFF0D1]/55 border border-[#B98750]/25"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-20 h-20 rounded-lg object-cover shrink-0 border border-[#B98750]/25"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-lg font-semibold text-[#241A17] truncate">
                          {item.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.uid)}
                          aria-label={`Remove ${item.name}`}
                          className="p-1.5 text-[#241A17]/55 hover:text-[#981B27] shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#241A17]/65 mt-0.5">{item.packSize}</p>
                      {item.customBoxDetails && (
                        <p className="text-xs text-[#65151D] mt-1">
                          {item.customBoxDetails.contents
                            .map((c) => `${c.name} ×${c.quantity}`)
                            .join(' · ')}
                        </p>
                      )}
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center border border-[#B98750]/40 rounded-lg bg-[#FFF8EB]">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.uid, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center hover:text-[#981B27]"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.uid, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center hover:text-[#981B27]"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <span className="text-sm font-bold tabular-nums text-[#981B27]">
                          {typeof item.priceInr === 'number' && item.priceInr > 0
                            ? `₹${(item.priceInr * item.quantity).toLocaleString('en-IN')}`
                            : 'On Enquiry'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Summary & CTAs */}
            {cart.length > 0 && (
              <div
                className="p-4 sm:p-6 border-t border-[#B98750]/30 bg-[#FFF0D1]/45 space-y-3.5"
                style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom, 0px))' }}
              >
                {/* Discount field */}
                <div>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#241A17]/50" />
                      <input
                        type="text"
                        value={codeInput}
                        onChange={(e) => setCodeInput(e.target.value)}
                        placeholder="Discount code"
                        className="w-full pl-8 pr-3 py-2.5 text-xs rounded-lg border border-[#B98750]/40 bg-[#FFF8EB] focus:outline-2 focus:outline-[#981B27]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleApplyDiscount}
                      disabled={validatingCode}
                      className="px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#241A17] text-[#FFF8EB] hover:bg-[#981B27] transition-colors"
                    >
                      {validatingCode ? '...' : 'Apply'}
                    </button>
                  </div>
                  {discountError && (
                    <p className="text-xs text-[#981B27] mt-1">{discountError}</p>
                  )}
                  {discountPercent > 0 && (
                    <p className="text-xs text-[#667447] font-medium mt-1">
                      {discountCode} applied ({discountPercent}% off)
                    </p>
                  )}
                </div>

                {/* Totals */}
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#241A17]/75">Subtotal</span>
                    <span className="font-semibold tabular-nums">
                      {subtotal !== null
                        ? `₹${subtotal.toLocaleString('en-IN')}`
                        : 'Confirmed on WhatsApp / Enquiry'}
                    </span>
                  </div>
                  {discountAmt > 0 && (
                    <div className="flex justify-between text-[#667447]">
                      <span>Discount</span>
                      <span className="tabular-nums">-₹{discountAmt.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-[#241A17]/75">Shipping</span>
                    <span className="text-xs text-[#241A17]/75">Calculated by pincode at confirmation</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#B98750]/25 text-base font-bold text-[#981B27]">
                    <span>Estimated Total</span>
                    <span className="tabular-nums">
                      {finalTotal !== null
                        ? `₹${finalTotal.toLocaleString('en-IN')}`
                        : 'Confirmed on Enquiry'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  <a
                    href={cartWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] py-3 px-4 rounded-xl bg-[#FFC83D] text-[#65151D] font-bold text-sm hover:bg-[#f2ba2c] transition-colors shadow-sm"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Order via WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      onNavigate('/checkout');
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] py-3 px-4 rounded-xl bg-[#981B27] text-[#FFF8EB] font-semibold text-sm hover:bg-[#65151D] transition-colors"
                  >
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
