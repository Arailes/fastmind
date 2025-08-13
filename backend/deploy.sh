#!/bin/bash

# Deploy script for Cloud Run

# Ensure environment variables are set
if [[ -z "${PROJECT_ID}" ]]; then
    echo "ERROR: PROJECT_ID environment variable is not set"
    exit 1
fi

if [[ -z "${REGION}" ]]; then
    echo "ERROR: REGION environment variable is not set"
    exit 1
fi

# Build the Docker image
IMAGE_NAME="gcr.io/${PROJECT_ID}/fastmind-backend"
echo "Building Docker image: ${IMAGE_NAME}"
docker build -t ${IMAGE_NAME} .

# Push to Container Registry
echo "Pushing image to Container Registry"
docker push ${IMAGE_NAME}

# Deploy to Cloud Run
echo "Deploying to Cloud Run"
gcloud run deploy fastmind-backend \
    --project ${PROJECT_ID} \
    --region ${REGION} \
    --image ${IMAGE_NAME} \
    --platform managed \
    --allow-unauthenticated \
    --memory=1Gi \
    --min-instances=0 \
    --max-instances=10 \
    --cpu=1 \
    --port=8080 \
    --timeout=300s \
    --set-env-vars="NODE_ENV=production" \
    --set-secrets=\
FIREBASE_PRIVATE_KEY=firebase-private-key:latest,\
FIREBASE_CLIENT_EMAIL=firebase-client-email:latest,\
OPENAI_API_KEY=openai-api-key:latest,\
REDIS_URL=redis-url:latest,\
JWT_SECRET=jwt-secret:latest,\
STRIPE_SECRET_KEY=stripe-secret-key:latest,\
STRIPE_WEBHOOK_SECRET=stripe-webhook-secret:latest

echo "Deployment complete!"
