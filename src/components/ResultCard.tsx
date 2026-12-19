import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Flag,
  Info,
  ListChecks,
  Phone,
  PhoneCall,
  RefreshCw,
  RotateCcw,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Square,
  Tag,
  Volume2,
} from 'lucide-react';
import type { Language, RiskLevel, ScamCheckResult } from '../../shared/types.ts';
import { TRANSLATIONS } from '../i18n/translations.ts';
import type { Translations } from '../i18n/translations.ts';

interface ResultCardProps {
  result: ScamCheckResult;
  resultLanguage: Language;
  currentLanguage: Language;
  t: Translations;
  onCheckAnother: () => void;
  onRecheckInCurrentLanguage: () => void;
}

const RISK_STYLES: Record<
  RiskLevel,
  {
    bannerBg: string;
    bannerBorder: string;
    badgeBg: string;
    badgeText: string;
    statusText: string;
    scoreColor: string;
    barBg: string;
    barTrack: string;
    stepBg: string;
    stepText: string;
    iconColor: string;
  }
> = {
  HIGH: {
    bannerBg: 'bg-gradient-to-br from-[#FFF1F2] to-[#FFF7F8]',
    bannerBorder: 'border-[#FECDD3]',
    badgeBg: 'bg-[#E11D48]',
    badgeText: 'text-white',
    statusText: 'text-[#BE123C]',
    scoreColor: 'text-[#BE123C]',
    barBg: 'bg-[#E11D48]',
    barTrack: 'bg-[#FFE4E6]',
    stepBg: 'bg-[#FFE4E6]',
    stepText: 'text-[#9F1239]',
    iconColor: 'text-[#E11D48]',
  },
  MEDIUM: {
    bannerBg: 'bg-gradient-to-br from-[#FFFBEB] to-[#FFFDF5]',
    bannerBorder: 'border-[#FDE68A]',
    badgeBg: 'bg-[#D97706]',
    badgeText: 'text-white',
    statusText: 'text-[#B45309]',
    scoreColor: 'text-[#B45309]',
    barBg: 'bg-[#F59E0B]',
    barTrack: 'bg-[#FEF3C7]',
    stepBg: 'bg-[#FEF3C7]',
    stepText: 'text-[#92400E]',
    iconColor: 'text-[#D97706]',
  },
  LOW: {
    bannerBg: 'bg-gradient-to-br from-[#ECFDF5] to-[#F6FEFA]',
    bannerBorder: 'border-[#A7F3D0]',
    badgeBg: 'bg-[#059669]',
    badgeText: 'text-white',
    statusText: 'text-[#047857]',
    scoreColor: 'text-[#047857]',
    barBg: 'bg-[#10B981]',
    barTrack: 'bg-[#D1FAE5]',
    stepBg: 'bg-[#D1FAE5]',
    stepText: 'text-[#065F46]',
    iconColor: 'text-[#059669]',
  },
};

function RiskIcon({ risk }: { risk: RiskLevel }) {
  if (risk === 'HIGH') {
    return <ShieldAlert className="h-5 w-5 sm:h-6 sm:w-6 shrink-0" aria-hidden="true" />;
  }
  if (risk === 'MEDIUM') {
    return <AlertTriangle className="h-5 w-5 sm:h-6 sm:w-6 shrink-0" aria-hidden="true" />;
  }
  return <ShieldCheck className="h-5 w-5 sm:h-6 sm:w-6 shrink-0" aria-hidden="true" />;
}

function selectVoice(voices: SpeechSynthesisVoice[], lang: Language): SpeechSynthesisVoice | null {
  if (voices.length === 0) {
    return null;
  }
  const targetExact = lang === 'hi' ? 'hi-in' : 'en-in';
  const targetPrefix = lang === 'hi' ? 'hi' : 'en';

  const exactMatch = voices.find((v) => v.lang.toLowerCase() === targetExact);
  if (exactMatch) {
    return exactMatch;
  }

  const prefixMatch = voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix));
  if (prefixMatch) {
    return prefixMatch;
  }

  return null;
}

