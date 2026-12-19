#!/usr/bin/env bash
# Clean teardown script for Scam Kavach GCP resources.
set -euo pipefail

PROJECT_NUMBER="${PROJECT_NUMBER:-177699229192}"
PROJECT_ID="${PROJECT_ID:-$(gcloud projects describe "${PROJECT_NUMBER}" --format='value(projectId)')}"
REGION="${REGION:-asia-south1}"
SERVICE_NAME="scam-kavach"
AR_REPO="scam-kavach"
SECRET_NAME="GEMINI_API_KEY"
RUNTIME_SA_EMAIL="scam-kavach-run-sa@${PROJECT_ID}.iam.gserviceaccount.com"
BUILD_SA_EMAIL="scam-kavach-build-sa@${PROJECT_ID}.iam.gserviceaccount.com"

echo "Tearing down Scam Kavach resources in project ${PROJECT_ID} (${REGION})..."

# Delete the Cloud Run service if it exists
gcloud run services delete "${SERVICE_NAME}" \
  --region="${REGION}" \
  --project="${PROJECT_ID}" \
  --quiet || true

# Delete the Artifact Registry Docker repository and stored images
gcloud artifacts repositories delete "${AR_REPO}" \
  --location="${REGION}" \
  --project="${PROJECT_ID}" \
  --quiet || true

# Delete the Secret Manager secret
gcloud secrets delete "${SECRET_NAME}" \
  --project="${PROJECT_ID}" \
  --quiet || true

# Delete dedicated runtime service account
gcloud iam service-accounts delete "${RUNTIME_SA_EMAIL}" \
  --project="${PROJECT_ID}" \
  --quiet || true

# Delete dedicated build deployer service account
gcloud iam service-accounts delete "${BUILD_SA_EMAIL}" \
  --project="${PROJECT_ID}" \
  --quiet || true

echo "Teardown complete. Note: Billing budget alert is kept intentionally for spend safety."
