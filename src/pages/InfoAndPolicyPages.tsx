import { useState } from 'react';
import { ChevronDown, MessageCircle, Phone } from 'lucide-react';
import { FAQ_ITEMS, POLICY_TEMPLATES } from '../data/catalogSeed';
import { buildWhatsAppUrl, CONTACT_CONFIG } from '../config/contact';

export function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="py-8 md:py-12 pb-20 bg-[#FFF8EB] min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#981B27]">
            Help & Guidance
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#241A17] mt-1">
            Frequently Asked Questions
          </h1>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const open = openIdx === idx;
            return (
              <div
                key={item.question}
                className="rounded-2xl bg-[#FFF0D1]/60 border border-[#B98750]/35 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(open ? null : idx)}
                  className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left"
                >
                  <span className="font-display text-xl font-bold text-[#241A17]">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#981B27] shrink-0 transition-transform ${
                      open ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {open && (
                  <div className="px-6 pb-5 text-sm text-[#241A17]/80 leading-relaxed border-t border-[#B98750]/20 pt-3">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl bg-[#65151D] text-[#FFF0D1] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#FFC83D]">
              Still have a question?
            </h2>
            <p className="text-sm text-[#FFF0D1]/80 mt-1">
              Speak directly with our team on {CONTACT_CONFIG.displayPhone}.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a
              href={buildWhatsAppUrl(CONTACT_CONFIG.defaultWhatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFC83D] text-[#65151D] text-xs font-bold"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Us</span>
            </a>
            <a
              href={CONTACT_CONFIG.telUri}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#FFC83D]/55 text-[#FFF0D1] text-xs font-semibold"
            >
              <Phone className="w-4 h-4" />
              <span>Call Now</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

interface PolicyPageProps {
  type: keyof typeof POLICY_TEMPLATES;
}

export function PolicyPage({ type }: PolicyPageProps) {
  const policy = POLICY_TEMPLATES[type];

  return (
    <div className="py-8 md:py-12 pb-20 bg-[#FFF8EB] min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="border-b border-[#B98750]/25 pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#981B27]">
            The Magic Dabba Policies
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#241A17] mt-1">
            {policy.title}
          </h1>
          <p className="text-xs text-[#241A17]/65 mt-2">{policy.updatedNote}</p>
        </div>

        <div className="space-y-6">
          {policy.sections.map((sec) => (
            <section
              key={sec.heading}
              className="p-6 rounded-2xl bg-[#FFF0D1]/50 border border-[#B98750]/25 space-y-2"
            >
              <h2 className="font-display text-2xl font-bold text-[#981B27]">{sec.heading}</h2>
              <p className="text-sm sm:text-base text-[#241A17]/80 leading-relaxed">{sec.body}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
