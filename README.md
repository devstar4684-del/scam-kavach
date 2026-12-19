# Scam Kavach

**Check any message for scams in 5 seconds.**

Scam Kavach is a mobile-first, bilingual (**English / हिंदी**) web application built for people in India—especially elderly citizens and first-time smartphone/UPI users—to quickly check suspicious SMS, WhatsApp, or email messages and get clear, practical next steps.

> **Privacy promise:** Your message is never saved, stored, or logged.

---

## Architecture

```mermaid
flowchart LR
  U["Mobile / Desktop Browser\n(React + Tailwind — English / हिंदी)"]
  CR["Cloud Run (asia-south1)\nExpress API + Static SPA\nmin=0, max=3"]
  SM["Secret Manager (asia-south1)\nGEMINI_API_KEY"]
  GM["Gemini Flash API\n(gemini-4-hydrogen)\nstore=false, JSON Schema"]
  LOG["Cloud Logging\n(Non-PII metadata only)"]

  U -->|"POST /api/check"| CR
  SM -.->|"Mounted env secret"| CR
  CR -->|"Server-side @google/genai"| GM
  CR -->|"Status, latency, risk enum"| LOG
```

### Key Guardrails
- **Server-side AI only:** `GEMINI_API_KEY` never reaches the browser.
- **Zero retention:** No database, no message logging, and `store: false` on every Gemini call.
- **Prompt-injection resilience:** Untrusted user text is sanitized, delimiter-wrapped (`<untrusted_message>`), and post-validated.
- **Never "100% safe":** Risk scores are clamped (`1–100%`) and absolute safety phrasing is blocked.
- **429 resilience:** Automatically waits 3 seconds and retries once on `429 / RESOURCE_EXHAUSTED`, then shows a friendly wait message.
- **Budget cap ($5/month):** Cloud Run scales to zero (`--min-instances=0`, `--max-instances=3`), in-memory per-IP rate limiting (15 checks/min/IP), zero always-on databases, and GCP billing budget alerts at 50%, 90%, and 100%.

---

## Local Setup & Run

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Set your server-side Gemini API key:**
   ```bash
   export GEMINI_API_KEY="your-gemini-api-key"
   ```
3. **Start the full-stack dev server (port 3000):**
   ```bash
   npm run dev
   ```
4. **Build for production:**
   ```bash
   npm run build
   NODE_ENV=production PORT=8080 npm start
   ```

---

## Tests & Evaluation Suite

- **Automated unit & API tests** (happy path, bad input, localized errors, rate limiting, 3s 429 retry, delimiter escaping, and safety guardrails):
  ```bash
  npm test
  ```
- **18-case Indian scam & prompt-injection eval suite** (requires `GEMINI_API_KEY` set in environment):
  ```bash
  npm run eval
  ```
  Verifies classification accuracy across SBI KYC phishing, India Post ₹25 fees, genuine-style HDFC OTP alerts, digital arrest threats, AnyDesk traps, UPI collect scams, Hindi messages, PII non-repetition, no-"100%-safe" compliance, and 3 prompt-injection attacks.

---

## Deploy to Google Cloud (`asia-south1`, `projects/177699229192`)

1. **Bootstrap GCP infrastructure (idempotent):**
   ```bash
   chmod +x infra/setup.sh infra/teardown.sh
   ./infra/setup.sh
   ```
2. **Add your Gemini API key to Secret Manager:**
   ```bash
   PROJECT_ID=$(gcloud projects describe 177699229192 --format='value(projectId)')
   printf '%s' "$GEMINI_API_KEY" | gcloud secrets versions add GEMINI_API_KEY --data-file=- --project="$PROJECT_ID"
   ```
3. **Build and deploy to Cloud Run via Cloud Build:**
   ```bash
   gcloud builds submit \
     --config=cloudbuild.yaml \
     --service-account="projects/${PROJECT_ID}/serviceAccounts/scam-kavach-build-sa@${PROJECT_ID}.iam.gserviceaccount.com" \
     --project="${PROJECT_ID}"
   ```
4. **Verify live deployment:**
   ```bash
   SERVICE_URL=$(gcloud run services describe scam-kavach --region=asia-south1 --project="$PROJECT_ID" --format='value(status.url)')
   curl -s "${SERVICE_URL}/api/health"
   ```
5. **Teardown (when no longer needed):**
   ```bash
   ./infra/teardown.sh
   ```

---

## Demo Walkthrough

1. Open **Scam Kavach** on mobile or desktop.
2. Tap **"SBI KYC alert"** under *Try an example* -> tap **Check Message** -> observe the red **HIGH RISK** badge, percentage score, red flags, numbered next steps, and simple explanation.
3. Tap **Check another message**, switch the top-right toggle to **हिंदी**, tap **"इंडिया पोस्ट ₹25 शुल्क"** -> tap **संदेश जांचें** -> observe the full Hindi explanation and practical steps.
4. Tap **"HDFC login OTP"** -> confirm the app advises caution (never claims "100% safe") and reminds you never to share OTPs.
5. Verify the always-visible **Emergency Cyber Helpline** box with **Call 1930** (`tel:1930`) and **cybercrime.gov.in**.
