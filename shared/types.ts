export type Language = 'en' | 'hi';

export type RiskLevel = 'HIGH' | 'MEDIUM' | 'LOW';

export type AllowedImageMimeType = 'image/png' | 'image/jpeg' | 'image/webp';

export interface UploadedImage {
  mimeType: AllowedImageMimeType;
  data: string; // Base64-encoded image bytes without data URL prefix
}

export interface ScamCheckRequest {
  message?: string;
  image?: UploadedImage;
  language: Language;
}

export interface ScamCheckResult {
  risk: RiskLevel;
  score: number;
  scamType: string;
  redFlags: string[];
  whatToDoNow: string[];
  explanation: string;
}

export type ApiErrorCode = 'INVALID_INPUT' | 'RATE_LIMITED' | 'UPSTREAM_ERROR';

export interface ApiErrorResponse {
  error: string;
  code: ApiErrorCode;
}
