# Deploy to Google Cloud Run

You need a project with billing, the gcloud CLI and Docker. Run from the repo root.

```bash
export PROJECT=your-project-id REGION=asia-south1
export IMAGE=$REGION-docker.pkg.dev/$PROJECT/aegis/app
gcloud auth login && gcloud config set project $PROJECT
gcloud services enable run.googleapis.com artifactregistry.googleapis.com
gcloud artifacts repositories create aegis --repository-format=docker --location=$REGION
gcloud auth configure-docker $REGION-docker.pkg.dev
docker build --platform linux/amd64 --build-arg VITE_CARTO_API_KEY=your-map-key -t $IMAGE .
docker push $IMAGE
gcloud run deploy aegis-response --image $IMAGE --region $REGION \
  --allow-unauthenticated --max-instances 1 \
  --set-env-vars GEMINI_API_KEY=your-key,GEMINI_MODEL=your-model
```

The last command prints the service URL. `--max-instances 1` matters because data is held in memory; it resets when the instance restarts.