function buildSpeechText(result: ScamCheckResult, lang: Language): string {
  const spokenT = TRANSLATIONS[lang];
  if (lang === 'hi') {
    const riskSpoken =
      result.risk === 'HIGH'
        ? 'उच्च जोखिम'
        : result.risk === 'MEDIUM'
          ? 'मध्यम जोखिम'
          : 'कम जोखिम';
    const stepsText = result.whatToDoNow
      .map((step, idx) => `कदम ${idx + 1}: ${step}`)
      .join('. ');
    return `${riskSpoken}. ${spokenT.scamTypeLabel}: ${result.scamType}. ${spokenT.whatToDoNowLabel}: ${stepsText}`;
  }

  const riskSpoken =
    result.risk === 'HIGH'
      ? 'High risk'
      : result.risk === 'MEDIUM'
        ? 'Medium risk'
        : 'Low risk';
  const stepsText = result.whatToDoNow
    .map((step, idx) => `Step ${idx + 1}: ${step}`)
    .join('. ');
  return `${riskSpoken}. ${spokenT.scamTypeLabel}: ${result.scamType}. ${spokenT.whatToDoNowLabel}: ${stepsText}`;
}

function sanitizeScamTypeForShare(rawScamType: string, lang: Language): string {
  // Strip any accidental URLs, domains, or phone/account digit sequences so we never spread scam links or numbers
  const stripped = rawScamType
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/\b(?:www\.)?[a-z0-9-]+\.[a-z]{2,}(?:\/\S*)?/gi, '')
    .replace(/\+?\d[\d\s-]{5,}\d/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!stripped) {
    return lang === 'hi' ? 'संदिग्ध' : 'suspicious';
  }

  if (lang === 'hi') {
    return stripped.replace(/\s*(धोखाधड़ी|ठगी|स्कैम)\s*$/u, '').trim() || 'संदिग्ध';
  }
  return stripped.replace(/\s*scam\s*$/i, '').trim() || 'suspicious';
}

