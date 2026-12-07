import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  MessageCircle,
  Phone,
  ShieldCheck,
  Leaf,
  Sparkles,
  Recycle,
  Star,
} from 'lucide-react';
import { BRAND_IMAGES } from '../data/catalogSeed';
import { buildWhatsAppUrl, CONTACT_CONFIG } from '../config/contact';
import { useStore } from '../store/useStore';
import { HeroDabbaCanvas } from '../three/HeroDabbaCanvas';
import { Unboxing3DCanvas } from '../three/Unboxing3DCanvas';
import { ProductCard } from '../components/ProductCard';

gsap.registerPlugin(ScrollTrigger);

interface HomePageProps {
  onNavigate: (path: string) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const heroRef = useRef<HTMLDivElement | null>(null);
  const storyRef = useRef<HTMLDivElement | null>(null);
  const collectionsRef = useRef<HTMLDivElement | null>(null);
  const [heroScrollProgress, setHeroScrollProgress] = useState(0);
  const [activeStoryStep, setActiveStoryStep] = useState(0);

  const products = useStore((s) => s.products);
  const commitments = useStore((s) => s.commitments);
  const reviews = useStore((s) => s.reviews);

  const featuredProducts = products.filter((p) => p.featured).slice(0, 6);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (heroRef.current) {
        ScrollTrigger.create({
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
          onUpdate: (self) => setHeroScrollProgress(self.progress),
        });
      }

