import { ExternalLink, Phone } from 'lucide-react';
import type { Translations } from '../i18n/translations.ts';
import { HelplineIllustration, HowToIllustration } from './SectionIllustrations.tsx';

interface HelpAndHelplineProps {
  t: Translations;
}

export function HelpAndHelpline({ t }: HelpAndHelplineProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-5 items-stretch">
      {/* Left: Compact soft-blue "How to check a message" card */}
      <section
        aria-labelledby="how-to-heading"
        className="bg-gradient-to-br from-[#F4F8FF] via-white to-[#EFF6FF] rounded-2xl border border-[#DBEAFE] shadow-[0_8px_28px_rgba(37,99,235,0.06)] p-4 sm:p-5 flex flex-col sm:flex-row items-start gap-4"
      >
        <HowToIllustration />

        <div className="min-w-0 flex-1">
          <h2 id="how-to-heading" className="text-base sm:text-lg font-bold text-[#172554]">
            {t.howToTitle}
          </h2>
          <ol className="mt-2.5 space-y-2">
            {t.howToSteps.map((step, index) => (
              <li key={index} className="flex items-start gap-2.5">
                <span className="mt-0.5 inline-flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white text-[11px] font-bold tabular-nums shadow-2xs">
                  {index + 1}
                </span>
                <p className="text-sm sm:text-[15px] leading-snug text-[#334155]">{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Right: Compact soft-rose "Emergency Cyber Helpline" card */}
      <section
        aria-labelledby="helpline-heading"
        className="bg-gradient-to-br from-[#FFF1F2] via-[#FFF6F8] to-white rounded-2xl border border-[#FECDD3] shadow-[0_8px_28px_rgba(225,29,72,0.07)] p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
      >
        <div className="flex items-start gap-3.5 min-w-0 flex-1">
          <HelplineIllustration />

          <div className="min-w-0 flex-1 space-y-1.5">
            <h2 id="helpline-heading" className="text-base sm:text-lg font-bold text-[#BE123C]">
              {t.helplineTitle}
            </h2>
            <p className="text-sm sm:text-[15px] leading-snug text-[#172033]">{t.helplineBody}</p>
            <p className="text-xs sm:text-[13px] leading-snug text-[#64748B]">{t.helplineBankNote}</p>

            <div className="pt-1.5 flex flex-wrap items-center gap-2">
              <a
                href="tel:1930"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 rounded-xl bg-[#E11D48] hover:bg-[#BE123C] text-white text-sm font-bold shadow-[0_4px_12px_rgba(225,29,72,0.2)] transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D48] focus-visible:ring-offset-2"
              >
                <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t.call1930Button}</span>
              </a>

              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 rounded-xl bg-white border border-[#FECDD3] hover:bg-[#FFF1F2] text-[#BE123C] text-sm font-semibold transition-colors whitespace-nowrap shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D48] focus-visible:ring-offset-2"
              >
                <span>{t.reportPortalLink}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Compact circular Call 1930 badge */}
        <a
          href="tel:1930"
          aria-label={t.call1930Button}
          className="hidden sm:flex group flex-col items-center justify-center h-20 w-20 shrink-0 rounded-full bg-gradient-to-br from-[#FFE4E6] to-[#FECDD3] hover:from-[#FECDD3] hover:to-[#FDA4AF] border border-[#FDA4AF] shadow-[0_6px_16px_rgba(225,29,72,0.14)] transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D48] focus-visible:ring-offset-2"
        >
          <Phone
            className="h-5 w-5 text-[#E11D48] group-hover:scale-105 transition-transform"
            aria-hidden="true"
          />
          <span className="mt-0.5 text-lg font-extrabold tracking-tight text-[#BE123C] tabular-nums">
            1930
          </span>
        </a>
      </section>
    </div>
  );
}
