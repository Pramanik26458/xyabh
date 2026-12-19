# Frontend Production Deployment

This guide explains how to compile, containerize, and deploy the React 18 frontend Single-Page Application.

---

## 1. Production Build

To compile static assets:
```bash
cd frontend
npm run build
```
Vite compiles the source code into optimized chunks inside `frontend/dist/`:
- `dist/index.html`: Main HTML entry point.
- `dist/assets/*.js`: Code-split JavaScript bundles.
- `dist/assets/*.css`: Purged Tailwind CSS stylesheet.

---

## 2. Nginx Static Hosting Configuration

When serving the SPA via Nginx, all routes must be rewritten to `index.html` to allow React Router DOM client routing:

```nginx
server {
    listen 80;
    server_name dashboard.postkaro.com;
    root /var/www/postkaro-frontend/dist;
    index index.html;

    # Gzip Compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, no-transform, immutable";
    }
}
```

---

## 3. Dockerfile for Frontend

```dockerfile
# Multi-stage build
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```
