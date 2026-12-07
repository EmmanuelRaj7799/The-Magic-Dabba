import { useState, type FormEvent } from 'react';
import { Phone, MessageCircle, Send, CheckCircle2 } from 'lucide-react';
import { buildWhatsAppUrl, CONTACT_CONFIG } from '../config/contact';

export function ContactPage() {
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [enquiryType, setEnquiryType] = useState('Product Enquiry');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [savedEnquiryId, setSavedEnquiryId] = useState<string | null>(null);

  const enquiryTypes = [
    'Product Enquiry',
    'Order Enquiry',
    'Bulk Orders',
    'Corporate Gifting',
    'Custom Gift Boxes',
    'General Enquiry',
  ];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSavedEnquiryId(null);

    if (!fullName.trim() || !phoneNumber.trim() || !emailAddress.trim() || !message.trim()) {
      setError('Please complete all required fields before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          phoneNumber,
          emailAddress,
          enquiryType,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit your enquiry.');
        return;
      }
      setSavedEnquiryId(data.enquiry?.id || 'SAVED');
      setFullName('');
      setPhoneNumber('');
      setEmailAddress('');
      setMessage('');
    } catch {
      setError('Network error while sending enquiry. Please call or WhatsApp us directly.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-8 md:py-12 pb-20 bg-[#FFF8EB] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left Contact Details */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#981B27]">
              Get in Touch
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#241A17] mt-1 text-balance">
              Let's Make Something Magical.
            </h1>
            <p className="text-base text-[#241A17]/80 mt-3 leading-relaxed">
              Have a question, craving something delicious, or planning a special celebration? We're
              just a message or call away.
            </p>
          </div>

          <div className="rounded-2xl bg-[#FFF0D1]/70 border border-[#B98750]/35 p-6 space-y-4">
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-[#241A17]/60">
                Business
              </p>
              <p className="font-display text-2xl font-bold text-[#981B27]">
                {CONTACT_CONFIG.businessName}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-[#241A17]/60">
                Phone
              </p>
              <a
                href={CONTACT_CONFIG.telUri}
                className="text-lg font-bold text-[#241A17] hover:text-[#981B27] tabular-nums"
              >
                {CONTACT_CONFIG.displayPhone}
              </a>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-[#241A17]/60">
                WhatsApp
              </p>
              <a
                href={buildWhatsAppUrl(CONTACT_CONFIG.defaultWhatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-lg font-bold text-[#241A17] hover:text-[#981B27] tabular-nums"
              >
                {CONTACT_CONFIG.displayPhone}
              </a>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href={buildWhatsAppUrl(CONTACT_CONFIG.defaultWhatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#FFC83D] text-[#65151D] text-sm font-bold hover:bg-[#f2ba2c] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>
              <a
                href={CONTACT_CONFIG.telUri}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#981B27] text-[#FFF8EB] text-sm font-semibold hover:bg-[#65151D] transition-colors whitespace-nowrap"
              >
                <Phone className="w-4 h-4" />
                <span>Call Now</span>
              </a>
            </div>
          </div>
        </div>

        {/* Right Validated Contact Form */}
        <div className="lg:col-span-7 rounded-2xl bg-[#FFF0D1]/45 border border-[#B98750]/35 p-6 sm:p-8">
          <h2 className="font-display text-3xl font-bold text-[#241A17] mb-6">
            Send an Enquiry
          </h2>

          {savedEnquiryId && (
            <div className="mb-6 p-4 rounded-xl bg-[#667447]/15 border border-[#667447] text-[#241A17] flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#667447] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold">Enquiry Saved ({savedEnquiryId})</p>
                <p className="text-xs text-[#241A17]/80 mt-0.5">
                  Thank you for writing to The Magic Dabba. Our team will reach out via phone or
                  WhatsApp shortly.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-[#981B27]/10 border border-[#981B27]/40 text-sm text-[#981B27] font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="c-name" className="block text-xs font-semibold mb-1.5">
                  Full Name *
                </label>
                <input
                  id="c-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#B98750]/45 bg-[#FFF8EB] text-sm focus:outline-2 focus:outline-[#981B27]"
                />
              </div>
              <div>
                <label htmlFor="c-phone" className="block text-xs font-semibold mb-1.5">
                  Phone Number *
                </label>
                <input
                  id="c-phone"
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+91 ..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#B98750]/45 bg-[#FFF8EB] text-sm focus:outline-2 focus:outline-[#981B27]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="c-email" className="block text-xs font-semibold mb-1.5">
                  Email Address *
                </label>
                <input
                  id="c-email"
                  type="email"
                  required
                  value={emailAddress}
                  onChange={(e) => setEmailAddress(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#B98750]/45 bg-[#FFF8EB] text-sm focus:outline-2 focus:outline-[#981B27]"
                />
              </div>
              <div>
                <label htmlFor="c-type" className="block text-xs font-semibold mb-1.5">
                  Enquiry Type *
                </label>
                <select
                  id="c-type"
                  value={enquiryType}
                  onChange={(e) => setEnquiryType(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#B98750]/45 bg-[#FFF8EB] text-sm focus:outline-2 focus:outline-[#981B27]"
                >
                  {enquiryTypes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="c-msg" className="block text-xs font-semibold mb-1.5">
                Message *
              </label>
              <textarea
                id="c-msg"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us what sweets, savouries, podis, or gift hampers you're looking for..."
                className="w-full px-4 py-2.5 rounded-xl border border-[#B98750]/45 bg-[#FFF8EB] text-sm focus:outline-2 focus:outline-[#981B27]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#981B27] text-[#FFF8EB] text-sm font-semibold hover:bg-[#65151D] disabled:opacity-60 transition-colors"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Sending...' : 'Submit Enquiry'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
