# ----------------------------
# Build Stage
# ----------------------------
FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

RUN npm run build

# ----------------------------
# Runtime Stage
# ----------------------------
FROM nginx:1.27-alpine

# Create a non-root user and group
RUN addgroup -S appgroup && \
    adduser -S appuser -G appgroup

# Copy application files
COPY --from=build /app/dist /usr/share/nginx/html

# Copy nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Give ownership to the non-root user
RUN chown -R appuser:appgroup \
    /usr/share/nginx/html \
    /var/cache/nginx \
    /var/run \
    /etc/nginx

# Switch to non-root user
USER appuser

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
