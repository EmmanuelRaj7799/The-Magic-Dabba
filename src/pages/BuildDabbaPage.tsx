import { useMemo, useState } from 'react';
import { Plus, Minus, ShoppingBag, MessageCircle, Trash2 } from 'lucide-react';
import { useStore } from '../store/useStore';
import { buildGiftBoxWhatsAppUrl } from '../config/contact';
import { BRAND_IMAGES } from '../data/catalogSeed';
import { GiftBox3DPreview, type GiftBoxDesignId } from '../three/GiftBox3DPreview';
import type { Product } from '../types/commerce';

interface BuildDabbaPageProps {
  onNavigate: (path: string) => void;
}

export function BuildDabbaPage({ onNavigate }: BuildDabbaPageProps) {
  const products = useStore((s) => s.products);
  const addToCart = useStore((s) => s.addToCart);
  const setCartOpen = useStore((s) => s.setCartOpen);

  const [boxDesign, setBoxDesign] = useState<GiftBoxDesignId>('kraft-classic');
  const [activeTab, setActiveTab] = useState<'sweets' | 'savouries' | 'podis'>('sweets');
  const [selectedMap, setSelectedMap] = useState<Record<string, number>>({
    'sweet-besan-laddu': 1,
    'savoury-minapa-muruku': 1,
    'podi-idly-podi': 1,
  });
  const [personalMessage, setPersonalMessage] = useState('');

  const boxOptions: { id: GiftBoxDesignId; label: string; detail: string }[] = [
    { id: 'kraft-classic', label: 'Classic Kraft Dabba', detail: 'Natural kraft box with maroon band' },
    { id: 'royal-maroon', label: 'Royal Maroon Festive Box', detail: 'Deep maroon lid with golden crest' },
    { id: 'golden-heritage', label: 'Golden Heritage Box', detail: 'Celebratory golden-yellow festive finish' },
  ];

  const selectedList = useMemo(() => {
    const out: { product: Product; quantity: number }[] = [];
    for (const [id, qty] of Object.entries(selectedMap)) {
      if (qty > 0) {
        const prod = products.find((p) => p.id === id);
        if (prod) out.push({ product: prod, quantity: qty });
      }
    }
    return out;
  }, [selectedMap, products]);

  const allPriced =
    selectedList.length > 0 &&
    selectedList.every((e) => typeof e.product.priceInr === 'number' && (e.product.priceInr || 0) > 0);

  const totalPriceInr = allPriced
    ? selectedList.reduce((sum, e) => sum + (e.product.priceInr || 0) * e.quantity, 0)
    : null;

  const setItemQty = (id: string, qty: number) => {
    setSelectedMap((prev) => {
      const next = { ...prev };
      if (qty <= 0) delete next[id];
      else next[id] = qty;
      return next;
    });
  };

  const tabProducts = products.filter((p) => p.category === activeTab);

  const boxDesignLabel = boxOptions.find((b) => b.id === boxDesign)?.label || 'Classic Kraft Dabba';

  const whatsappUrl = buildGiftBoxWhatsAppUrl({
    boxDesign: boxDesignLabel,
    items: selectedList.map((s) => ({
      name: s.product.name,
      category: s.product.categoryLabel,
      quantity: s.quantity,
      priceInr: s.product.priceInr,
    })),
    personalMessage,
    totalPriceInr,
  });

  const handleAddBoxToCart = () => {
    if (selectedList.length === 0) return;
    const customProduct: Product = {
      id: 'custom-magic-dabba',
      slug: 'build-your-dabba',
      name: `Custom ${boxDesignLabel}`,
      category: 'gifts',
      categoryLabel: 'Custom Gift Box',
      shortDescription: `${selectedList.length} bespoke selections`,
      description: 'Customer-configured Magic Dabba Gift Box',
      images: [BRAND_IMAGES.gifts],
      visualType: 'gift-box',
      accentHex: '#981B27',
      priceInr: totalPriceInr,
      packSizes: [{ label: boxDesignLabel, priceInr: totalPriceInr }],
      stock: null,
      ingredients: null,
      allergens: null,
      shelfLife: null,
      storageInstructions: null,
      isAvailable: true,
      featured: true,
    };

    addToCart(customProduct, boxDesignLabel, 1, totalPriceInr, undefined, {
      boxDesign: boxDesignLabel,
      contents: selectedList.map((s) => ({ name: s.product.name, quantity: s.quantity })),
      personalMessage,
    });
    setCartOpen(true);
  };

  return (
    <div className="py-8 md:py-12 pb-20 bg-[#FFF8EB] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border-b border-[#B98750]/25 pb-6 sm:pb-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#981B27]">
              Interactive Gift-Box Studio
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#241A17] mt-1">
              Your Dabba. Your Magic.
            </h1>
            <p className="text-sm sm:text-base text-[#241A17]/75 mt-2 max-w-2xl">
              Choose your gift-box finish, pack it with traditional sweets, crispy savouries, and
              aromatic podis, add a personal note, and preview it live in 3D.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/gifts')}
            className="text-xs font-semibold text-[#981B27] hover:underline self-start md:self-auto"
          >
            View Pre-Curated Festive Sets &rarr;
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: Live 3D Box + Summary */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
            <GiftBox3DPreview boxDesign={boxDesign} selectedItems={selectedList} />

            {/* Selected Contents Summary */}
            <div className="rounded-2xl bg-[#FFF0D1]/65 border border-[#B98750]/35 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold text-[#981B27]">
                  Dabba Contents
                </h2>
                <span className="text-sm font-bold tabular-nums text-[#241A17]">
                  {totalPriceInr !== null
                    ? `₹${totalPriceInr.toLocaleString('en-IN')}`
                    : 'Enquire for Quote'}
                </span>
              </div>

              {selectedList.length === 0 ? (
                <p className="text-sm text-[#241A17]/70">
                  Select at least one sweet, savoury, or podi from the right panel to pack your box.
                </p>
              ) : (
                <ul className="space-y-2 max-h-48 overflow-y-auto custom-scroll pr-1">
                  {selectedList.map(({ product, quantity }) => (
                    <li
                      key={product.id}
                      className="flex items-center justify-between gap-2 text-sm py-1.5 border-b border-[#B98750]/20 last:border-0"
                    >
                      <span className="truncate font-medium text-[#241A17]">
                        {product.name}{' '}
                        <span className="text-xs text-[#241A17]/60">× {quantity}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setItemQty(product.id, 0)}
                        aria-label={`Remove ${product.name}`}
                        className="text-[#241A17]/50 hover:text-[#981B27]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <div>
                <label
                  htmlFor="gift-card-msg"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#241A17]/70 mb-1.5"
                >
                  Personalised Gift Card Message
                </label>
                <textarea
                  id="gift-card-msg"
                  rows={2}
                  value={personalMessage}
                  onChange={(e) => setPersonalMessage(e.target.value)}
                  placeholder="Write a warm note for your recipient..."
                  className="w-full rounded-xl border border-[#B98750]/40 bg-[#FFF8EB] p-3 text-sm focus:outline-2 focus:outline-[#981B27]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={selectedList.length === 0}
                  onClick={handleAddBoxToCart}
                  className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#981B27] text-[#FFF8EB] text-xs font-semibold hover:bg-[#65151D] disabled:opacity-50 transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add Box to Cart</span>
                </button>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#FFC83D] text-[#65151D] text-xs font-bold hover:bg-[#f2ba2c] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Enquire on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right: Step-by-Step Builder Controls */}
          <div className="lg:col-span-7 space-y-8">
            {/* Step 1: Choose Box Design */}
            <div className="space-y-3">
              <h2 className="font-display text-2xl font-bold text-[#241A17]">
                1. Choose Gift-Box Design
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {boxOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setBoxDesign(opt.id)}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      boxDesign === opt.id
                        ? 'bg-[#981B27] text-[#FFF8EB] border-[#981B27] shadow-md'
                        : 'bg-[#FFF0D1]/55 text-[#241A17] border-[#B98750]/35 hover:border-[#981B27]'
                    }`}
                  >
                    <p className="font-display text-lg font-bold">{opt.label}</p>
                    <p
                      className={`text-xs mt-1 ${
                        boxDesign === opt.id ? 'text-[#FFF0D1]/85' : 'text-[#241A17]/70'
                      }`}
                    >
                      {opt.detail}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Select Delicacies */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold text-[#241A17]">
                  2. Fill With Homemade Delights
                </h2>
                <div className="flex items-center gap-1 bg-[#FFF0D1] p-1 rounded-xl border border-[#B98750]/30 overflow-x-auto no-scrollbar max-w-full">
                  {(
                    [
                      { id: 'sweets', label: 'Sweets (17)' },
                      { id: 'savouries', label: 'Savouries (8)' },
                      { id: 'podis', label: 'Podis (7)' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveTab(t.id)}
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        activeTab === t.id
                          ? 'bg-[#981B27] text-[#FFF8EB]'
                          : 'text-[#241A17] hover:bg-[#FFC83D]/35'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {tabProducts.map((item) => {
                  const qty = selectedMap[item.id] || 0;
                  return (
                    <div
                      key={item.id}
                      className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                        qty > 0
                          ? 'bg-[#FFF0D1] border-[#981B27]'
                          : 'bg-[#FFF8EB] border-[#B98750]/30'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="font-display text-lg font-semibold text-[#241A17] truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#241A17]/65 tabular-nums">
                          {typeof item.priceInr === 'number' && item.priceInr > 0
                            ? `₹${item.priceInr.toLocaleString('en-IN')}`
                            : 'Price on Enquiry'}
                        </p>
                      </div>

                      <div className="inline-flex items-center border border-[#B98750]/45 rounded-lg bg-[#FFF8EB] shrink-0">
                        <button
                          type="button"
                          onClick={() => setItemQty(item.id, qty - 1)}
                          aria-label={`Remove one ${item.name}`}
                          className="min-w-[38px] min-h-[40px] inline-flex items-center justify-center hover:text-[#981B27]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2 text-xs font-bold tabular-nums min-w-[22px] text-center">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setItemQty(item.id, qty + 1)}
                          aria-label={`Add one ${item.name}`}
                          className="min-w-[38px] min-h-[40px] inline-flex items-center justify-center hover:text-[#981B27]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
