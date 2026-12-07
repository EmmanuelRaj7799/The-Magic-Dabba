import { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from '../store/useStore';

interface SearchModalProps {
  onNavigate: (path: string) => void;
}

export function SearchModal({ onNavigate }: SearchModalProps) {
  const isOpen = useStore((s) => s.isSearchOpen);
  const setSearchOpen = useStore((s) => s.setSearchOpen);
  const products = useStore((s) => s.products);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, setSearchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.filter((p) => p.featured).slice(0, 6);
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q)
      )
      .slice(0, 10);
  }, [products, query]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 px-3 sm:px-4"
          role="dialog"
          aria-label="Search The Magic Dabba catalog"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSearchOpen(false)}
            className="fixed inset-0 bg-[#241A17]/60"
          />

          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="relative z-10 w-full max-w-2xl rounded-2xl bg-[#FFF8EB] border border-[#B98750]/40 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-2.5 sm:gap-3 px-4 sm:px-5 py-3.5 border-b border-[#B98750]/25">
              <Search className="w-5 h-5 text-[#981B27] shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search laddus, muruku, podis..."
                className="flex-1 min-w-0 bg-transparent text-base text-[#241A17] placeholder:text-[#241A17]/45 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg hover:bg-[#FFF0D1] shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-[65vh] sm:max-h-96 overflow-y-auto custom-scroll p-3 sm:p-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#241A17]/55 px-2">
                {query.trim() ? `Matches (${results.length})` : 'Signature Favourites'}
              </p>
              {results.length === 0 ? (
                <p className="text-sm text-[#241A17]/70 p-4">
                  No delicacies matched "{query}". Try Besan Laddu, Muruku, or Idly Podi.
                </p>
              ) : (
                results.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      onNavigate(`/product/${item.slug}`);
                    }}
                    className="w-full flex items-center gap-3.5 p-2.5 rounded-xl hover:bg-[#FFF0D1] transition-colors text-left"
                  >
                    <img
                      src={item.images[0]}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-lg object-cover shrink-0 border border-[#B98750]/25"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-display text-lg font-semibold text-[#241A17] truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#241A17]/65 truncate">
                        {item.categoryLabel} · {item.shortDescription}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
