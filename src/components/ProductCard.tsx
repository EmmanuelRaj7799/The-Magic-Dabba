import { useEffect, useState, type MouseEvent } from 'react';
import { Heart, ShoppingBag, MessageCircle, Plus, Minus } from 'lucide-react';
import type { Product } from '../types/commerce';
import { buildProductWhatsAppUrl } from '../config/contact';
import { useStore } from '../store/useStore';
import { ProductArt } from './ProductArt';

interface ProductCardProps {
  product: Product;
  onOpenDetail: (slug: string) => void;
  onNavigate: (path: string) => void;
}

export function ProductCard({ product, onOpenDetail, onNavigate }: ProductCardProps) {
  const [selectedPackIdx, setSelectedPackIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedPackIdx(0);
    setQuantity(1);
  }, [product.id]);

  const addToCart = useStore((s) => s.addToCart);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const wishlistIds = useStore((s) => s.wishlistIds);
  const isSaved = wishlistIds.includes(product.id);

  const activePack = product.packSizes[selectedPackIdx] || {
    label: 'Enquire for Pack Sizes',
    priceInr: product.priceInr,
  };
  const effectivePrice = activePack.priceInr ?? product.priceInr;

  const handleAdd = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    addToCart(product, activePack.label, quantity, effectivePrice, rect);
  };

  const handleBuyNow = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    addToCart(product, activePack.label, quantity, effectivePrice, rect);
    onNavigate('/checkout');
  };

  const whatsappUrl = buildProductWhatsAppUrl({
    productName: product.name,
    packSize: activePack.label,
    quantity,
    priceInr: effectivePrice,
  });

  return (
    <article className="group flex flex-col rounded-2xl bg-[#FFF8EB] border border-[#B98750]/25 overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(152,27,39,0.1)] hover:border-[#FFC83D]">
      {/* Image Stage */}
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <button
          type="button"
          onClick={() => onOpenDetail(product.slug)}
          className="w-full h-full block text-left focus-visible:outline-2 focus-visible:outline-[#981B27]"
          aria-label={`View ${product.name} details`}
        >
          <ProductArt product={product} className="w-full h-full" />
        </button>

        {/* Wishlist Action */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute top-3 right-3 w-11 h-11 rounded-full flex items-center justify-center transition-colors shadow-sm ${
            isSaved
              ? 'bg-[#981B27] text-[#FFF8EB]'
              : 'bg-[#FFF8EB]/92 text-[#241A17] hover:bg-[#FFC83D]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Card Body */}
      <div className="flex-1 flex flex-col p-4 sm:p-5">
        {/* Zero-pill unboxed metadata */}
        <div className="flex items-center justify-between gap-2 text-xs text-[#241A17]/65 uppercase tracking-wider">
          <span>{product.categoryLabel}</span>
          {product.featured && (
            <span className="text-[#981B27] font-semibold">Signature</span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onOpenDetail(product.slug)}
          className="mt-1.5 text-left group-hover:text-[#981B27] transition-colors"
        >
          <h3 className="font-display text-2xl font-semibold text-[#241A17] leading-snug">
            {product.name}
          </h3>
        </button>

        <p className="mt-1.5 text-sm text-[#241A17]/75 line-clamp-2 leading-relaxed">
          {product.shortDescription}
        </p>

        {/* Pack Size & Price Row */}
        <div className="mt-auto pt-4">
          <div className="pt-3 border-t border-[#B98750]/20 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {product.packSizes.length > 1 ? (
                <div className="flex flex-wrap gap-1.5">
                  {product.packSizes.map((pack, idx) => (
                    <button
                      key={pack.label}
                      type="button"
                      onClick={() => setSelectedPackIdx(idx)}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                        selectedPackIdx === idx
                          ? 'bg-[#981B27] text-[#FFF8EB] border-[#981B27]'
                          : 'bg-[#FFF0D1]/70 text-[#241A17] border-[#B98750]/35 hover:border-[#981B27]'
                      }`}
                    >
                      {pack.label}
                    </button>
                  ))}
                </div>
              ) : (
                <span className="text-xs text-[#241A17]/70">{activePack.label}</span>
              )}

              <span className="text-base font-bold tabular-nums text-[#981B27]">
                {typeof effectivePrice === 'number' && effectivePrice > 0
                  ? `₹${effectivePrice.toLocaleString('en-IN')}`
                  : 'Price on Enquiry'}
              </span>
            </div>

            {/* Row 1: Quantity Stepper + Add to Cart */}
            <div className="flex items-center gap-2">
              <div
                className="inline-flex items-center border border-[#B98750]/40 rounded-lg bg-[#FFF0D1]/50 shrink-0"
                role="group"
                aria-label={`Quantity for ${product.name}`}
              >
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="min-w-[38px] min-h-[42px] inline-flex items-center justify-center text-[#241A17] hover:text-[#981B27]"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-2 text-xs font-semibold tabular-nums min-w-[24px] text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="min-w-[38px] min-h-[42px] inline-flex items-center justify-center text-[#241A17] hover:text-[#981B27]"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-[#981B27] text-[#FFF8EB] text-xs font-semibold hover:bg-[#65151D] transition-colors whitespace-nowrap"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Add to Cart</span>
              </button>
            </div>

            {/* Row 2: Buy Now & Direct WhatsApp */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleBuyNow}
                className="min-h-[42px] py-2 px-3 rounded-lg border border-[#981B27] text-[#981B27] text-xs font-semibold hover:bg-[#FFC83D] hover:border-[#FFC83D] hover:text-[#65151D] transition-colors whitespace-nowrap"
              >
                Buy Now
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[42px] inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg bg-[#FFF0D1] border border-[#B98750]/35 text-[#241A17] text-xs font-semibold hover:bg-[#FFC83D]/55 transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#1F7A3E] shrink-0" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
