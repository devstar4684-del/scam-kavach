# Architecture & Engineering Decisions (DECISIONS.md)

This document records the key architectural choices, trade-offs, and budget/privacy guardrails for **Scam Kavach**.

---

## 1. Build Type: Web App with Gemini Features (Not Agentic ADK)
- **Choice:** Single-turn server-side Gemini Flash call behind an Express API + React SPA.
- **Why:** Users expect a clear answer in **5 seconds**. Multi-step agent loops or tool calls would increase latency and token spend without improving classification quality on pasted SMS/WhatsApp text.
- **Trade-off:** Does not fetch external URLs directly (which also avoids SSRF risks and prevents exposing server IPs to attacker phishing domains).

## 2. Single-Container TypeScript Stack (React + Vite + Express)
- **Choice:** One Node.js 22 container serving both the compiled Vite frontend (`dist/`) and `/api/*` routes.
- **Why:** Eliminates CORS complexity, avoids maintaining two Cloud Run services or Firebase Hosting + Cloud Run wiring, and runs identically in local dev, AI Studio preview (port 3000), and Cloud Run (port 8080).

## 3. Gemini Flash (`gemini-4-hydrogen`) via `@google/genai` Interactions API
- **Choice:** `ai.interactions.create` with `model: "gemini-4-hydrogen"`, `store: false`, `generation_config: { thinking_level: "low" }`, and strict JSON `response_format` schema.
- **Why:**
  - `store: false` guarantees zero server-side retention of user messages.
  - `thinking_level: "low"` achieves fast sub-5-second responses and low token usage.
  - Note on sampling: `gemini-4-hydrogen` does not accept the deprecated `temperature` parameter; deterministic schema adherence and low-thinking reasoning provide consistent structured results instead.
- **Alternative Considered:** Vertex AI IAM-authenticated endpoint. Chose Secret Manager `GEMINI_API_KEY` for unified code across AI Studio and Cloud Run with minimal setup overhead.

## 4. Strict Zero-Persistence Privacy (No Database)
- **Choice:** Intentionally omitted Firestore, Cloud SQL, Cloud Storage, and user authentication.
- **Why:** Aligns directly with the user-facing pledge (*"Private & safe: your message is never saved or stored"*) and India's DPDP Act 2023 data-minimization principle. Also keeps infrastructure cost near $0/month.
- **Logging Policy:** Cloud Logging records only `{ event, language, risk, latencyMs }`—never message bodies or user IP addresses.

## 5. Abuse Protection Inside the $5/Month Hard Budget
- **Choice:** In-memory per-IP sliding-window rate limiter (15 checks/minute/IP) + Cloud Run `--min-instances=0 --max-instances=3` + 2,000-character message cap + GCP billing budget alerts at 50% ($2.50), 90% ($4.50), and 100% ($5.00).
- **Why:** Protects against runaway costs without introducing Memorystore/Redis (~$35+/month) or user-facing CAPTCHA friction for elderly users.
- **Trade-off:** In-memory rate limits are per container instance (sufficient alongside `--max-instances=3`).

## 6. Full Bilingual UX (English & हिंदी)
- **Choice:** Switching the header toggle translates both the entire UI and the Gemini result, and includes `Noto Sans Devanagari` web fonts.
- **Why:** Elderly and first-time smartphone users in India who prefer Hindi need every button, step, and helpline prompt in Hindi—not just the AI output.
