import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, X } from 'lucide-react';
import { useStore } from './store/useStore';
import { CinematicIntro } from './components/CinematicIntro';
import { Navbar } from './components/Navbar';
import { CartDrawer } from './components/CartDrawer';
import { SearchModal } from './components/SearchModal';
import { FloatingContactWidget } from './components/FloatingContactWidget';
import { BackToTopButton } from './components/BackToTopButton';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { BuildDabbaPage } from './pages/BuildDabbaPage';
import { OurStoryPage, SustainablePackagingPage } from './pages/StoryAndPackagingPages';
import { ContactPage } from './pages/ContactPage';
import { CartPage, CheckoutPage } from './pages/CheckoutAndCartPages';
import { AccountPage, OrderHistoryPage, WishlistPage } from './pages/AccountWishlistOrdersPages';
import { FaqPage, PolicyPage } from './pages/InfoAndPolicyPages';
import { AdminCatalogPage } from './pages/AdminCatalogPage';

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname || '/' : '/'
  );
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return false;
    const seen = sessionStorage.getItem('tmd_intro_seen');
    return !seen && window.location.pathname === '/';
  });

  const fetchCatalog = useStore((s) => s.fetchCatalog);
  const toasts = useStore((s) => s.toasts);
  const dismissToast = useStore((s) => s.dismissToast);
  const flyingDot = useStore((s) => s.flyingDot);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleNavigate = useCallback((path: string) => {
    if (path !== window.location.pathname) {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleIntroComplete = useCallback(() => {
    sessionStorage.setItem('tmd_intro_seen', '1');
    setShowIntro(false);
  }, []);

  // Compute flying dot destination near navbar cart icon
  const cartBtn = typeof document !== 'undefined' ? document.getElementById('navbar-cart-button') : null;
  const cartRect = cartBtn?.getBoundingClientRect();

  const renderPage = () => {
    if (currentPath === '/') return <HomePage onNavigate={handleNavigate} />;
    if (currentPath === '/shop') return <CatalogPage initialCategory="all" onNavigate={handleNavigate} />;
    if (currentPath === '/sweets') return <CatalogPage initialCategory="sweets" onNavigate={handleNavigate} />;
    if (currentPath === '/savouries') return <CatalogPage initialCategory="savouries" onNavigate={handleNavigate} />;
    if (currentPath === '/podis') return <CatalogPage initialCategory="podis" onNavigate={handleNavigate} />;
    if (currentPath === '/gifts') return <CatalogPage initialCategory="gifts" onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/product/')) {
      const slug = currentPath.replace('/product/', '').split('/')[0];
      return <ProductDetailPage slug={slug} onNavigate={handleNavigate} />;
    }
    if (currentPath === '/build-your-dabba') return <BuildDabbaPage onNavigate={handleNavigate} />;
    if (currentPath === '/our-story') return <OurStoryPage onNavigate={handleNavigate} />;
    if (currentPath === '/sustainable-packaging') return <SustainablePackagingPage onNavigate={handleNavigate} />;
    if (currentPath === '/contact') return <ContactPage />;
    if (currentPath === '/cart') return <CartPage onNavigate={handleNavigate} />;
    if (currentPath === '/checkout') return <CheckoutPage onNavigate={handleNavigate} />;
    if (currentPath === '/account') return <AccountPage onNavigate={handleNavigate} />;
    if (currentPath === '/wishlist') return <WishlistPage onNavigate={handleNavigate} />;
    if (currentPath === '/orders') return <OrderHistoryPage onNavigate={handleNavigate} />;
    if (currentPath === '/faq') return <FaqPage />;
    if (currentPath === '/shipping-policy') return <PolicyPage type="shipping" />;
    if (currentPath === '/returns-refunds') return <PolicyPage type="returns" />;
    if (currentPath === '/privacy-policy') return <PolicyPage type="privacy" />;
    if (currentPath === '/terms-conditions') return <PolicyPage type="terms" />;
    if (currentPath === '/admin') return <AdminCatalogPage />;

    return <HomePage onNavigate={handleNavigate} />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8EB] text-[#241A17] overflow-x-clip">
      {showIntro && <CinematicIntro onComplete={handleIntroComplete} />}

      <Navbar currentPath={currentPath} onNavigate={handleNavigate} />

      <main className="flex-1">{renderPage()}</main>

      <Footer onNavigate={handleNavigate} />

      <CartDrawer onNavigate={handleNavigate} />
      <SearchModal onNavigate={handleNavigate} />
      <FloatingContactWidget offsetForStickyBar={currentPath.startsWith('/product/')} />
      <BackToTopButton offsetForStickyBar={currentPath.startsWith('/product/')} />

      {/* Miniature flying product thumbnail toward cart icon */}
      <AnimatePresence>
        {flyingDot && cartRect && (
          <motion.img
            src={flyingDot.image}
            alt=""
            initial={{
              position: 'fixed',
              left: flyingDot.x - 20,
              top: flyingDot.y - 20,
              width: 40,
              height: 40,
              opacity: 1,
              scale: 1,
              zIndex: 60,
              borderRadius: '9999px',
              objectFit: 'cover',
              pointerEvents: 'none',
            }}
            animate={{
              left: cartRect.left + cartRect.width / 2 - 12,
              top: cartRect.top + cartRect.height / 2 - 12,
              width: 22,
              height: 22,
              opacity: 0.25,
              scale: 0.6,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
            className="border-2 border-[#FFC83D] shadow-lg"
          />
        )}
      </AnimatePresence>

      {/* Confirmation Toasts */}
      <div className="fixed top-20 right-3 left-3 sm:left-auto sm:right-4 sm:max-w-xs z-50 space-y-2 pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              className="pointer-events-auto rounded-xl bg-[#65151D] text-[#FFF8EB] border border-[#FFC83D]/50 shadow-xl px-4 py-3 flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 text-[#FFC83D] shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold">{toast.title}</p>
                {toast.subtitle && (
                  <p className="text-[11px] text-[#FFF0D1]/80 mt-0.5">{toast.subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="p-1 text-[#FFF0D1]/70 hover:text-white shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