function buildWhatsAppWarningUrl(scamType: string, lang: Language): string {
  const safeType = sanitizeScamTypeForShare(scamType, lang);
  const appLink = typeof window !== 'undefined' ? window.location.origin : '';
  const text =
    lang === 'hi'
      ? `⚠️ ठगी चेतावनी: यह संदेश एक संभावित ठगी (${safeType}) लगता है। किसी लिंक पर क्लिक न करें और OTP साझा न करें। Scam Kavach से जांचा गया${appLink ? `: ${appLink}` : ''}`
      : `⚠️ Scam alert: this message is likely a scam (${safeType}). Don't click links or share OTP. Checked with Scam Kavach${appLink ? `: ${appLink}` : ''}`;

  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function ResultCard({
  result,
  resultLanguage,
  currentLanguage,
  t,
  onCheckAnother,
  onRecheckInCurrentLanguage,
}: ResultCardProps) {
  const styles = RISK_STYLES[result.risk];
  const languageMismatch = resultLanguage !== currentLanguage;
  const hasScore = typeof result.score === 'number' && Number.isFinite(result.score);
  const clampedScore = hasScore ? Math.max(0, Math.min(100, Math.round(result.score))) : 0;

  const speechSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined';

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() =>
    speechSupported ? window.speechSynthesis.getVoices() : []
  );

  const stopSpeech = useCallback(() => {
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, [speechSupported]);

  // Keep voices updated as browsers load speech voices asynchronously
  useEffect(() => {
    if (!speechSupported) {
      return;
    }
    const loadVoices = () => {
      setVoices(window.speechSynthesis.getVoices());
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, [speechSupported]);

  // Stop speech when result or language changes, or component unmounts
  useEffect(() => {
    return () => {
      if (speechSupported) {
        window.speechSynthesis.cancel();
      }
      setIsSpeaking(false);
    };
  }, [speechSupported, result, resultLanguage, currentLanguage]);

  function handleToggleListen() {
    if (!speechSupported) {
      return;
    }

    if (isSpeaking) {
      stopSpeech();
      return;
    }

    window.speechSynthesis.cancel();

    const speechLang = currentLanguage;
    const textToRead = buildSpeechText(result, speechLang);
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = speechLang === 'hi' ? 'hi-IN' : 'en-IN';
    utterance.rate = 0.95;

    const currentVoices = voices.length > 0 ? voices : window.speechSynthesis.getVoices();
    const preferredVoice = selectVoice(currentVoices, speechLang);
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  function handleCheckAnotherClick() {
    stopSpeech();
    onCheckAnother();
  }

  function handleRecheckClick() {
    stopSpeech();
    onRecheckInCurrentLanguage();
  }

  return (
    <section
      aria-live="polite"
      aria-label={t.resultHeading}
      className="animate-panel-in h-full bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_12px_40px_rgba(23,37,84,0.06)] overflow-hidden flex flex-col"
    >
      {/* Colored Status Header Banner */}
      <div className={`${styles.bannerBg} border-b ${styles.bannerBorder} p-5 sm:p-6 space-y-4`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <span
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm sm:text-base font-bold tracking-wide shadow-xs ${styles.badgeBg} ${styles.badgeText} whitespace-nowrap`}
            >
              <RiskIcon risk={result.risk} />
              <span>{t.riskLabels[result.risk]}</span>
            </span>
            <span className={`text-sm sm:text-base font-semibold ${styles.statusText}`}>
              {t.riskStatusTags[result.risk]}
            </span>
          </div>

          {speechSupported && (
            <button
              type="button"
              onClick={handleToggleListen}
              aria-pressed={isSpeaking}
              className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl text-sm sm:text-base font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 ${
                isSpeaking
                  ? 'bg-[#172554] text-white hover:bg-[#1E3A8A]'
                  : 'bg-white border border-slate-200 text-[#172033] hover:bg-slate-50 shadow-2xs'
              }`}
            >
              {isSpeaking ? (
                <Square className="h-4 w-4 fill-current shrink-0" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4 text-[#2563EB] shrink-0" aria-hidden="true" />
              )}
              <span>{isSpeaking ? t.stopButton : t.listenButton}</span>
            </button>
          )}
        </div>

        {/* Real Risk Score & Visual Indicator (only when provided by API) */}
        {hasScore && (
          <div className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span
                  className={`text-3xl sm:text-4xl font-extrabold tabular-nums tracking-tight ${styles.scoreColor}`}
                >
                  {clampedScore}%
                </span>
                <span className="text-sm sm:text-base font-medium text-[#64748B]">
                  {t.scoreSuffix}
                </span>
              </div>
            </div>
            <div
              className={`h-2.5 w-full rounded-full overflow-hidden ${styles.barTrack}`}
              role="progressbar"
              aria-valuenow={clampedScore}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${clampedScore}% ${t.scoreSuffix}`}
            >
              <div
                className={`h-full rounded-full transition-transform duration-300 origin-left ${styles.barBg}`}
                style={{ transform: `scaleX(${clampedScore / 100})` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Analysis Details */}
      <div className="p-5 sm:p-6 space-y-5 flex-1 flex flex-col">
        {languageMismatch && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F4F8FF] border border-[#DBEAFE] p-4">
            <p className="text-sm sm:text-base text-[#172033] leading-relaxed">
              {currentLanguage === 'hi'
                ? 'यह परिणाम अंग्रेज़ी में है। हिंदी में देखने के लिए फिर से जांचें।'
                : 'This result was generated in Hindi. Re-check to read it in English.'}
            </p>
            <button
              type="button"
              onClick={handleRecheckClick}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm sm:text-base font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
            >
              <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.recheckInLanguageButton}</span>
            </button>
          </div>
        )}

        {/* Scam Type */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[#64748B]">
            <Tag className={`h-4 w-4 shrink-0 ${styles.iconColor}`} aria-hidden="true" />
            <p className="text-sm font-semibold">{t.scamTypeLabel}</p>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#172554] leading-snug">
            {result.scamType}
          </h2>
        </div>

        {/* Explanation */}
        <div className="pt-4 border-t border-slate-100 space-y-2">
          <div className="flex items-center gap-2">
            <Info className="h-4.5 w-4.5 shrink-0 text-[#2563EB]" aria-hidden="true" />
            <h3 className="text-base font-bold text-[#172033]">{t.explanationLabel}</h3>
          </div>
          <p className="text-base leading-relaxed text-[#334155]">{result.explanation}</p>
        </div>

        {/* Warning Signs */}
        <div className="pt-4 border-t border-slate-100 space-y-2">
          <div className="flex items-center gap-2">
            <Flag className={`h-4.5 w-4.5 shrink-0 ${styles.iconColor}`} aria-hidden="true" />
            <h3 className="text-base font-bold text-[#172033]">{t.redFlagsLabel}</h3>
          </div>
          {result.redFlags.length > 0 ? (
            <ul className="space-y-2 text-base leading-relaxed text-[#172033] list-disc pl-5 marker:text-[#64748B]">
              {result.redFlags.map((flag, idx) => (
                <li key={idx} className="pl-1">
                  {flag}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-base text-[#64748B] leading-relaxed">{t.noRedFlagsText}</p>
          )}
        </div>

        {/* Recommended Next Steps */}
        <div className="pt-4 border-t border-slate-100 space-y-2.5">
          <div className="flex items-center gap-2">
            <ListChecks className="h-4.5 w-4.5 shrink-0 text-[#2563EB]" aria-hidden="true" />
            <h3 className="text-base font-bold text-[#172033]">{t.whatToDoNowLabel}</h3>
          </div>
          <ol className="space-y-2.5">
            {result.whatToDoNow.map((step, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <span
                  className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums ${styles.stepBg} ${styles.stepText}`}
                >
                  {idx + 1}
                </span>
                <span className="text-base leading-relaxed text-[#172033] font-medium">
                  {step}
                </span>
              </li>
            ))}
          </ol>
        </div>

        {/* Quick Help Row */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="flex items-center gap-2">
            <PhoneCall className="h-4.5 w-4.5 shrink-0 text-[#E11D48]" aria-hidden="true" />
            <h3 className="text-base font-bold text-[#172033]">{t.getHelpLabel}</h3>
          </div>
          <p className="text-sm sm:text-base leading-relaxed text-[#64748B]">{t.getHelpBody}</p>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="tel:1930"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#E11D48] hover:bg-[#BE123C] text-white text-sm sm:text-base font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D48] focus-visible:ring-offset-2"
            >
              <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.call1930Button}</span>
            </a>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] hover:bg-[#FFE4E6] text-[#BE123C] text-sm sm:text-base font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D48] focus-visible:ring-offset-2"
            >
              <span>{t.reportPortalLink}</span>
              <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="pt-4 mt-auto border-t border-slate-100 flex flex-col gap-2.5">
          {(result.risk === 'HIGH' || result.risk === 'MEDIUM') && (
            <a
              href={buildWhatsAppWarningUrl(result.scamType, currentLanguage)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-base font-semibold shadow-2xs transition-colors text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] focus-visible:ring-offset-2"
            >
              <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.warnFamilyWhatsAppButton}</span>
            </a>
          )}

          <button
            type="button"
            onClick={handleCheckAnotherClick}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl border border-slate-200 bg-white hover:bg-[#F4F8FF] text-[#172554] text-base font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.checkAnotherButton}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
