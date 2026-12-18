import { FormEvent, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Github,
  Linkedin,
  Loader2,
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
  const [isSending, setIsSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [draftStatus, setDraftStatus] = useState<'opened' | 'blocked' | 'fallback' | null>(
    null
  );

  const web3formsKey =
    (import.meta.env.VITE_WEB3FORMS_KEY as string | undefined)?.trim() ||
    PROFILE.web3formsKey.trim();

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
    const mailSubject = subject.trim() || `Portfolio message from ${name.trim() || 'Visitor'}`;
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

  const buildGmailHref = () => {
    const mailSubject = subject.trim() || `Portfolio message from ${name.trim() || 'Visitor'}`;
    const body = [
      `Name: ${name.trim()}`,
      `Email: ${senderEmail.trim()}`,
      '',
      message.trim(),
    ].join('\n');
    return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      PROFILE.email
    )}&su=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(body)}`;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setSentSuccess(false);
    setDraftStatus(null);

    if (!name.trim() || !senderEmail.trim() || !message.trim()) {
      setError('Please fill in your name, email address, and message.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(senderEmail.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!web3formsKey) {
      const popup = window.open(buildGmailHref(), '_blank', 'noopener,noreferrer');
      setDraftStatus(popup ? 'opened' : 'blocked');
      return;
    }

    setIsSending(true);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 6000);

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          access_key: web3formsKey,
          name: name.trim(),
          email: senderEmail.trim(),
          subject: subject.trim() || `Portfolio message from ${name.trim()}`,
          message: message.trim(),
          from_name: 'Sayali Lakhe Portfolio',
        }),
      });

      const data = (await res.json().catch(() => null)) as
        | { success?: boolean }
        | null;

      if (res.ok && data?.success === true) {
        setSentSuccess(true);
        setName('');
        setSenderEmail('');
        setSubject('');
        setMessage('');
      } else {
        setDraftStatus('fallback');
      }
    } catch {
      setDraftStatus('fallback');
    } finally {
      window.clearTimeout(timeoutId);
      setIsSending(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-solid)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-all focus:border-[var(--accent-water)] focus:shadow-[0_0_0_3px_rgba(79,209,197,0.14)] focus:outline-none';

  return (
    <section
      id="contact"
      className="relative py-20 sm:py-24 px-4 sm:px-6 lg:px-10 scroll-mt-24"
    >
      <div className="mx-auto max-w-[1440px]">
        <Reveal>
          <SectionHeader
            index="07"
            eyebrow="Contact"
            title="Get in touch."
            subtitle="Open to internships, AI or dev roles, freelance work, or just saying hello."
          />
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-stretch">
          {/* Direct Channels */}
          <Reveal className="lg:col-span-5 flex flex-col justify-between gap-4">
            <div className="pond-panel group flex-1 flex items-center justify-between gap-3 rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--bg-surface-hover)]">
              <div className="min-w-0 flex items-center gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--pill-border)] bg-[var(--pill-bg)] text-[var(--accent-water)] transition-all duration-200 group-hover:border-[var(--accent-water)] group-hover:shadow-[0_0_16px_-4px_rgba(79,209,197,0.45)]">
                  <Mail className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--accent-water)]/85">
                    Direct Email
                  </p>
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="mt-0.5 block font-display text-base font-semibold text-[var(--text-primary)] hover:text-[var(--accent-water)] transition-colors break-all"
                  >
                    {PROFILE.email}
                  </a>
                  {copiedField === 'email' && (
                    <p className="mt-1 font-mono-tech text-[11px] text-[var(--accent-water)]">
                      Copied to clipboard
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => copyValue(PROFILE.email, 'email')}
                aria-label="Copy email address"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--accent-water)] transition-colors"
              >
                {copiedField === 'email' ? (
                  <Check className="h-4 w-4 text-[var(--accent-water)]" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>

            <div className="pond-panel group flex-1 flex items-center justify-between gap-3 rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--bg-surface-hover)]">
              <div className="min-w-0 flex items-center gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--pill-border)] bg-[var(--pill-bg)] text-[var(--accent-water)] transition-all duration-200 group-hover:border-[var(--accent-water)] group-hover:shadow-[0_0_16px_-4px_rgba(79,209,197,0.45)]">
                  <Phone className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--accent-water)]/85">
                    Phone
                  </p>
                  <a
                    href={PROFILE.phoneHref}
                    className="mt-0.5 block font-display text-base font-semibold text-[var(--text-primary)] hover:text-[var(--accent-water)] transition-colors"
                  >
                    {PROFILE.phone}
                  </a>
                  {copiedField === 'phone' && (
                    <p className="mt-1 font-mono-tech text-[11px] text-[var(--accent-water)]">
                      Copied to clipboard
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => copyValue(PROFILE.phone, 'phone')}
                aria-label="Copy phone number"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--accent-water)] transition-colors"
              >
                {copiedField === 'phone' ? (
                  <Check className="h-4 w-4 text-[var(--accent-water)]" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>

            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="pond-panel group flex-1 flex items-center justify-between gap-3 rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--bg-surface-hover)]"
            >
              <div className="min-w-0 flex items-center gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--pill-border)] bg-[var(--pill-bg)] text-[var(--accent-water)] transition-all duration-200 group-hover:border-[var(--accent-water)] group-hover:shadow-[0_0_16px_-4px_rgba(79,209,197,0.45)]">
                  <Linkedin className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--accent-water)]/85">
                    Professional Network
                  </p>
                  <p className="mt-0.5 font-display text-base font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-water)] transition-colors">
                    LinkedIn · Sayali Lakhe
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-4.5 w-4.5 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--accent-water)] transition-colors" />
            </a>

            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="pond-panel group flex-1 flex items-center justify-between gap-3 rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--bg-surface-hover)]"
            >
              <div className="min-w-0 flex items-center gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--pill-border)] bg-[var(--pill-bg)] text-[var(--accent-water)] transition-all duration-200 group-hover:border-[var(--accent-water)] group-hover:shadow-[0_0_16px_-4px_rgba(79,209,197,0.45)]">
                  <Github className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--accent-water)]/85">
                    Code &amp; Repositories
                  </p>
                  <p className="mt-0.5 font-display text-base font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-water)] transition-colors">
                    GitHub · sayalilakhe25
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-4.5 w-4.5 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--accent-water)] transition-colors" />
            </a>
          </Reveal>

          {/* Interactive Contact Form */}
          <Reveal className="lg:col-span-7 flex" delayMs={80}>
            <div className="pond-panel relative overflow-hidden w-full h-full rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[var(--accent-water)]/60 to-transparent"
              />

              <form onSubmit={handleSubmit} noValidate className="flex flex-col flex-1 gap-4">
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
                      placeholder="Your name"
                      required
                      className={inputClass}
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
                      placeholder="you@example.com"
                      required
                      className={inputClass}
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
                    className={inputClass}
                  />
                </div>

                <div className="flex-1 flex flex-col">
                  <label
                    htmlFor="contact-message"
                    className="block font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--text-secondary)] mb-1.5"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your message here..."
                    required
                    className={`${inputClass} flex-1 min-h-[140px] resize-none`}
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs font-medium text-[var(--text-error)]">
                    {error}
                  </p>
                )}

                {sentSuccess && (
                  <div
                    role="status"
                    className="flex items-center gap-2.5 rounded-xl border border-[var(--pill-border)] bg-[var(--pill-bg)] px-4 py-3 text-xs text-[var(--accent-water)]"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>
                      Message sent to {PROFILE.email}. Thank you for reaching out!
                    </span>
                  </div>
                )}

                {draftStatus && (
                  <div
                    role="status"
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--pill-border)] bg-[var(--pill-bg)] px-4 py-3 text-xs text-[var(--accent-water)]"
                  >
                    <span>
                      {draftStatus === 'opened'
                        ? `Gmail compose opened for ${PROFILE.email} — click Send in Gmail to deliver, or use another option:`
                        : draftStatus === 'blocked'
                          ? `Ready to send to ${PROFILE.email} — click Gmail, Mail App, or Copy Message below:`
                          : `Quick send took too long — send directly to ${PROFILE.email} via Gmail or your mail app:`}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={buildGmailHref()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-[var(--border-strong)] px-2.5 py-1 font-mono-tech text-[10px] uppercase hover:bg-[var(--bg-surface-hover)]"
                      >
                        Open in Gmail
                      </a>
                      <a
                        href={buildMailtoHref()}
                        className="inline-flex items-center gap-1 rounded-md border border-[var(--border-strong)] px-2.5 py-1 font-mono-tech text-[10px] uppercase hover:bg-[var(--bg-surface-hover)]"
                      >
                        Mail App
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          copyValue(
                            `To: ${PROFILE.email}\nSubject: ${subject || 'Portfolio message'}\nFrom: ${name} (${senderEmail})\n\n${message}`,
                            'draft'
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-[var(--border-strong)] px-2.5 py-1 font-mono-tech text-[10px] uppercase hover:bg-[var(--bg-surface-hover)]"
                      >
                        {copiedField === 'draft' ? 'Copied' : 'Copy Message'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setName('');
                          setSenderEmail('');
                          setSubject('');
                          setMessage('');
                          setDraftStatus(null);
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-[var(--border-strong)] px-2.5 py-1 font-mono-tech text-[10px] uppercase hover:bg-[var(--bg-surface-hover)]"
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-hairline)]">
                  <span className="font-mono-tech text-[11px] text-[var(--text-muted)]">
                    {web3formsKey
                      ? `Sends directly to ${PROFILE.email}`
                      : `Instant send via Gmail or Mail to ${PROFILE.email}`}
                  </span>
                  <button
                    type="submit"
                    disabled={isSending}
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--cta-bg)] px-6 py-2.5 font-mono-tech text-xs font-medium uppercase tracking-[0.12em] text-[var(--cta-text)] transition-transform duration-200 hover:-translate-y-0.5 disabled:opacity-60 disabled:pointer-events-none"
                  >
                    {isSending ? (
                      <>
                        Sending...
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      </>
                    ) : (
                      <>
                        Send Message
                        <Send className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
