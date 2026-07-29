# ======================================
# Stage 1: Build
# ======================================
FROM node:20-alpine AS builder

WORKDIR /app

# Leverage Docker layer caching for dependencies
COPY package.json package-lock.json ./
RUN npm ci && npm cache clean --force

# Accept the backend API URL from the CI pipeline (--build-arg)
# Vite bakes VITE_* variables into the static bundle at build time
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

COPY . .
ARG VITE_APP_ENV
ARG VITE_API_BASE_URL
ARG VITE_API_URL
ENV VITE_APP_ENV=$VITE_APP_ENV
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# ======================================
# Stage 2: Production (nginx)
# ======================================
FROM nginx:1.27-alpine AS production

# Add labels for container management
LABEL maintainer="deskflow-team"
LABEL description="Deskflow Frontend Application"
LABEL version="1.0"

# Copy built assets from the builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy custom nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Use non-root user (nginx image ships with 'nginx' user, uid 101)
RUN chown -R nginx:nginx /usr/share/nginx/html && \
    chown -R nginx:nginx /var/cache/nginx && \
    chown -R nginx:nginx /var/log/nginx && \
    touch /var/run/nginx.pid && \
    chown nginx:nginx /var/run/nginx.pid

USER nginx

EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --quiet --tries=1 --spider http://localhost:80/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
