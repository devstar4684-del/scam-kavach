import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  ClipboardPaste,
  Globe,
  Landmark,
  Loader2,
  Lock,
  Mail,
  MessageSquare,
  Search,
  ShieldCheck,
  UploadCloud,
  X,
} from 'lucide-react';
import type {
  AllowedImageMimeType,
  ApiErrorResponse,
  Language,
  ScamCheckResult,
} from '../shared/types.ts';
import { EXAMPLE_MESSAGES, TRANSLATIONS } from './i18n/translations.ts';
import { ResultCard } from './components/ResultCard.tsx';
import { HelpAndHelpline } from './components/HelpAndHelpline.tsx';
import { ShieldIllustration } from './components/ShieldIllustration.tsx';

const MAX_LENGTH = 2000;
const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB
const TEXTAREA_MIN_HEIGHT = 128;
const ALLOWED_IMAGE_TYPES: readonly AllowedImageMimeType[] = [
  'image/png',
  'image/jpeg',
  'image/webp',
];

interface AttachedScreenshot {
  fileName: string;
  fileSize: number;
  mimeType: AllowedImageMimeType;
  base64Data: string;
  previewUrl: string;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function ExampleIcon({ id }: { id: string }) {
  if (id === 'sbi-kyc') {
    return <MessageSquare className="h-4 w-4 text-[#2563EB] shrink-0" aria-hidden="true" />;
  }
  if (id === 'india-post') {
    return <Mail className="h-4 w-4 text-[#2563EB] shrink-0" aria-hidden="true" />;
  }
  return <Landmark className="h-4 w-4 text-[#2563EB] shrink-0" aria-hidden="true" />;
}

export default function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [message, setMessage] = useState('');
  const [screenshot, setScreenshot] = useState<AttachedScreenshot | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'checking' | 'success' | 'error'>('idle');
  const [result, setResult] = useState<ScamCheckResult | null>(null);
  const [resultLanguage, setResultLanguage] = useState<Language>('en');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [clipboardNotice, setClipboardNotice] = useState<string | null>(null);
  const [justPasted, setJustPasted] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const resultAnchorRef = useRef<HTMLDivElement | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  const t = TRANSLATIONS[language];
  const hasText = message.trim().length > 0;
  const hasInput = hasText || screenshot !== null;
  const isChecking = status === 'checking';

