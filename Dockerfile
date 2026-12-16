# ==============================================================================
# DUKAANONLINE FRONTEND — PRODUCTION MULTI-STAGE DOCKERFILE (REACT 18 / VITE)
# ==============================================================================

# Stage 1: Build Static SPA Assets
FROM node:20-alpine AS builder
WORKDIR /app

# Copy dependency manifests
COPY package.json package-lock.json ./

# Install clean production and build dependencies
RUN npm ci --prefer-offline --no-audit

# Copy application source code
COPY . .

# Run production build (clean dist + tsc -b + vite build)
RUN npm run build

# Stage 2: Serve via Nginx Alpine Runtime
FROM nginx:1.27-alpine AS runtime

# Remove default nginx static assets
RUN rm -rf /usr/share/nginx/html/*

# Copy compiled SPA production assets from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy production reverse proxy and caching Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose standard HTTP port
EXPOSE 80

# Healthcheck probe for Nginx
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
