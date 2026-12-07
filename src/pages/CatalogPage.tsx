import { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, MessageCircle } from 'lucide-react';
import type { ProductCategory } from '../types/commerce';
import { useStore } from '../store/useStore';
import { ProductCard } from '../components/ProductCard';
import { buildWhatsAppUrl, CONTACT_CONFIG } from '../config/contact';

interface CatalogPageProps {
  initialCategory?: ProductCategory | 'all';
  onNavigate: (path: string) => void;
}

export function CatalogPage({ initialCategory = 'all', onNavigate }: CatalogPageProps) {
  const products = useStore((s) => s.products);
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'all'>(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'name-asc' | 'price-asc' | 'price-desc'>('featured');

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  const activeCat = selectedCategory;

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (activeCat !== 'all' && p.category !== activeCat) return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q)
        );
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'price-asc') return (a.priceInr ?? 999999) - (b.priceInr ?? 999999);
      if (sortBy === 'price-desc') return (b.priceInr ?? -1) - (a.priceInr ?? -1);
      return Number(b.featured) - Number(a.featured);
    });
  }, [products, activeCat, searchQuery, sortBy]);

  const headings: Record<ProductCategory | 'all', { title: string; subtitle: string }> = {
    all: {
      title: 'Complete Homemade Collection',
      subtitle: 'All 32 traditional sweets, crispy savouries, authentic podis, and festive gift concepts.',
    },
    sweets: {
      title: 'Traditional Sweets',
      subtitle: 'All 17 handcrafted laddus, chikkis, Mysore Pak, Ariselu, Sunnundalu, and heritage confections.',
    },
    savouries: {
      title: 'Crispy Savouries',
      subtitle: 'All 8 crunchy hand-spun murukus, chegodilu rings, pappu chekkalu, and mixtures.',
    },
    podis: {
      title: 'Authentic Podis',
      subtitle: 'All 7 roasted South Indian lentil, sesame, curry leaf, and spice powders.',
    },
    gifts: {
      title: 'Festive Gift Sets',
      subtitle: 'Configurable kraft-paper hampers and bespoke celebration assortments.',
    },
  };

  const tabs: { id: ProductCategory | 'all'; label: string; route: string }[] = [
    { id: 'all', label: `All (${products.length})`, route: '/shop' },
    {
      id: 'sweets',
      label: `Traditional Sweets (${products.filter((p) => p.category === 'sweets').length})`,
      route: '/sweets',
    },
    {
      id: 'savouries',
      label: `Crispy Savouries (${products.filter((p) => p.category === 'savouries').length})`,
      route: '/savouries',
    },
    {
      id: 'podis',
      label: `Authentic Podis (${products.filter((p) => p.category === 'podis').length})`,
      route: '/podis',
    },
    {
      id: 'gifts',
      label: `Festive Gift Sets (${products.filter((p) => p.category === 'gifts').length})`,
      route: '/gifts',
    },
  ];

  const meta = headings[activeCat];

  return (
    <div className="py-8 md:py-12 pb-20 bg-[#FFF8EB] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="border-b border-[#B98750]/25 pb-6 sm:pb-8 mb-6 sm:mb-8 flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#981B27]">
              The Magic Dabba Menu
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#241A17] mt-1">
              {meta.title}
            </h1>
            <p className="text-sm sm:text-base text-[#241A17]/75 mt-2 max-w-2xl">{meta.subtitle}</p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('/build-your-dabba')}
              className="min-h-[42px] px-4 py-2.5 rounded-xl bg-[#981B27] text-[#FFF8EB] text-xs font-semibold hover:bg-[#65151D] transition-colors whitespace-nowrap shrink-0"
            >
              Build Custom Gift Box
            </button>
            <a
              href={buildWhatsAppUrl(CONTACT_CONFIG.bulkOrderWhatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FFC83D] text-[#65151D] text-xs font-bold hover:bg-[#f2ba2c] transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Bulk Enquiry</span>
            </a>
          </div>
        </div>

        {/* Category Filter Tabs & Search / Sort Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8 sm:mb-10">
          <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 bg-[#FFF0D1] p-1.5 rounded-xl border border-[#B98750]/30 max-w-full">
            {tabs.map((tab) => {
              const selected = activeCat === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(tab.id);
                    onNavigate(tab.route);
                  }}
                  className={`min-h-[38px] px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    selected
                      ? 'bg-[#981B27] text-[#FFF8EB] shadow-sm'
                      : 'text-[#241A17] hover:bg-[#FFC83D]/35'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#241A17]/50" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by product name..."
                className="w-full min-h-[42px] pl-9 pr-3 py-2.5 rounded-xl border border-[#B98750]/40 bg-[#FFF0D1]/40 text-sm focus:outline-2 focus:outline-[#981B27]"
              />
            </div>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#981B27] shrink-0" />
              <select
                aria-label="Sort products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="flex-1 sm:flex-initial min-h-[42px] py-2.5 px-3 rounded-xl border border-[#B98750]/40 bg-[#FFF0D1]/40 text-sm font-medium focus:outline-2 focus:outline-[#981B27]"
              >
                <option value="featured">Featured First</option>
                <option value="name-asc">Name: A to Z</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#B98750]/30 bg-[#FFF0D1]/45 p-12 text-center">
            <p className="font-display text-2xl font-bold text-[#981B27]">
              No items matched your search
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                onNavigate('/shop');
              }}
              className="mt-4 px-5 py-2.5 rounded-xl bg-[#981B27] text-[#FFF8EB] text-xs font-semibold"
            >
              Show All Products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpenDetail={(slug) => onNavigate(`/product/${slug}`)}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
