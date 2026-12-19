#!/usr/bin/env bash
# Idempotent Google Cloud bootstrap script for Scam Kavach.
# Target: projects/177699229192 | Region: asia-south1 (Mumbai) | Hard budget cap: $5/month.
set -euo pipefail

# Resolve numeric project number 177699229192 to its GCP Project ID (or accept PROJECT_ID override)
PROJECT_NUMBER="${PROJECT_NUMBER:-177699229192}"
PROJECT_ID="${PROJECT_ID:-$(gcloud projects describe "${PROJECT_NUMBER}" --format='value(projectId)')}"
REGION="${REGION:-asia-south1}"
SERVICE_NAME="scam-kavach"
AR_REPO="scam-kavach"
SECRET_NAME="GEMINI_API_KEY"
RUNTIME_SA_NAME="scam-kavach-run-sa"
RUNTIME_SA_EMAIL="${RUNTIME_SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com"
BUILD_SA_NAME="scam-kavach-build-sa"
BUILD_SA_EMAIL="${BUILD_SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com"

echo "Bootstrapping Scam Kavach in project ${PROJECT_ID} (${PROJECT_NUMBER}), region ${REGION}..."

# Set active gcloud project so all subsequent commands target the right project
gcloud config set project "${PROJECT_ID}"

# Set default Cloud Run region to Mumbai (asia-south1) for low latency across India
gcloud config set run/region "${REGION}"

# Enable only the required GCP APIs (no database or always-on compute APIs)
gcloud services enable \
  run.googleapis.com \
  artifactregistry.googleapis.com \
  cloudbuild.googleapis.com \
  secretmanager.googleapis.com \
  billingbudgets.googleapis.com \
  logging.googleapis.com \
  monitoring.googleapis.com \
  --project="${PROJECT_ID}"

# Create dedicated least-privilege runtime service account for Cloud Run (idempotent)
if ! gcloud iam service-accounts describe "${RUNTIME_SA_EMAIL}" --project="${PROJECT_ID}" >/dev/null 2>&1; then
  gcloud iam service-accounts create "${RUNTIME_SA_NAME}" \
    --display-name="Scam Kavach Cloud Run Runtime SA" \
    --project="${PROJECT_ID}"
fi

# Create dedicated least-privilege CI/CD service account for Cloud Build (idempotent)
if ! gcloud iam service-accounts describe "${BUILD_SA_EMAIL}" --project="${PROJECT_ID}" >/dev/null 2>&1; then
  gcloud iam service-accounts create "${BUILD_SA_NAME}" \
    --display-name="Scam Kavach Cloud Build Deployer SA" \
    --project="${PROJECT_ID}"
fi

# Create regional Artifact Registry Docker repository in asia-south1 (idempotent)
if ! gcloud artifacts repositories describe "${AR_REPO}" --location="${REGION}" --project="${PROJECT_ID}" >/dev/null 2>&1; then
  gcloud artifacts repositories create "${AR_REPO}" \
    --repository-format=docker \
    --location="${REGION}" \
    --description="Container images for Scam Kavach" \
    --project="${PROJECT_ID}"
fi

# Create Secret Manager secret with user-managed replication strictly in asia-south1 (idempotent)
if ! gcloud secrets describe "${SECRET_NAME}" --project="${PROJECT_ID}" >/dev/null 2>&1; then
  gcloud secrets create "${SECRET_NAME}" \
    --replication-policy="user-managed" \
    --locations="${REGION}" \
    --project="${PROJECT_ID}"
fi

# Grant Cloud Run runtime SA read-only access ONLY to the GEMINI_API_KEY secret
gcloud secrets add-iam-policy-binding "${SECRET_NAME}" \
  --member="serviceAccount:${RUNTIME_SA_EMAIL}" \
  --role="roles/secretmanager.secretAccessor" \
  --project="${PROJECT_ID}"

# Grant Cloud Run runtime SA permission to emit structured operational logs
gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${RUNTIME_SA_EMAIL}" \
  --role="roles/logging.logWriter" \
  --condition=None

# Grant Cloud Build SA permission to push images only to our Artifact Registry repo
gcloud artifacts repositories add-iam-policy-binding "${AR_REPO}" \
  --location="${REGION}" \
  --member="serviceAccount:${BUILD_SA_EMAIL}" \
  --role="roles/artifactregistry.writer" \
  --project="${PROJECT_ID}"

# Grant Cloud Build SA permission to deploy Cloud Run services
gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${BUILD_SA_EMAIL}" \
  --role="roles/run.developer" \
  --condition=None

# Grant Cloud Build SA permission to attach the dedicated runtime SA to Cloud Run
gcloud iam service-accounts add-iam-policy-binding "${RUNTIME_SA_EMAIL}" \
  --member="serviceAccount:${BUILD_SA_EMAIL}" \
  --role="roles/iam.serviceAccountUser" \
  --project="${PROJECT_ID}"

# Grant Cloud Build SA permission to write build logs
gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${BUILD_SA_EMAIL}" \
  --role="roles/logging.logWriter" \
  --condition=None

# Look up the linked billing account to create the $5 monthly budget alert
BILLING_ACCOUNT="$(gcloud billing projects describe "${PROJECT_ID}" --format='value(billingAccountName)' | sed 's|billingAccounts/||')"

if [[ -n "${BILLING_ACCOUNT}" ]]; then
  # Check if the Scam Kavach $5 budget already exists before creating (idempotent)
  EXISTING_BUDGET="$(gcloud billing budgets list --billing-account="${BILLING_ACCOUNT}" --filter='displayName="Scam Kavach $5 Monthly Cap"' --format='value(name)' || true)"
  if [[ -z "${EXISTING_BUDGET}" ]]; then
    # Create $5 USD monthly budget with alerts at 50% ($2.50), 90% ($4.50), and 100% ($5.00)
    gcloud billing budgets create \
      --billing-account="${BILLING_ACCOUNT}" \
      --display-name="Scam Kavach \$5 Monthly Cap" \
      --budget-amount=5USD \
      --filter-projects="projects/${PROJECT_NUMBER}" \
      --threshold-rule=percent=0.5,basis=current-spend \
      --threshold-rule=percent=0.9,basis=current-spend \
      --threshold-rule=percent=1.0,basis=current-spend
  else
    echo "Budget 'Scam Kavach \$5 Monthly Cap' already exists; skipping creation."
  fi
else
  echo "WARNING: No linked billing account found for ${PROJECT_ID}; skipping budget alert creation."
fi

cat <<EOF

Bootstrap complete! Next steps:
1. Store your Gemini API key securely in Secret Manager (never commit it to git):
   printf '%s' 'YOUR_GEMINI_API_KEY' | gcloud secrets versions add ${SECRET_NAME} --data-file=- --project=${PROJECT_ID}
2. Build and deploy via Cloud Build:
   gcloud builds submit --config=cloudbuild.yaml --service-account="projects/${PROJECT_ID}/serviceAccounts/${BUILD_SA_EMAIL}" --project=${PROJECT_ID}
EOF
