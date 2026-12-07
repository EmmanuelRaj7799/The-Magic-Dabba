import { Phone, MessageCircle } from 'lucide-react';
import { BRAND_IMAGES } from '../data/catalogSeed';
import { buildWhatsAppUrl, CONTACT_CONFIG } from '../config/contact';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#65151D] text-[#FFF0D1] border-t-4 border-[#FFC83D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3.5">
              <img
                src={BRAND_IMAGES.logo}
                alt="The Magic Dabba Mascot Logo"
                className="w-16 h-16 rounded-full object-cover border-2 border-[#FFC83D] shadow-md transition-transform duration-500 hover:rotate-6"
              />
              <div>
                <h2 className="font-display text-2xl font-bold tracking-wide text-[#FFC83D]">
                  THE MAGIC DABBA
                </h2>
                <p className="font-display italic text-base text-[#FFF0D1]/90">
                  Magic in Every Bite
                </p>
              </div>
            </div>
            <p className="text-sm text-[#FFF0D1]/80 max-w-sm leading-relaxed">
              Celebrating timeless South Indian homemade sweets, crispy savouries, and aromatic podis packed with care and tradition.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={buildWhatsAppUrl(CONTACT_CONFIG.defaultWhatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFC83D] text-[#65151D] text-xs font-bold hover:bg-[#f2ba2c] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Us</span>
              </a>
              <a
                href={CONTACT_CONFIG.telUri}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#FFC83D]/55 text-[#FFF0D1] text-xs font-semibold hover:bg-[#FFC83D]/15 transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>Call Now</span>
              </a>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h3 className="font-display text-lg font-bold text-[#FFC83D] mb-4">Shop</h3>
            <ul className="space-y-2.5 text-sm text-[#FFF0D1]/85">
              <li>
                <button type="button" onClick={() => onNavigate('/shop')} className="hover:text-[#FFC83D]">
                  All Products
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/sweets')} className="hover:text-[#FFC83D]">
                  Traditional Sweets
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/savouries')} className="hover:text-[#FFC83D]">
                  Crispy Savouries
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/podis')} className="hover:text-[#FFC83D]">
                  Authentic Podis
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/gifts')} className="hover:text-[#FFC83D]">
                  Gift Hampers
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/build-your-dabba')} className="hover:text-[#FFC83D]">
                  Build Your Own Dabba
                </button>
              </li>
            </ul>
          </div>

          {/* About */}
          <div>
            <h3 className="font-display text-lg font-bold text-[#FFC83D] mb-4">About</h3>
            <ul className="space-y-2.5 text-sm text-[#FFF0D1]/85">
              <li>
                <button type="button" onClick={() => onNavigate('/our-story')} className="hover:text-[#FFC83D]">
                  Our Story
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/our-story')} className="hover:text-[#FFC83D]">
                  Brand Commitments
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/sustainable-packaging')} className="hover:text-[#FFC83D]">
                  Sustainable Packaging
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/admin')} className="hover:text-[#FFC83D]">
                  Catalog Manager
                </button>
              </li>
            </ul>
          </div>

          {/* Customer Support & Contact */}
          <div>
            <h3 className="font-display text-lg font-bold text-[#FFC83D] mb-4">Customer Support</h3>
            <ul className="space-y-2.5 text-sm text-[#FFF0D1]/85">
              <li>
                <button type="button" onClick={() => onNavigate('/contact')} className="hover:text-[#FFC83D]">
                  Contact Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/faq')} className="hover:text-[#FFC83D]">
                  FAQ
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/shipping-policy')} className="hover:text-[#FFC83D]">
                  Shipping Policy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/returns-refunds')} className="hover:text-[#FFC83D]">
                  Returns & Refunds
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/privacy-policy')} className="hover:text-[#FFC83D]">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/terms-conditions')} className="hover:text-[#FFC83D]">
                  Terms & Conditions
                </button>
              </li>
            </ul>

            <div className="mt-5 pt-4 border-t border-[#FFC83D]/20 text-xs space-y-1 text-[#FFF0D1]/80">
              <p>
                Phone:{' '}
                <a href={CONTACT_CONFIG.telUri} className="text-[#FFC83D] font-semibold hover:underline">
                  {CONTACT_CONFIG.displayPhone}
                </a>
              </p>
              <p>
                WhatsApp:{' '}
                <a
                  href={buildWhatsAppUrl(CONTACT_CONFIG.defaultWhatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#FFC83D] font-semibold hover:underline"
                >
                  {CONTACT_CONFIG.displayPhone}
                </a>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#FFC83D]/20 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#FFF0D1]/70 text-center sm:text-left">
          <p>© {new Date().getFullYear()} The Magic Dabba. All rights reserved.</p>
          <p className="text-[#FFC83D] font-semibold tracking-wide">Created by A&amp;I Nexus</p>
          <p>Authentic Homemade Sweets, Savouries &amp; Podis · India (INR)</p>
        </div>
      </div>
    </footer>
  );
}
