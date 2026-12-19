import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import type {
  ApiErrorResponse,
  Language,
  ScamCheckResult,
  UploadedImage,
} from '../shared/types.ts';
import { createRateLimiter } from './rateLimiter.ts';
import {
  analyzeMessage,
  MissingApiKeyError,
  normalizeLanguage,
  RateLimitUpstreamError,
  sanitizeMessage,
  validateImage,
} from './scamAnalyzer.ts';

export interface CreateApiAppOptions {
  analyzer?: (
    message: string,
    language: Language,
    image?: UploadedImage
  ) => Promise<ScamCheckResult>;
  rateLimitMax?: number;
  rateLimitWindowMs?: number;
  enableLogs?: boolean;
}

function getLocalizedError(
  key: 'empty' | 'too_long' | 'image_type' | 'image_too_large' | 'rate_limited' | 'generic',
  language: Language
): string {
  if (language === 'hi') {
    switch (key) {
      case 'empty':
        return 'कृपया जांच के लिए कोई संदेश पेस्ट करें या स्क्रीनशॉट अपलोड करें।';
      case 'too_long':
        return 'संदेश बहुत लंबा है। कृपया 2,000 अक्षरों से कम का संदेश पेस्ट करें।';
      case 'image_type':
        return 'कृपया केवल PNG, JPG या WebP इमेज फ़ाइल ही अपलोड करें।';
      case 'image_too_large':
        return 'यह इमेज बहुत बड़ी है। कृपया 4 MB से छोटी स्क्रीनशॉट चुनें।';
      case 'rate_limited':
        return 'बहुत अधिक जांच हो गई हैं, कृपया कुछ सेकंड रुकें और फिर कोशिश करें।';
      default:
        return 'अभी संदेश की जांच नहीं हो सकी। कृपया कुछ सेकंड बाद दोबारा कोशिश करें।';
    }
  }
  switch (key) {
    case 'empty':
      return 'Please paste a message or upload a screenshot to check.';
    case 'too_long':
      return 'Message is too long. Please paste a message under 2,000 characters.';
    case 'image_type':
      return 'Please upload a valid PNG, JPEG, or WebP image file.';
    case 'image_too_large':
      return 'Image is too large. Please upload a screenshot smaller than 4 MB.';
    case 'rate_limited':
      return 'Too many checks, please wait a few seconds and try again.';
    default:
      return 'Could not check this message right now. Please try again in a few seconds.';
  }
}

export function createApiApp(options: CreateApiAppOptions = {}) {
  const app = express();
  const analyzer =
    options.analyzer ??
    ((msg, lang, image) => analyzeMessage(msg, lang, image ? { image } : undefined));
  const limiter = createRateLimiter({
    windowMs: options.rateLimitWindowMs ?? 60_000,
    maxRequests: options.rateLimitMax ?? 15,
  });
  const enableLogs = options.enableLogs ?? true;

  // Trust Cloud Run / reverse-proxy X-Forwarded-For header for accurate IP rate limiting
  app.set('trust proxy', 1);

  // Baseline security headers (avoid X-Frame-Options: DENY so iframe preview remains functional)
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  // 7mb covers up to 4 MB raw image (base64 ~5.33 MB) + 2 KB text safely
  app.use(express.json({ limit: '7mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json({ status: 'ok' });
  });

  app.post('/api/check', async (req: Request, res: Response) => {
    const startTime = Date.now();
    const body = (req.body ?? {}) as Record<string, unknown>;
    const language = normalizeLanguage(body.language);

    const clientKey = req.ip || 'unknown';
    const limitResult = limiter.check(clientKey);
    if (!limitResult.allowed) {
      res.setHeader('Retry-After', String(limitResult.retryAfterSeconds));
      const payload: ApiErrorResponse = {
        error: getLocalizedError('rate_limited', language),
        code: 'RATE_LIMITED',
      };
      return res.status(429).json(payload);
    }

    const hasRawMessage = typeof body.message === 'string' && body.message.trim().length > 0;
    const hasRawImage = body.image !== undefined && body.image !== null;

    if (!hasRawMessage && !hasRawImage) {
      const payload: ApiErrorResponse = {
        error: getLocalizedError('empty', language),
        code: 'INVALID_INPUT',
      };
      return res.status(400).json(payload);
    }

    let cleanedMessage = '';
    if (hasRawMessage) {
      const validation = sanitizeMessage(body.message);
      if (!validation.ok) {
        const key = validation.reason === 'too_long' ? 'too_long' : 'empty';
        const payload: ApiErrorResponse = {
          error: getLocalizedError(key, language),
          code: 'INVALID_INPUT',
        };
        return res.status(400).json(payload);
      }
      cleanedMessage = validation.value;
    }

    let validatedImage: UploadedImage | undefined;
    if (hasRawImage) {
      const imgValidation = validateImage(body.image);
      if (!imgValidation.ok) {
        const key = imgValidation.reason === 'too_large' ? 'image_too_large' : 'image_type';
        const payload: ApiErrorResponse = {
          error: getLocalizedError(key, language),
          code: 'INVALID_INPUT',
        };
        return res.status(400).json(payload);
      }
      validatedImage = imgValidation.value;
    }

    try {
      const result = await analyzer(cleanedMessage, language, validatedImage);

      if (enableLogs) {
        // Privacy guardrail: log ONLY non-PII operational metadata, never message text, image bytes, or IPs
        console.log(
          JSON.stringify({
            severity: 'INFO',
            event: 'scam_check_completed',
            language,
            hasText: cleanedMessage.length > 0,
            hasImage: Boolean(validatedImage),
            risk: result.risk,
            latencyMs: Date.now() - startTime,
          })
        );
      }

      return res.status(200).json(result);
    } catch (err) {
      const latencyMs = Date.now() - startTime;
      if (err instanceof RateLimitUpstreamError) {
        if (enableLogs) {
          console.warn(
            JSON.stringify({
              severity: 'WARNING',
              event: 'scam_check_rate_limited',
              language,
              latencyMs,
            })
          );
        }
        const payload: ApiErrorResponse = {
          error: getLocalizedError('rate_limited', language),
          code: 'RATE_LIMITED',
        };
        return res.status(429).json(payload);
      }

      if (enableLogs) {
        const errorType = err instanceof MissingApiKeyError ? 'MISSING_API_KEY' : 'UPSTREAM_ERROR';
        console.error(
          JSON.stringify({
            severity: 'ERROR',
            event: 'scam_check_failed',
            errorType,
            language,
            latencyMs,
          })
        );
      }

      const payload: ApiErrorResponse = {
        error: getLocalizedError('generic', language),
        code: 'UPSTREAM_ERROR',
      };
      return res.status(502).json(payload);
    }
  });

  // Handle malformed JSON or oversized body payloads cleanly without leaking stack traces
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    const expressErr = err as { type?: string; status?: number } | null;
    if (expressErr?.type === 'entity.too.large' || expressErr?.status === 413) {
      const payload: ApiErrorResponse = {
        error: getLocalizedError('image_too_large', 'en'),
        code: 'INVALID_INPUT',
      };
      return res.status(413).json(payload);
    }
    if (err instanceof SyntaxError && 'body' in err) {
      const payload: ApiErrorResponse = {
        error: getLocalizedError('empty', 'en'),
        code: 'INVALID_INPUT',
      };
      return res.status(400).json(payload);
    }
    return next(err);
  });

  return app;
}