      if (storyRef.current) {
        const cards = storyRef.current.querySelectorAll('.story-chapter');
        cards.forEach((card, index) => {
          ScrollTrigger.create({
            trigger: card,
            start: 'top 62%',
            end: 'bottom 40%',
            onEnter: () => setActiveStoryStep(index),
            onEnterBack: () => setActiveStoryStep(index),
          });
        });
      }
    });

    return () => ctx.revert();
  }, []);

  const scrollToCollections = () => {
    collectionsRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const categories = [
    {
      title: 'Traditional Sweets',
      subtitle: '17 heirloom laddus, chikkis, Mysore Pak & Ariselu',
      path: '/sweets',
      image: BRAND_IMAGES.sweets,
    },
    {
      title: 'Crispy Savouries',
      subtitle: '8 hand-spun murukus, chegodilu, chekkalu & mixture',
      path: '/savouries',
      image: BRAND_IMAGES.savouries,
    },
    {
      title: 'Authentic Podis',
      subtitle: '7 aromatic roasted spice & lentil powders',
      path: '/podis',
      image: BRAND_IMAGES.podis,
    },
    {
      title: 'Festive Gift Sets',
      subtitle: 'Bespoke kraft hampers & celebratory assortments',
      path: '/gifts',
      image: BRAND_IMAGES.gifts,
    },
  ];

  const storyScenes = [
    {
      step: '01',
      title: 'Traditional Kitchen',
      copy: 'Sunlit morning preparation with heavy brass vessels, stone mortars, and authentic South Indian pantry staples.',
      image: BRAND_IMAGES.kitchen,
    },
    {
      step: '02',
      title: 'Homemade Sweets',
      copy: 'Slow-roasted Besan Laddus, golden Mysore Pak, jaggery-kissed Ariselu, and crisp Palli Chikki crafted in small batches.',
      image: BRAND_IMAGES.sweets,
    },
    {
      step: '03',
      title: 'Crispy Savouries',
      copy: 'Hand-piped Minapa Muruku spirals, flaky Ribbon Muruku, and crunchy Chegodilu rings fried to clean golden perfection.',
      image: BRAND_IMAGES.savouries,
    },
    {
      step: '04',
      title: 'Aromatic Podis',
      copy: 'Sun-dried curry leaves, toasted lentils, sesame, and roasted spices milled into fragrant home-style podis.',
      image: BRAND_IMAGES.podis,
    },
    {
      step: '05',
      title: 'Premium Packaging',
      copy: 'Sealed thoughtfully in kraft-paper boxes and glass jars bearing The Magic Dabba crest—ready to share.',
      image: BRAND_IMAGES.gifts,
    },
  ];

  return (
    <div>
      {/* 1. ULTRA-PREMIUM 3D HERO */}
      <section
        ref={heroRef}
        className="relative min-h-[calc(100vh-5rem)] bg-gradient-to-br from-[#FFF8EB] via-[#FFF0D1] to-[#FCE4B3] ornament-frame overflow-hidden flex items-center"
      >
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Hero Typography */}
          <div className="lg:col-span-6 space-y-5 sm:space-y-6 relative z-10">
            <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#981B27]">
              AUTHENTIC HOMEMADE GOODNESS
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-[#241A17] leading-[1.06] text-balance">
              A Little Dabba.{' '}
              <span className="text-[#981B27]">A Lot of Magic.</span>
            </h1>
            <p className="text-base sm:text-lg text-[#241A17]/80 max-w-xl leading-relaxed">
              Experience the irresistible taste of traditional Indian sweets, crispy savouries,
              and aromatic podis. Made with authentic recipes, packed with care, and filled with
              magic in every bite.
            </p>

            {/* Primary, Secondary & Third Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={scrollToCollections}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 rounded-xl bg-[#981B27] text-[#FFF8EB] text-sm font-semibold hover:bg-[#65151D] transition-all shadow-[0_10px_24px_rgba(152,27,39,0.24)] whitespace-nowrap shrink-0"
              >
                <span>Explore Our Delights</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href={buildWhatsAppUrl(CONTACT_CONFIG.heroWhatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#FFC83D] text-[#65151D] text-sm font-bold hover:bg-[#f2ba2c] transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Order on WhatsApp</span>
              </a>

              <a
                href={CONTACT_CONFIG.telUri}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-[#981B27]/45 text-[#981B27] text-sm font-semibold hover:bg-[#981B27]/8 transition-colors whitespace-nowrap shrink-0"
              >
                <Phone className="w-4 h-4" />
                <span>Call to Order</span>
              </a>
            </div>

            {/* Clean unboxed heritage summary */}
            <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-[#241A17]/75">
              <span>32 Traditional Recipes</span>
              <span aria-hidden="true">·</span>
              <span>Small-Batch Homemade</span>
              <span aria-hidden="true">·</span>
              <span>Direct WhatsApp {CONTACT_CONFIG.displayPhone}</span>
            </div>
          </div>

          {/* 3D Interactive Magic Dabba */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="relative h-[300px] sm:h-[420px] lg:h-[510px]">
              <HeroDabbaCanvas scrollProgress={heroScrollProgress} />
            </div>
            <p className="text-center text-xs text-[#241A17]/60 mt-2">
              Move pointer or scroll to open the Magic Dabba
            </p>
          </div>
        </div>
      </section>

      {/* 2. PRODUCT COLLECTION SHOWCASE */}
      <section ref={collectionsRef} className="py-16 lg:py-24 bg-[#FFF8EB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#981B27]">
                Curated Pantry
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#241A17] mt-1">
                Discover the Magic
              </h2>
              <p className="text-base text-[#241A17]/75 mt-2">
                Every Bite Tells a Delicious Story.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/shop')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#981B27] hover:text-[#65151D] self-start md:self-auto"
            >
              <span>View Complete 32-Item Menu</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Editorial Collection Layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-7">
            {categories.map((cat) => (
              <button
                key={cat.path}
                type="button"
                onClick={() => onNavigate(cat.path)}
                className="group relative rounded-2xl overflow-hidden text-left border border-[#B98750]/30 bg-[#FFF0D1] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_24px_48px_rgba(152,27,39,0.14)] aspect-[4/3]"
              >
                <img
                  src={cat.image}
                  alt={cat.title}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#241A17]/90 via-[#241A17]/35 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div className="transform transition-transform duration-300 group-hover:-translate-y-1">
                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#FFF8EB]">
                      {cat.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#FFF0D1]/85 mt-1">{cat.subtitle}</p>
                  </div>
                  <span className="self-start sm:self-auto px-4 py-2 rounded-lg bg-[#FFC83D] text-[#65151D] text-xs font-bold whitespace-nowrap shrink-0 opacity-95 group-hover:opacity-100 transition-opacity">
                    Shop Collection
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. FEATURED SIGNATURE DELIGHTS */}
      <section className="py-16 lg:py-20 bg-[#FFF0D1]/55 border-y border-[#B98750]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#981B27]">
                From Our Kitchen
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#241A17] mt-1">
                Signature Homemade Favourites
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/build-your-dabba')}
              className="px-4 py-2.5 rounded-xl bg-[#981B27] text-[#FFF8EB] text-xs font-semibold hover:bg-[#65151D] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              Build Your Own Magic Dabba
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpenDetail={(slug) => onNavigate(`/product/${slug}`)}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4. SIGNATURE CINEMATIC SCROLL STORY */}
      <section ref={storyRef} className="py-16 lg:py-24 bg-[#65151D] text-[#FFF0D1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#FFC83D]">
              Craftsmanship Journey
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#FFF8EB] mt-2 text-balance">
              Made with Tradition. Packed with Magic.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Desktop Sticky Visual Frame */}
            <div className="hidden lg:block lg:col-span-6 lg:sticky lg:top-28">
              <div className="rounded-2xl overflow-hidden border border-[#FFC83D]/30 shadow-2xl bg-[#241A17]">
                <img
                  src={storyScenes[activeStoryStep]?.image || BRAND_IMAGES.kitchen}
                  alt={storyScenes[activeStoryStep]?.title}
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[4/3] object-cover transition-all duration-500"
                />
                <div className="p-5 bg-[#4D1016] flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-[#FFC83D]">
                      Chapter {storyScenes[activeStoryStep]?.step}
                    </p>
                    <p className="font-display text-2xl font-semibold text-[#FFF8EB]">
                      {storyScenes[activeStoryStep]?.title}
                    </p>
                  </div>
                  <span className="font-display italic text-base text-[#FFC83D]">
                    Magic in Every Bite
                  </span>
                </div>
              </div>
            </div>

            {/* Scroll Chapters */}
            <div className="lg:col-span-6 space-y-4 sm:space-y-6">
              {storyScenes.map((scene, index) => {
                const active = activeStoryStep === index;
                return (
                  <button
                    key={scene.step}
                    type="button"
                    onClick={() => setActiveStoryStep(index)}
                    className={`story-chapter w-full text-left p-5 sm:p-6 rounded-2xl border transition-all duration-300 ${
                      active
                        ? 'bg-[#981B27]/65 border-[#FFC83D] shadow-lg'
                        : 'bg-[#4D1016]/50 border-[#FFF0D1]/15 hover:border-[#FFC83D]/40'
                    }`}
                  >
                    {active && (
                      <div className="lg:hidden mb-4 rounded-xl overflow-hidden border border-[#FFC83D]/30">
                        <img
                          src={scene.image}
                          alt={scene.title}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          className="w-full aspect-[16/10] object-cover"
                        />
                      </div>
                    )}
                    <p className="text-xs font-semibold tracking-widest uppercase text-[#FFC83D]">
                      {scene.step}. {scene.title}
                    </p>
                    <p className="mt-2 text-sm sm:text-base text-[#FFF0D1]/90 leading-relaxed">
                      {scene.copy}
                    </p>
                  </button>
                );
              })}

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/shop')}
                  className="min-h-[44px] inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FFC83D] text-[#65151D] text-sm font-bold hover:bg-[#f2ba2c] transition-colors"
                >
                  <span>Explore Our Products</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. OUR STORY & BRAND COMMITMENTS */}
      <section className="py-16 lg:py-24 bg-[#FFF8EB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
          {/* Our Story Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#B98750]/30 shadow-lg">
              <img
                src={BRAND_IMAGES.kitchen}
                alt="Traditional Indian kitchen preparation"
                referrerPolicy="no-referrer"
                loading="lazy"
                className="w-full aspect-[16/10] object-cover"
              />
            </div>
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#981B27]">
                Our Story
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#241A17] text-balance">
                Some Flavours Feel Like Home.
              </h2>
              <p className="text-base text-[#241A17]/80 leading-relaxed">
                From traditional sweets to crunchy savouries and aromatic podis, The Magic Dabba
                celebrates the timeless joy of homemade goodness. Every bite brings together
                familiar flavours, cherished traditions, and the simple happiness of sharing
                something delicious.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/our-story')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#981B27] text-[#981B27] text-sm font-semibold hover:bg-[#981B27] hover:text-[#FFF8EB] transition-colors"
              >
                <span>Discover Our Story</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Brand Commitments */}
          <div className="pt-8 border-t border-[#B98750]/25">
            <div className="text-center max-w-xl mx-auto mb-10">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#981B27]">
                Our Commitments
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#241A17] mt-1">
                Goodness You Can Taste.
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {commitments.map((c, idx) => {
                const Icons = [ShieldCheck, Leaf, Sparkles, Recycle];
                const Icon = Icons[idx % Icons.length];
                return (
                  <div
                    key={c.id}
                    className="p-6 rounded-2xl bg-[#FFF0D1]/60 border border-[#B98750]/30 space-y-3"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#981B27] text-[#FFC83D] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#241A17]">{c.title}</h3>
                    <p className="text-sm text-[#241A17]/75 leading-relaxed">{c.subtitle}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 6. SUSTAINABLE PACKAGING & UNBOXING 3D */}
      <section className="py-16 lg:py-24 bg-[#667447] text-[#FFF8EB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#FFC83D]">
              Sustainable Packaging & Unboxing
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#FFF8EB] text-balance">
              Thoughtfully Packed. Beautifully Shared.
            </h2>
            <p className="text-base text-[#FFF0D1]/90 leading-relaxed">
              Every Magic Dabba arrives in tactile kraft-paper packaging and reusable containers—accompanied
              by a personal Thank-You card and ingredient story. Refill packs and our Return Your Dabba
              concept are designed to keep waste minimal.
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#FFF0D1]">
              <li className="p-3 rounded-xl bg-black/15 border border-white/15">
                Recyclable Kraft Boxes & Pouches
              </li>
              <li className="p-3 rounded-xl bg-black/15 border border-white/15">
                Reusable Glass Storage Jars
              </li>
              <li className="p-3 rounded-xl bg-black/15 border border-white/15">
                Podi Refill Pack Concept
              </li>
              <li className="p-3 rounded-xl bg-black/15 border border-white/15">
                Return Your Dabba Initiative
              </li>
            </ul>
            <button
              type="button"
              onClick={() => onNavigate('/sustainable-packaging')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FFC83D] text-[#241A17] text-sm font-bold hover:bg-[#f2ba2c] transition-colors"
            >
              <span>Explore Packaging Story</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-6">
            <Unboxing3DCanvas mode="unboxing" />
          </div>
        </div>
      </section>

      {/* 7. FESTIVE GIFTING EXPERIENCE */}
      <section className="py-16 lg:py-24 bg-gradient-to-b from-[#FFF0D1] to-[#FFF8EB] ornament-frame">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#981B27]">
              Festive & Corporate Gifting
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#241A17] text-balance">
              Make Every Celebration Magical.
            </h2>
            <p className="text-base text-[#241A17]/80 leading-relaxed">
              Whether it is Diwali, Sankranti, weddings, family milestones, or thoughtful corporate
              gifting, design custom assortments of homemade sweets, savouries, and podis.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('/build-your-dabba')}
                className="px-5 py-3 rounded-xl bg-[#981B27] text-[#FFF8EB] text-sm font-semibold hover:bg-[#65151D] transition-colors"
              >
                Create Your Gift Box
              </button>
              <a
                href={buildWhatsAppUrl(CONTACT_CONFIG.bulkOrderWhatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FFC83D] text-[#65151D] text-sm font-bold hover:bg-[#f2ba2c] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp for Bulk Orders</span>
              </a>
              <a
                href={CONTACT_CONFIG.telUri}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#981B27] text-[#981B27] text-sm font-semibold hover:bg-[#981B27]/8 transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>Call for Custom Orders</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-[#B98750]/35 shadow-xl">
              <img
                src={BRAND_IMAGES.gifts}
                alt="Festive Indian gift hampers by The Magic Dabba"
                referrerPolicy="no-referrer"
                loading="lazy"
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 8. CUSTOMER REVIEWS (Verified Only — No Fabricated Testimonials) */}
      <section className="py-16 bg-[#FFF8EB] border-t border-[#B98750]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#981B27]">
              Community
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#241A17] mt-1">
              Little Moments. Big Smiles.
            </h2>
          </div>

          {reviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="p-6 rounded-2xl bg-[#FFF0D1]/65 border border-[#B98750]/30 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-1 text-[#981B27] mb-3">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-[#FFC83D] text-[#FFC83D]" />
                      ))}
                    </div>
                    <p className="text-sm text-[#241A17]/85 leading-relaxed">
                      "{rev.reviewText}"
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#B98750]/20 text-xs text-[#241A17]/70">
                    <p className="font-semibold text-[#241A17]">{rev.customerName}</p>
                    <p>
                      {rev.productPurchased} · {rev.reviewDate}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="max-w-2xl mx-auto rounded-2xl bg-[#FFF0D1]/65 border border-[#B98750]/30 p-8 text-center space-y-3">
              <p className="font-display text-2xl font-semibold text-[#981B27]">
                Tried The Magic Dabba? Share Your Bite Story.
              </p>
              <p className="text-sm text-[#241A17]/75">
                We publish only genuine, verified customer reviews. Send us your feedback after
                receiving your order via WhatsApp or our Contact page.
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <a
                  href={buildWhatsAppUrl(
                    'Hi The Magic Dabba! I would like to share a review for my recent order:'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-[#981B27] text-[#FFF8EB] text-xs font-semibold hover:bg-[#65151D] transition-colors"
                >
                  Share Review on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="px-4 py-2 rounded-xl border border-[#981B27] text-[#981B27] text-xs font-semibold hover:bg-[#FFC83D]/30 transition-colors"
                >
                  Send Feedback
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
