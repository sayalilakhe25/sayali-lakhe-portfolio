import { FormEvent, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Github,
  Linkedin,
  Mail,
  Phone,
  Send,
} from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

export function ContactSection() {
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | 'draft' | null>(
    null
  );
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const copyValue = async (text: string, field: 'email' | 'phone' | 'draft') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2200);
    } catch {
      // Clipboard API unavailable in restricted context; ignore silently
    }
  };

  const buildMailtoHref = () => {
    const mailSubject = subject.trim() || `Portfolio Inquiry from ${name.trim() || 'Visitor'}`;
    const body = [
      `Name: ${name.trim()}`,
      `Email: ${senderEmail.trim()}`,
      '',
      message.trim(),
    ].join('\n');
    return `mailto:${PROFILE.email}?subject=${encodeURIComponent(
      mailSubject
    )}&body=${encodeURIComponent(body)}`;
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setSubmittedNotice(false);

    if (!name.trim() || !senderEmail.trim() || !message.trim()) {
      setError('Please fill in your name, email address, and message.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(senderEmail.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    const href = buildMailtoHref();
    setSubmittedNotice(true);
    window.location.href = href;
  };

  return (
    <section
      id="contact"
      className="relative py-20 sm:py-24 px-4 sm:px-6 lg:px-8 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1360px]">
        <Reveal>
          <SectionHeader
            index="07"
            eyebrow="Contact"
            title="Start a conversation."
            subtitle="Open to AI development roles, software engineering internships, freelance collaborations, and technical discussions."
          />
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Direct Channels */}
          <Reveal className="lg:col-span-5 space-y-4">
            <div className="pond-panel rounded-2xl p-6">
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                Direct Email
              </p>
              <div className="mt-2 flex items-center justify-between gap-3">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center gap-2.5 font-display text-base sm:text-lg font-semibold text-[var(--text-primary)] hover:text-[var(--accent-water)] transition-colors break-all"
                >
                  <Mail className="h-4.5 w-4.5 shrink-0 text-[var(--accent-water)]" />
                  {PROFILE.email}
                </a>
                <button
                  type="button"
                  onClick={() => copyValue(PROFILE.email, 'email')}
                  aria-label="Copy email address"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--accent-water)] transition-colors"
                >
                  {copiedField === 'email' ? (
                    <Check className="h-3.5 w-3.5 text-[var(--accent-water)]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
              {copiedField === 'email' && (
                <p className="mt-1.5 font-mono-tech text-[11px] text-[var(--accent-water)]">
                  Email copied to clipboard
                </p>
              )}
            </div>

            <div className="pond-panel rounded-2xl p-6">
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                Phone
              </p>
              <div className="mt-2 flex items-center justify-between gap-3">
                <a
                  href={PROFILE.phoneHref}
                  className="inline-flex items-center gap-2.5 font-display text-base sm:text-lg font-semibold text-[var(--text-primary)] hover:text-[var(--accent-water)] transition-colors"
                >
                  <Phone className="h-4.5 w-4.5 shrink-0 text-[var(--accent-water)]" />
                  {PROFILE.phone}
                </a>
                <button
                  type="button"
                  onClick={() => copyValue(PROFILE.phone, 'phone')}
                  aria-label="Copy phone number"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--accent-water)] transition-colors"
                >
                  {copiedField === 'phone' ? (
                    <Check className="h-3.5 w-3.5 text-[var(--accent-water)]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
              {copiedField === 'phone' && (
                <p className="mt-1.5 font-mono-tech text-[11px] text-[var(--accent-water)]">
                  Phone number copied to clipboard
                </p>
              )}
            </div>

            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="pond-panel group flex items-center justify-between rounded-2xl p-6 transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--pill-border)] bg-[var(--pill-bg)] text-[var(--accent-water)]">
                  <Linkedin className="h-4.5 w-4.5" />
                </span>
                <div>
                  <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                    Professional Network
                  </p>
                  <p className="font-display text-base font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-water)] transition-colors">
                    LinkedIn · Sayali Lakhe
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-4.5 w-4.5 text-[var(--text-muted)] group-hover:text-[var(--accent-water)] transition-colors" />
            </a>

            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="pond-panel group flex items-center justify-between rounded-2xl p-6 transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--pill-border)] bg-[var(--pill-bg)] text-[var(--accent-water)]">
                  <Github className="h-4.5 w-4.5" />
                </span>
                <div>
                  <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                    Code &amp; Repositories
                  </p>
                  <p className="font-display text-base font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-water)] transition-colors">
                    GitHub · sayalilakhe25
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-4.5 w-4.5 text-[var(--text-muted)] group-hover:text-[var(--accent-water)] transition-colors" />
            </a>
          </Reveal>

          {/* Interactive Contact Form */}
          <Reveal className="lg:col-span-7 pond-panel rounded-2xl p-6 sm:p-8" delayMs={80}>
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--text-secondary)] mb-1.5"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    required
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-solid)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-water)] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--text-secondary)] mb-1.5"
                  >
                    Your Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="alex@company.com"
                    required
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-solid)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-water)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--text-secondary)] mb-1.5"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Internship opportunity / Project collaboration"
                  className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-solid)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-water)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--text-secondary)] mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share details about your role, project, or inquiry..."
                  required
                  className="w-full resize-none rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-solid)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-water)] focus:outline-none"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs font-medium text-rose-400">
                  {error}
                </p>
              )}

              {submittedNotice && (
                <div
                  role="status"
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--pill-border)] bg-[var(--pill-bg)] px-4 py-2.5 text-xs text-[var(--accent-water)]"
                >
                  <span>
                    Email draft opened for {PROFILE.email}. If your mail client did not launch, copy the message below.
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      copyValue(
                        `To: ${PROFILE.email}\nSubject: ${subject || 'Portfolio Inquiry'}\nFrom: ${name} (${senderEmail})\n\n${message}`,
                        'draft'
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-md border border-[var(--border-strong)] px-2.5 py-1 font-mono-tech text-[10px] uppercase"
                  >
                    {copiedField === 'draft' ? 'Copied' : 'Copy Draft'}
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <span className="font-mono-tech text-[11px] text-[var(--text-muted)]">
                  Direct delivery via mail client · No third-party tracking
                </span>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--cta-bg)] px-6 py-2.5 font-mono-tech text-xs font-medium uppercase tracking-[0.12em] text-[var(--cta-text)] transition-transform duration-200 hover:-translate-y-0.5"
                >
                  Send Message
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
