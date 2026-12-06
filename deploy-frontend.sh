
#!/bin/bash

set -euo pipefail

PROJECT_DIR="$HOME/policy-sim-dev/frontend"
DEPLOY_DIR="/var/www/policysim/dist"
CADDY_CONFIG="/etc/caddy/Caddyfile"
CONTAINER_DIST="/app/frontend/dist"
CONTAINER="policy_frontend"

echo "================================"
echo "   PolicySim Frontend Deploy"
echo "================================"

# 1. Build the vite project
cd "$PROJECT_DIR"
npm run build
echo "[1/5] Building frontend..."

# 2. Copy build to host
echo "[2/5] Deploying frontend..."

sudo mkdir -p "$DEPLOY_DIR"

docker cp "$CONTAINER:$CONTAINER_DIST/." "$DEPLOY_DIR/"

sudo chmod -R a+rX "$DEPLOY_DIR"


# 3. Validate and reload Caddy
echo "[3/5] Validating Caddy..."

sudo caddy validate --config "$CADDY_CONFIG"

sudo systemctl reload caddy


echo "================================"
echo " Deployment successful!"
echo "================================"
