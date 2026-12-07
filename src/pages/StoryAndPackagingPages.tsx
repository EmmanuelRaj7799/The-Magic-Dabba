import { ShieldCheck, Leaf, Sparkles, Recycle, ArrowRight } from 'lucide-react';
import { BRAND_IMAGES } from '../data/catalogSeed';
import { useStore } from '../store/useStore';
import { Unboxing3DCanvas } from '../three/Unboxing3DCanvas';

interface StoryPageProps {
  onNavigate: (path: string) => void;
}

export function OurStoryPage({ onNavigate }: StoryPageProps) {
  const commitments = useStore((s) => s.commitments);

  return (
    <div className="py-8 md:py-12 pb-20 bg-[#FFF8EB] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#981B27]">
              Our Story
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-[#241A17] leading-tight text-balance">
              Some Flavours Feel Like Home.
            </h1>
            <p className="text-base sm:text-lg text-[#241A17]/80 leading-relaxed">
              From traditional sweets to crunchy savouries and aromatic podis, The Magic Dabba
              celebrates the timeless joy of homemade goodness. Every bite brings together familiar
              flavours, cherished traditions, and the simple happiness of sharing something delicious.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('/shop')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#981B27] text-[#FFF8EB] text-sm font-semibold hover:bg-[#65151D] transition-colors"
              >
                <span>Explore Our Menu</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/sustainable-packaging')}
                className="px-5 py-3 rounded-xl border border-[#981B27] text-[#981B27] text-sm font-semibold hover:bg-[#FFC83D]/30 transition-colors"
              >
                Our Packaging Story
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#B98750]/35 shadow-xl">
            <img
              src={BRAND_IMAGES.kitchen}
              alt="Traditional Indian home kitchen"
              referrerPolicy="no-referrer"
              className="w-full aspect-[16/10] object-cover"
            />
          </div>
        </div>

        {/* Brand Commitments */}
        <section className="pt-12 border-t border-[#B98750]/25">
          <div className="max-w-xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#981B27]">
              Kitchen Promises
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
                  className="p-6 rounded-2xl bg-[#FFF0D1]/65 border border-[#B98750]/30 space-y-3"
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
        </section>
      </div>
    </div>
  );
}

export function SustainablePackagingPage({ onNavigate }: StoryPageProps) {
  return (
    <div className="py-8 md:py-12 pb-20 bg-[#667447] text-[#FFF8EB] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#FFC83D]">
              Sustainable Packaging
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#FFF8EB] text-balance">
              Thoughtfully Packed. Beautifully Shared.
            </h1>
            <p className="text-base text-[#FFF0D1]/90 leading-relaxed">
              Inspired by traditional Indian pantry storage, our packaging philosophy pairs natural
              kraft-paper boxes and pouches with reusable glass jars designed to keep homemade
              sweets, savouries, and aromatic podis crisp and fragrant.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {[
                {
                  title: 'Recyclable Kraft Boxes & Pouches',
                  desc: 'Sturdy kraft-paper structural boxes and stand-up refill concepts.',
                },
                {
                  title: 'Reusable Glass Storage Jars',
                  desc: 'Airtight jars made to stay in your kitchen long after the last bite.',
                },
                {
                  title: 'Podi Refill Packs (Proposed)',
                  desc: 'Refill pouches planned to replenish your glass podi jars cleanly.',
                },
                {
                  title: 'Return Your Dabba (Proposed)',
                  desc: 'Circular container-return initiative planned for local repeat orders.',
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="p-4 rounded-xl bg-black/18 border border-white/15 space-y-1"
                >
                  <h2 className="font-display text-xl font-bold text-[#FFC83D]">{card.title}</h2>
                  <p className="text-xs text-[#FFF0D1]/85 leading-relaxed">{card.desc}</p>
                </div>
              ))}
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/build-your-dabba')}
                className="px-5 py-3 rounded-xl bg-[#FFC83D] text-[#241A17] text-sm font-bold hover:bg-[#f2ba2c] transition-colors"
              >
                Build a Custom Gift Box
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="px-5 py-3 rounded-xl border border-[#FFC83D]/55 text-[#FFF8EB] text-sm font-semibold hover:bg-white/10 transition-colors"
              >
                Enquire About Refills
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <Unboxing3DCanvas mode="sustainable" />
          </div>
        </div>
      </div>
    </div>
  );
}