  useEffect(() => {
    previewUrlRef.current = screenshot?.previewUrl ?? null;
  }, [screenshot]);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  // Auto-grow textarea with content while maintaining at least 160px height
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) {
      return;
    }
    el.style.height = 'auto';
    el.style.height = `${Math.max(TEXTAREA_MIN_HEIGHT, el.scrollHeight)}px`;
  }, [message]);

  function clearScreenshot() {
    if (screenshot?.previewUrl) {
      URL.revokeObjectURL(screenshot.previewUrl);
    }
    setScreenshot(null);
    setUploadError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  function processImageFile(file: File | undefined) {
    if (!file) {
      return;
    }

    setUploadError(null);
    setErrorMessage(null);

    if (!ALLOWED_IMAGE_TYPES.includes(file.type as AllowedImageMimeType)) {
      setUploadError(t.imageTypeError);
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setUploadError(t.imageSizeError);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        setUploadError(t.imageReadError);
        return;
      }
      const commaIdx = reader.result.indexOf(',');
      const base64Data = commaIdx >= 0 ? reader.result.slice(commaIdx + 1) : reader.result;
      if (!base64Data) {
        setUploadError(t.imageReadError);
        return;
      }

      if (screenshot?.previewUrl) {
        URL.revokeObjectURL(screenshot.previewUrl);
      }

      const previewUrl = URL.createObjectURL(file);
      setScreenshot({
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type as AllowedImageMimeType,
        base64Data,
        previewUrl,
      });
      if (status === 'error') {
        setStatus('idle');
      }
    };
    reader.onerror = () => {
      setUploadError(t.imageReadError);
    };
    reader.readAsDataURL(file);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    processImageFile(file);
  }

  function handleDragOver(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    if (!isChecking) {
      setIsDragging(true);
    }
  }

  function handleDragLeave(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    if (isChecking) {
      return;
    }
    const file = e.dataTransfer.files?.[0];
    processImageFile(file);
  }

  async function handlePaste() {
    setClipboardNotice(null);
    if (!navigator.clipboard || typeof navigator.clipboard.readText !== 'function') {
      setClipboardNotice(t.clipboardDenied);
      textareaRef.current?.focus();
      return;
    }
    try {
      const clipText = await navigator.clipboard.readText();
      if (!clipText || clipText.trim().length === 0) {
        setClipboardNotice(t.clipboardEmpty);
        return;
      }
      setMessage(clipText.slice(0, MAX_LENGTH));
      setErrorMessage(null);
      setJustPasted(true);
      window.setTimeout(() => setJustPasted(false), 1800);
      textareaRef.current?.focus();
    } catch {
      setClipboardNotice(t.clipboardDenied);
      textareaRef.current?.focus();
    }
  }

  function handleSelectExample(text: string) {
    setMessage(text);
    setClipboardNotice(null);
    setUploadError(null);
    setErrorMessage(null);
    if (status === 'error') {
      setStatus('idle');
    }
    textareaRef.current?.focus();
  }

  function handleCheckAnother() {
    setMessage('');
    clearScreenshot();
    setResult(null);
    setErrorMessage(null);
    setClipboardNotice(null);
    setStatus('idle');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => textareaRef.current?.focus(), 150);
  }

  function scrollResultIntoViewOnNarrowScreens() {
    if (window.innerWidth < 1024) {
      window.setTimeout(() => {
        resultAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  }

  async function runCheck(targetLanguage: Language = language) {
    const trimmed = message.trim();
    if ((!trimmed && !screenshot) || isChecking) {
      return;
    }

    setStatus('checking');
    setErrorMessage(null);
    setUploadError(null);
    setClipboardNotice(null);

    try {
      const response = await fetch('/api/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed || undefined,
          image: screenshot
            ? {
                mimeType: screenshot.mimeType,
                data: screenshot.base64Data,
              }
            : undefined,
          language: targetLanguage,
        }),
      });

      const data = (await response.json()) as ScamCheckResult | ApiErrorResponse;

      if (!response.ok) {
        const apiError = (data as ApiErrorResponse)?.error || TRANSLATIONS[targetLanguage].networkError;
        setErrorMessage(apiError);
        setStatus('error');
        scrollResultIntoViewOnNarrowScreens();
        return;
      }

      setResult(data as ScamCheckResult);
      setResultLanguage(targetLanguage);
      setStatus('success');
      scrollResultIntoViewOnNarrowScreens();
    } catch {
      setErrorMessage(TRANSLATIONS[targetLanguage].networkError);
      setStatus('error');
      scrollResultIntoViewOnNarrowScreens();
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void runCheck(language);
  }

  return (
    <div className="min-h-screen flex flex-col text-[#172033]">
      {/* Sticky Navigation Header */}
      <header className="sticky top-0 z-30 w-full bg-white/90 backdrop-blur-md border-b border-[#E2E8F0]">
        <div className="max-w-[1160px] mx-auto px-4 lg:px-6 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white shadow-[0_6px_16px_rgba(37,99,235,0.28)]">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <span className="block text-lg sm:text-xl font-extrabold tracking-tight text-[#172554] leading-tight truncate">
                {t.appName}
              </span>
              <p className="text-xs sm:text-sm text-[#64748B] leading-snug truncate">
                {t.tagline}
              </p>
            </div>
          </div>

          {/* Language Switcher */}
          <div
            role="group"
            aria-label="Language"
            className="inline-flex items-center p-1 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] shadow-2xs shrink-0"
          >
            <button
              type="button"
              onClick={() => setLanguage('en')}
              aria-pressed={language === 'en'}
              className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 sm:px-4 rounded-full text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                language === 'en'
                  ? 'bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white shadow-xs'
                  : 'text-[#172033] hover:text-[#2563EB]'
              }`}
            >
              {language === 'en' && (
                <Globe className="hidden sm:block h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>English</span>
            </button>
            <button
              type="button"
              onClick={() => setLanguage('hi')}
              aria-pressed={language === 'hi'}
              className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 sm:px-4 rounded-full text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                language === 'hi'
                  ? 'bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white shadow-xs'
                  : 'text-[#172033] hover:text-[#2563EB]'
              }`}
            >
              {language === 'hi' && (
                <Globe className="hidden sm:block h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>हिंदी</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Dashboard */}
      <main className="flex-1 w-full max-w-[1160px] mx-auto px-4 lg:px-6 py-4 lg:py-5 space-y-4 lg:space-y-5">
        {/* Two-Column Desktop Split — exact 50/50 aligned with bottom row and equal height */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-5 items-stretch">
          {/* LEFT CARD: Message Checker */}
          <section
            aria-labelledby="hero-heading"
            className="bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_8px_28px_rgba(23,37,84,0.06)] p-4 sm:p-5 flex flex-col"
          >
            <div>
              <h1
                id="hero-heading"
                className="text-xl sm:text-[26px] font-extrabold tracking-tight text-[#172554] leading-tight text-balance"
              >
                {t.heroTitlePrefix}{' '}
                <span className="bg-gradient-to-r from-[#2563EB] to-[#0284C7] bg-clip-text text-transparent">
                  {t.heroTitleAccent}
                </span>
              </h1>
              <p className="mt-1.5 text-sm sm:text-[15px] leading-snug text-[#64748B]">
                {t.heroSubtitle}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-3.5 space-y-3 flex-1 flex flex-col">
              {/* Label + Paste / Clear Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="scam-message-input"
                  className="text-sm sm:text-base font-semibold text-[#172033]"
                >
                  {t.inputLabel}
                </label>

                <div className="flex items-center gap-2 shrink-0">
                  {hasText && !isChecking && (
                    <button
                      type="button"
                      onClick={() => {
                        setMessage('');
                        setClipboardNotice(null);
                        textareaRef.current?.focus();
                      }}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[36px] px-3 rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] text-xs sm:text-sm font-semibold hover:text-[#172033] hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                    >
                      <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{t.clearButton}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => void handlePaste()}
                    disabled={isChecking}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[36px] px-3.5 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB] text-xs sm:text-sm font-semibold hover:bg-[#DBEAFE] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                  >
                    {justPasted ? (
                      <Check className="h-4 w-4 text-[#059669] shrink-0" aria-hidden="true" />
                    ) : (
                      <ClipboardPaste className="h-4 w-4 text-[#2563EB] shrink-0" aria-hidden="true" />
                    )}
                    <span>{justPasted ? t.pastedFeedback : t.pasteButton}</span>
                  </button>
                </div>
              </div>

              {/* Compact Auto-Growing Textarea */}
              <div>
                <textarea
                  ref={textareaRef}
                  id="scam-message-input"
                  rows={4}
                  maxLength={MAX_LENGTH}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (clipboardNotice) setClipboardNotice(null);
                  }}
                  placeholder={`${t.inputPlaceholder}…`}
                  disabled={isChecking}
                  className="w-full min-h-[128px] rounded-xl border border-[#CBD5E1] bg-[#F8FBFF] px-3.5 py-3 text-sm sm:text-[15px] leading-relaxed text-[#172033] placeholder:text-[#64748B] shadow-2xs transition-colors focus:bg-white focus:border-[#2563EB] focus:outline-none focus:ring-3 focus:ring-[#2563EB]/15 disabled:bg-slate-50 disabled:text-slate-500 resize-none overflow-hidden"
                />

                <div className="mt-1 flex flex-wrap items-center justify-between gap-2 min-h-[18px]">
                  <p className="text-xs sm:text-sm text-[#64748B]" role="status" aria-live="polite">
                    {clipboardNotice ?? ''}
                  </p>
                  <p className="text-xs text-[#64748B] tabular-nums shrink-0">
                    {message.length} / {MAX_LENGTH} {t.charLimitHint}
                  </p>
                </div>
              </div>

              {/* Dashed Drag-and-Drop Screenshot Upload Zone */}
              <div className="space-y-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileChange}
                  className="sr-only"
                  aria-label={t.uploadScreenshotButton}
                />

                {!screenshot && (
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`rounded-xl border-2 border-dashed px-3.5 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-2.5 transition-colors ${
                      isDragging
                        ? 'border-[#2563EB] bg-[#EFF6FF]'
                        : 'border-[#BFDBFE] bg-[#F8FBFF] hover:border-[#60A5FA] hover:bg-[#EFF6FF]/60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 text-center sm:text-left min-w-0">
                      <div className="hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-[#DBEAFE] text-[#2563EB] shadow-2xs">
                        <UploadCloud className="h-4.5 w-4.5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-[#172033]">
                          {t.uploadDropHint}
                        </p>
                        <p className="text-[11px] text-[#64748B]">
                          {t.uploadScreenshotHint}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isChecking}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 rounded-lg bg-white border border-[#93C5FD] hover:bg-[#EFF6FF] text-[#2563EB] text-xs sm:text-sm font-semibold shadow-2xs transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                    >
                      <UploadCloud className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{t.uploadScreenshotButton}</span>
                    </button>
                  </div>
                )}

                {uploadError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] p-4 text-sm sm:text-base text-[#9F1239]"
                  >
                    <AlertCircle className="h-5 w-5 text-[#E11D48] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{uploadError}</span>
                  </div>
                )}

                {screenshot && (
                  <div className="flex items-center justify-between gap-3 rounded-xl bg-[#172554] text-white p-3 shadow-[0_10px_24px_rgba(23,37,84,0.16)]">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={screenshot.previewUrl}
                        alt={screenshot.fileName}
                        referrerPolicy="no-referrer"
                        className="h-14 w-14 rounded-lg object-cover border border-white/20 bg-white shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm sm:text-base font-semibold text-white truncate">
                          {screenshot.fileName}
                        </p>
                        <p className="text-xs sm:text-sm text-[#BAE6FD] tabular-nums">
                          {formatFileSize(screenshot.fileSize)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isChecking}
                      onClick={clearScreenshot}
                      aria-label={t.removeScreenshotLabel}
                      title={t.removeScreenshotLabel}
                      className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20 disabled:opacity-50 transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                    >
                      <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              {/* Large Gradient Blue Primary Action */}
              <div>
                <button
                  type="submit"
                  disabled={!hasInput || isChecking}
                  className="w-full h-[46px] px-5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:from-[#1D4ED8] hover:to-[#172554] active:scale-[0.995] disabled:from-slate-200 disabled:to-slate-200 disabled:text-slate-500 disabled:shadow-none disabled:cursor-not-allowed text-white text-sm sm:text-base font-bold shadow-[0_8px_20px_rgba(37,99,235,0.24)] inline-flex items-center justify-center gap-2 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
                >
                  {isChecking ? (
                    <Loader2 className="h-4.5 w-4.5 animate-spin shrink-0" aria-hidden="true" />
                  ) : (
                    <Search className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>{isChecking ? t.checkingButton : t.checkButton}</span>
                </button>
              </div>
            </form>

            {/* Hairline Divider + 3 Clickable Example Messages */}
            <div className="mt-4">
              <div className="flex items-center gap-3 mb-2.5">
                <span className="h-px flex-1 bg-[#E2E8F0]" aria-hidden="true" />
                <span className="text-xs sm:text-[13px] font-medium text-[#64748B] whitespace-nowrap">
                  {t.tryExamplesLabel}
                </span>
                <span className="h-px flex-1 bg-[#E2E8F0]" aria-hidden="true" />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {EXAMPLE_MESSAGES.map((example) => (
                  <button
                    key={example.id}
                    type="button"
                    disabled={isChecking}
                    onClick={() => handleSelectExample(example.text)}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3 rounded-lg border border-[#DBEAFE] bg-[#F8FBFF] hover:bg-[#EFF6FF] hover:border-[#93C5FD] text-[#172554] hover:text-[#2563EB] text-xs sm:text-[13px] font-semibold transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                  >
                    <ExampleIcon id={example.id} />
                    <span>{language === 'hi' ? example.labelHi : example.labelEn}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* RIGHT CARD: Result Display (equal height with Left Card) */}
          <div ref={resultAnchorRef} className="scroll-mt-24 min-w-0 flex flex-col">
            {status === 'idle' && (
              <section
                aria-label={t.resultHeading}
                className="relative flex-1 overflow-hidden bg-gradient-to-b from-[#F4F8FF] via-white to-[#F8FBFF] rounded-2xl border border-[#DBEAFE] shadow-[0_8px_28px_rgba(37,99,235,0.08)] p-5 sm:p-6 flex flex-col items-center justify-center text-center min-h-[300px]"
              >
                <div
                  className="pointer-events-none absolute inset-0 cyber-grid-bg opacity-80"
                  aria-hidden="true"
                />
                <div className="relative z-10 flex flex-col items-center">
                  <ShieldIllustration className="w-full" />
                  <h2 className="mt-2 text-lg sm:text-xl font-bold text-[#172554] text-balance">
                    {t.emptyResultTitle}
                  </h2>
                  <p className="mt-1.5 max-w-sm text-sm sm:text-[15px] leading-snug text-[#64748B]">
                    {t.emptyResultSubtitle}
                  </p>
                  <p className="mt-4 pt-3.5 border-t border-[#DBEAFE] w-full max-w-xs text-xs sm:text-sm text-[#64748B] flex items-center justify-center gap-1.5">
                    <Lock className="h-3.5 w-3.5 text-[#2563EB] shrink-0" aria-hidden="true" />
                    <span>{t.emptyResultNote}</span>
                  </p>
                </div>
              </section>
            )}

            {status === 'checking' && (
              <section
                aria-live="polite"
                aria-label={t.checkingResultTitle}
                className="animate-panel-in flex-1 bg-white rounded-2xl border border-[#DBEAFE] shadow-[0_8px_28px_rgba(37,99,235,0.08)] p-5 sm:p-6 flex flex-col items-center justify-center text-center min-h-[300px]"
              >
                <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#EFF6FF] to-[#E0F2FE] border border-[#BFDBFE] text-[#2563EB]">
                  <Loader2 className="h-8 w-8 animate-spin" aria-hidden="true" />
                </div>
                <h2 className="mt-4 text-lg sm:text-xl font-bold text-[#172554]">
                  {t.checkingResultTitle}
                </h2>
                <p className="mt-1.5 max-w-sm text-sm sm:text-[15px] leading-snug text-[#64748B]">
                  {t.checkingResultSubtitle}
                </p>
              </section>
            )}

            {status === 'error' && errorMessage && (
              <section
                role="alert"
                className="animate-panel-in flex-1 bg-gradient-to-br from-[#FFF1F2] to-[#FFFFFF] rounded-2xl border border-[#FECDD3] shadow-[0_8px_28px_rgba(225,29,72,0.08)] p-5 sm:p-6 flex flex-col items-center justify-center text-center min-h-[300px] gap-4"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFE4E6] text-[#E11D48]">
                  <AlertCircle className="h-7 w-7" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#BE123C]">{t.errorTitle}</h2>
                  <p className="mt-1.5 max-w-md text-sm sm:text-base text-[#172033] leading-relaxed">
                    {errorMessage}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void runCheck(language)}
                  className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl bg-[#E11D48] hover:bg-[#BE123C] text-white text-sm sm:text-base font-semibold shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D48] focus-visible:ring-offset-2"
                >
                  {t.retryButton}
                </button>
              </section>
            )}

            {status === 'success' && result && (
              <ResultCard
                result={result}
                resultLanguage={resultLanguage}
                currentLanguage={language}
                t={t}
                onCheckAnother={handleCheckAnother}
                onRecheckInCurrentLanguage={() => void runCheck(language)}
              />
            )}
          </div>
        </div>

        {/* Bottom Instructional & Emergency Helpline Row */}
        <HelpAndHelpline t={t} />
      </main>

      {/* Quiet Privacy Footer */}
      <footer className="border-t border-[#E2E8F0] bg-white/80 mt-auto">
        <div className="max-w-[1160px] mx-auto px-4 lg:px-6 py-3 flex items-center justify-center gap-2 text-center text-xs sm:text-sm font-medium text-[#64748B]">
          <Lock className="h-4 w-4 text-[#2563EB] shrink-0" aria-hidden="true" />
          <span>{t.footerPrivacy}</span>
        </div>
      </footer>
    </div>
  );
}
