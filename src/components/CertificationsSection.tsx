import { ShieldCheck } from 'lucide-react';
import { CERTIFICATIONS } from '../data/portfolio';
import { IssuerEmblem } from './IssuerEmblem';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

interface CertificationsSectionProps {
  highlightedId: string | null;
  onSelectCertification: (id: string) => void;
}

export function CertificationsSection({
  highlightedId,
  onSelectCertification,
}: CertificationsSectionProps) {
  return (
    <section
      id="certifications"
      className="relative py-20 sm:py-24 px-4 sm:px-6 lg:px-8 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1360px]">
        <Reveal>
          <SectionHeader
            index="05"
            eyebrow="Certifications"
            title="Verified learning & credentials."
            subtitle="Industry-backed foundations across Artificial Intelligence, Cybersecurity, Cloud Computing, and Generative AI."
          />
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CERTIFICATIONS.map((cert, idx) => {
            const isHighlighted = highlightedId === cert.id;
            return (
              <Reveal key={cert.id} delayMs={idx * 70}>
                <article
                  id={`cert-${cert.id}`}
                  onClick={() => onSelectCertification(cert.id)}
                  className={`pond-panel group cursor-pointer h-full rounded-2xl p-6 sm:p-7 transition-all duration-300 hover:-translate-y-1 ${
                    isHighlighted
                      ? 'border-[var(--accent-water)] ring-1 ring-[var(--accent-water)]/30'
                      : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <IssuerEmblem badge={cert.issuerBadge} size="md" />
                      <div>
                        <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--accent-water)]">
                          <ShieldCheck className="h-3 w-3" />
                          {cert.category}
                        </span>
                        <h3 className="mt-1 font-display text-xl font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-water)] transition-colors">
                          {cert.title}
                        </h3>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface-solid)] px-3 py-1 font-mono-tech text-[11px] text-[var(--text-secondary)]">
                      {cert.issuer}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {cert.description}
                  </p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
