#!/bin/bash
set -euo pipefail

git pull
npm install
npm run build

sudo rm -rf /etc/nginx/sites/paac
sudo cp -r ./dist /etc/nginx/sites/paac

if systemctl list-unit-files | grep -q '^paac-register\.service'; then
  sudo systemctl restart paac-register
elif command -v pm2 >/dev/null 2>&1 && pm2 describe paac-register >/dev/null 2>&1; then
  pm2 restart paac-register
else
  echo "WARNING: paac-register backend service is not installed yet. See deploy/paac-register.service."
fi

sudo nginx -t
sudo systemctl reload nginx
