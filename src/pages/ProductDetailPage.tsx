import { useEffect, useState, type MouseEvent } from 'react';
import {
  ArrowLeft,
  Heart,
  ShoppingBag,
  MessageCircle,
  Phone,
  Plus,
  Minus,
  Box,
  Image as ImageIcon,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { buildProductWhatsAppUrl, CONTACT_CONFIG } from '../config/contact';
import { Product3DViewer } from '../three/Product3DViewer';
import { ProductArt } from '../components/ProductArt';
import { ProductCard } from '../components/ProductCard';

interface ProductDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export function ProductDetailPage({ slug, onNavigate }: ProductDetailPageProps) {
  const products = useStore((s) => s.products);
  const addToCart = useStore((s) => s.addToCart);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const wishlistIds = useStore((s) => s.wishlistIds);

  const product = products.find((p) => p.slug === slug);
  const [viewMode, setViewMode] = useState<'3d' | 'photo'>('3d');
  const [packIdx, setPackIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setPackIdx(0);
    setQuantity(1);
    setViewMode('3d');
  }, [slug]);

  if (!product) {
    return (
      <div className="py-16 max-w-4xl mx-auto px-4 text-center">
        <h1 className="font-display text-4xl font-bold text-[#981B27]">Product Not Found</h1>
        <p className="text-sm text-[#241A17]/75 mt-2">
          The requested item could not be found in our current catalog.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/shop')}
          className="mt-6 px-6 py-3 rounded-xl bg-[#981B27] text-[#FFF8EB] text-sm font-semibold"
        >
          Browse All Products
        </button>
      </div>
    );
  }

  const isSaved = wishlistIds.includes(product.id);
  const activePack = product.packSizes[packIdx] || {
    label: 'Enquire for Pack Sizes',
    priceInr: product.priceInr,
  };
  const effectivePrice = activePack.priceInr ?? product.priceInr;

  const whatsappUrl = buildProductWhatsAppUrl({
    productName: product.name,
    packSize: activePack.label,
    quantity,
    priceInr: effectivePrice,
  });

  const related = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 3);

  const handleAdd = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    addToCart(product, activePack.label, quantity, effectivePrice, rect);
  };

  const handleBuyNow = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    addToCart(product, activePack.label, quantity, effectivePrice, rect);
    onNavigate('/checkout');
  };

  return (
    <div className="pt-6 md:pt-10 pb-28 md:pb-20 bg-[#FFF8EB] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Breadcrumb */}
        <button
          type="button"
          onClick={() => onNavigate(`/${product.category}`)}
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#981B27] hover:text-[#65151D] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to {product.categoryLabel}</span>
        </button>

        {/* Contiguous PDP Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: 3D Packaging & Photo Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-full sm:w-auto flex p-1 rounded-xl bg-[#FFF0D1] border border-[#B98750]/30">
                <button
                  type="button"
                  onClick={() => setViewMode('3d')}
                  className={`flex-1 sm:flex-initial min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    viewMode === '3d'
                      ? 'bg-[#981B27] text-[#FFF8EB]'
                      : 'text-[#241A17] hover:bg-[#FFC83D]/30'
                  }`}
                >
                  <Box className="w-3.5 h-3.5" />
                  <span>3D Packaging Viewer</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('photo')}
                  className={`flex-1 sm:flex-initial min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    viewMode === 'photo'
                      ? 'bg-[#981B27] text-[#FFF8EB]'
                      : 'text-[#241A17] hover:bg-[#FFC83D]/30'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Studio Photography</span>
                </button>
              </div>
            </div>

            {viewMode === '3d' ? (
              <Product3DViewer product={product} />
            ) : (
              <div className="rounded-2xl overflow-hidden border border-[#B98750]/35 aspect-[4/3]">
                <ProductArt product={product} className="w-full h-full" />
              </div>
            )}
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="lg:col-span-6 space-y-6">
            <div className="border-b border-[#B98750]/25 pb-5">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#981B27]">
                  {product.categoryLabel}
                </span>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#241A17] hover:text-[#981B27]"
                >
                  <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#981B27] text-[#981B27]' : ''}`} />
                  <span>{isSaved ? 'Saved in Wishlist' : 'Save to Wishlist'}</span>
                </button>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#241A17] mt-2">
                {product.name}
              </h1>

              <p className="mt-3 text-2xl font-bold tabular-nums text-[#981B27]">
                {typeof effectivePrice === 'number' && effectivePrice > 0
                  ? `₹${effectivePrice.toLocaleString('en-IN')}`
                  : 'Price Confirmed on Enquiry'}
              </p>

              <p className="mt-4 text-base text-[#241A17]/80 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Pack Sizes & Quantity */}
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#241A17]/70 mb-2">
                  Available Pack Sizes
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.packSizes.map((pack, idx) => (
                    <button
                      key={pack.label}
                      type="button"
                      onClick={() => setPackIdx(idx)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                        packIdx === idx
                          ? 'bg-[#981B27] text-[#FFF8EB] border-[#981B27]'
                          : 'bg-[#FFF0D1] text-[#241A17] border-[#B98750]/40 hover:border-[#981B27]'
                      }`}
                    >
                      {pack.label}
                      {typeof pack.priceInr === 'number' && pack.priceInr > 0
                        ? ` · ₹${pack.priceInr}`
                        : ''}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#241A17]/70">
                  Quantity
                </span>
                <div className="inline-flex items-center border border-[#B98750]/40 rounded-xl bg-[#FFF0D1]/60">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-2.5 hover:text-[#981B27]"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 text-sm font-bold tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="p-2.5 hover:text-[#981B27]"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Primary Purchase & Contact Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={handleAdd}
                className="inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#981B27] text-[#FFF8EB] text-sm font-semibold hover:bg-[#65151D] transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Cart</span>
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                className="py-3.5 px-5 rounded-xl border border-[#981B27] text-[#981B27] text-sm font-semibold hover:bg-[#981B27] hover:text-[#FFF8EB] transition-colors"
              >
                Buy Now
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#FFC83D] text-[#65151D] text-sm font-bold hover:bg-[#f2ba2c] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Order on WhatsApp</span>
              </a>

              <a
                href={CONTACT_CONFIG.telUri}
                className="inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#FFF0D1] border border-[#B98750]/45 text-[#241A17] text-sm font-semibold hover:bg-[#FFC83D]/35 transition-colors"
              >
                <Phone className="w-4 h-4 text-[#981B27]" />
                <span>Call to Order</span>
              </a>
            </div>

            {/* Verified Culinary & Storage Metadata (never fabricated) */}
            <div className="rounded-2xl bg-[#FFF0D1]/50 border border-[#B98750]/25 p-5 space-y-3 text-sm">
              <h2 className="font-display text-xl font-bold text-[#981B27]">
                Product Specifications
              </h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                <div>
                  <dt className="font-semibold text-[#241A17]/70">Ingredients</dt>
                  <dd className="text-[#241A17] mt-0.5">
                    {product.ingredients || 'Confirmed per fresh batch upon enquiry'}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#241A17]/70">Allergen Information</dt>
                  <dd className="text-[#241A17] mt-0.5">
                    {product.allergens || 'Please enquire for specific allergen disclosures'}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#241A17]/70">Shelf Life</dt>
                  <dd className="text-[#241A17] mt-0.5">
                    {product.shelfLife || 'Batch-specific shelf life shared on label & enquiry'}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#241A17]/70">Storage Information</dt>
                  <dd className="text-[#241A17] mt-0.5">
                    {product.storageInstructions || 'Store in a cool, dry airtight container'}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-20 pt-12 border-t border-[#B98750]/25">
            <h2 className="font-display text-3xl font-bold text-[#241A17] mb-8">
              More from {product.categoryLabel}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {related.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  onOpenDetail={(s) => onNavigate(`/product/${s}`)}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile Sticky Quick-Action Bar (compact <=15% viewport height) */}
      <div
        className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-[#FFF8EB]/95 backdrop-blur-sm border-t border-[#B98750]/35 px-4 py-2.5 flex items-center gap-2 shadow-[0_-8px_20px_rgba(36,26,23,0.08)]"
        style={{ paddingBottom: 'max(0.625rem, env(safe-area-inset-bottom, 0px))' }}
      >
        <button
          type="button"
          onClick={handleAdd}
          className="flex-1 min-h-[44px] py-2.5 px-3 rounded-xl bg-[#981B27] text-[#FFF8EB] text-xs font-semibold"
        >
          Add to Cart
        </button>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] inline-flex items-center justify-center py-2.5 px-4 rounded-xl bg-[#FFC83D] text-[#65151D] text-xs font-bold"
        >
          WhatsApp
        </a>
      </div>
    </div>
  );
}
