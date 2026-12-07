import { useEffect, useState } from 'react';
import {
  Search,
  Heart,
  User,
  ShoppingBag,
  Menu,
  X,
  Phone,
  MessageCircle,
  ChevronDown,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BRAND_IMAGES } from '../data/catalogSeed';
import { buildWhatsAppUrl, CONTACT_CONFIG } from '../config/contact';
import { useStore } from '../store/useStore';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export function Navbar({ currentPath, onNavigate }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const cartCount = useStore((s) => s.cart.reduce((acc, item) => acc + item.quantity, 0));
  const wishlistCount = useStore((s) => s.wishlistIds.length);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const setSearchOpen = useStore((s) => s.setSearchOpen);
  const banners = useStore((s) => s.banners);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const navItems = [
    { label: 'Home', path: '/' },
    { label: 'Shop All', path: '/shop', hasMega: true },
    { label: 'Sweets', path: '/sweets' },
    { label: 'Savouries', path: '/savouries' },
    { label: 'Podis', path: '/podis' },
    { label: 'Gift Hampers', path: '/gifts' },
    { label: 'Our Story', path: '/our-story' },
  ];

  const activeBanner = banners.find((b) => b.active);

  const handleLink = (path: string) => {
    setMegaOpen(false);
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <>
      <header className="sticky top-0 inset-x-0 z-40">
        {/* Optional slim promotional announcement */}
        {activeBanner && !bannerDismissed && (
          <div className="bg-[#65151D] text-[#FFF0D1] text-[11px] sm:text-xs py-1 px-3 sm:px-4 flex items-center justify-between gap-2 border-b border-[#FFC83D]/20">
            <span className="truncate mx-auto font-medium tracking-wide">
              {activeBanner.text}
            </span>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label="Dismiss announcement"
              className="text-[#FFF0D1]/80 hover:text-[#FFC83D] shrink-0 p-1 rounded"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div
          className={`transition-all duration-300 ${
            scrolled || currentPath !== '/'
              ? 'bg-[#FFF8EB]/95 backdrop-blur-sm shadow-[0_6px_28px_rgba(36,26,23,0.08)] border-b border-[#B98750]/25'
              : 'bg-[#FFF8EB]/92 backdrop-blur-sm border-b border-[#B98750]/15'
          }`}
        >
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between gap-2 sm:gap-4 lg:gap-8">
            {/* Zone 1: Brand Logo & Wordmark */}
            <button
              type="button"
              onClick={() => handleLink('/')}
              className="flex items-center gap-2 sm:gap-2.5 shrink-0 text-left group focus-visible:outline-2 focus-visible:outline-[#981B27] rounded-lg min-w-0"
            >
              <img
                src={BRAND_IMAGES.logo}
                alt="The Magic Dabba"
                className="w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11 rounded-full object-cover border border-[#981B27]/30 shadow-sm group-hover:scale-105 transition-transform shrink-0"
              />
              <span className="font-display text-base sm:text-lg md:text-xl font-bold tracking-wide text-[#981B27] whitespace-nowrap">
                THE MAGIC DABBA
              </span>
            </button>

            {/* Zone 2: Single-line Desktop Navigation */}
            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#241A17]"
            >
              {navItems.map((item) => {
                const isActive = currentPath === item.path;
                return (
                  <div
                    key={item.path}
                    className="relative"
                    onMouseEnter={() => item.hasMega && setMegaOpen(true)}
                    onMouseLeave={() => item.hasMega && setMegaOpen(false)}
                  >
                    <button
                      type="button"
                      onClick={() => handleLink(item.path)}
                      className={`relative py-1.5 inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#981B27] ${
                        isActive ? 'text-[#981B27] font-semibold' : ''
                      }`}
                    >
                      <span>{item.label}</span>
                      {item.hasMega && <ChevronDown className="w-3.5 h-3.5 opacity-70" />}
                      <span
                        className={`absolute left-0 right-0 bottom-0 h-0.5 bg-[#981B27] transition-transform duration-200 origin-left ${
                          isActive ? 'scale-x-100' : 'scale-x-0'
                        }`}
                      />
                    </button>

                    {/* Mega Menu for Shop All */}
                    {item.hasMega && (
                      <AnimatePresence>
                        {megaOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 8 }}
                            transition={{ duration: 0.18 }}
                            className="absolute left-1/2 -translate-x-1/2 top-full pt-3 w-[640px] z-50"
                          >
                            <div className="rounded-2xl bg-[#FFF8EB] border border-[#B98750]/35 shadow-2xl p-6 grid grid-cols-3 gap-5">
                              <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#981B27] mb-3">
                                  Collections
                                </p>
                                <ul className="space-y-2 text-sm">
                                  <li>
                                    <button
                                      type="button"
                                      onClick={() => handleLink('/sweets')}
                                      className="hover:text-[#981B27] transition-colors"
                                    >
                                      Traditional Sweets (17)
                                    </button>
                                  </li>
                                  <li>
                                    <button
                                      type="button"
                                      onClick={() => handleLink('/savouries')}
                                      className="hover:text-[#981B27] transition-colors"
                                    >
                                      Crispy Savouries (8)
                                    </button>
                                  </li>
                                  <li>
                                    <button
                                      type="button"
                                      onClick={() => handleLink('/podis')}
                                      className="hover:text-[#981B27] transition-colors"
                                    >
                                      Authentic Podis (7)
                                    </button>
                                  </li>
                                  <li>
                                    <button
                                      type="button"
                                      onClick={() => handleLink('/gifts')}
                                      className="hover:text-[#981B27] transition-colors"
                                    >
                                      Festive Gift Sets
                                    </button>
                                  </li>
                                </ul>
                              </div>

                              <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#981B27] mb-3">
                                  Bespoke Experiences
                                </p>
                                <ul className="space-y-2 text-sm">
                                  <li>
                                    <button
                                      type="button"
                                      onClick={() => handleLink('/build-your-dabba')}
                                      className="hover:text-[#981B27] font-medium transition-colors"
                                    >
                                      Build Your Own Dabba
                                    </button>
                                  </li>
                                  <li>
                                    <button
                                      type="button"
                                      onClick={() => handleLink('/sustainable-packaging')}
                                      className="hover:text-[#981B27] transition-colors"
                                    >
                                      Sustainable Packaging
                                    </button>
                                  </li>
                                  <li>
                                    <button
                                      type="button"
                                      onClick={() => handleLink('/contact')}
                                      className="hover:text-[#981B27] transition-colors"
                                    >
                                      Bulk & Corporate Orders
                                    </button>
                                  </li>
                                </ul>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleLink('/build-your-dabba')}
                                className="group text-left rounded-xl overflow-hidden border border-[#B98750]/30 bg-[#FFF0D1]"
                              >
                                <img
                                  src={BRAND_IMAGES.gifts}
                                  alt="Festive Magic Dabba Gift Hamper"
                                  referrerPolicy="no-referrer"
                                  className="w-full h-24 object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                                <div className="p-2.5">
                                  <p className="font-display text-base font-semibold text-[#981B27]">
                                    Your Dabba. Your Magic.
                                  </p>
                                  <p className="text-xs text-[#241A17]/75">
                                    Customise in 3D &rarr;
                                  </p>
                                </div>
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    )}
                  </div>
                );
              })}
            </nav>

            {/* Zone 3: Utility & Primary Actions */}
            <div className="flex items-center gap-0.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search products"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-[#241A17] hover:bg-[#FFC83D]/30 hover:text-[#981B27] transition-colors"
              >
                <Search className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => handleLink('/wishlist')}
                aria-label={`Wishlist (${wishlistCount})`}
                className="relative min-w-[44px] min-h-[44px] items-center justify-center rounded-lg text-[#241A17] hover:bg-[#FFC83D]/30 hover:text-[#981B27] transition-colors hidden sm:inline-flex"
              >
                <Heart className="w-5 h-5" />
                {wishlistCount > 0 && (
                  <span className="absolute top-1.5 right-1 text-[10px] font-bold tabular-nums leading-none bg-[#981B27] text-[#FFF8EB] rounded-full px-1 py-0.5">
                    {wishlistCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleLink('/account')}
                aria-label="Customer account"
                className="min-w-[44px] min-h-[44px] items-center justify-center rounded-lg text-[#241A17] hover:bg-[#FFC83D]/30 hover:text-[#981B27] transition-colors hidden sm:inline-flex"
              >
                <User className="w-5 h-5" />
              </button>

              <button
                type="button"
                id="navbar-cart-button"
                onClick={() => setCartOpen(true)}
                aria-label={`Shopping cart (${cartCount} items)`}
                className="relative min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-[#241A17] hover:bg-[#FFC83D]/30 hover:text-[#981B27] transition-colors"
              >
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute top-1.5 right-1 text-[10px] font-bold tabular-nums leading-none bg-[#981B27] text-[#FFF8EB] rounded-full px-1.5 py-0.5">
                    {cartCount}
                  </span>
                )}
              </button>

              <a
                href={buildWhatsAppUrl(CONTACT_CONFIG.defaultWhatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Order on WhatsApp"
                className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#981B27] text-[#FFF8EB] text-xs font-semibold hover:bg-[#65151D] transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
                className="lg:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-[#241A17] hover:bg-[#FFC83D]/30"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Full-Screen Animated Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-label="Mobile navigation menu"
            className="fixed inset-0 z-50 bg-[#65151D] text-[#FFF0D1] flex flex-col justify-between p-5 sm:p-6 overflow-y-auto"
            style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom, 0px))' }}
          >
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-[#FFC83D]/20">
                <div className="flex items-center gap-3">
                  <img
                    src={BRAND_IMAGES.logo}
                    alt="The Magic Dabba"
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <span className="font-display text-xl font-bold text-[#FFC83D]">
                    THE MAGIC DABBA
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-[#FFF0D1] hover:bg-white/10"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-1.5">
                {[
                  { label: 'Home', path: '/' },
                  { label: 'Shop All (32+ Items)', path: '/shop' },
                  { label: 'Traditional Sweets', path: '/sweets' },
                  { label: 'Crispy Savouries', path: '/savouries' },
                  { label: 'Authentic Podis', path: '/podis' },
                  { label: 'Festive Gift Sets', path: '/gifts' },
                  { label: 'Build Your Own Dabba', path: '/build-your-dabba' },
                  { label: 'Our Story', path: '/our-story' },
                  { label: 'Sustainable Packaging', path: '/sustainable-packaging' },
                  { label: `Wishlist (${wishlistCount})`, path: '/wishlist' },
                  { label: 'Account & Orders', path: '/account' },
                  { label: 'Contact Us', path: '/contact' },
                ].map((item) => {
                  const active = currentPath === item.path;
                  return (
                    <button
                      key={item.path}
                      type="button"
                      onClick={() => handleLink(item.path)}
                      className={`block w-full text-left font-display text-2xl font-semibold py-2 px-2 rounded-lg transition-colors ${
                        active ? 'text-[#FFC83D] bg-white/10' : 'text-[#FFF0D1] hover:text-[#FFC83D]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-5 mt-5 border-t border-[#FFC83D]/20 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href={buildWhatsAppUrl(CONTACT_CONFIG.defaultWhatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 min-h-[46px] py-3 px-4 rounded-xl bg-[#FFC83D] text-[#65151D] font-semibold text-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Us</span>
              </a>
              <a
                href={CONTACT_CONFIG.telUri}
                className="flex items-center justify-center gap-2 min-h-[46px] py-3 px-4 rounded-xl border border-[#FFC83D]/60 text-[#FFF0D1] font-semibold text-sm"
              >
                <Phone className="w-4 h-4" />
                <span>Call Now · {CONTACT_CONFIG.displayPhone}</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
