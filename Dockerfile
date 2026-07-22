# ======================================
# Production Build with Vite Preview
# ======================================
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Add labels for better container management
LABEL maintainer="deskflow-team"
LABEL description="Deskflow Frontend Application"
LABEL version="1.0"

# Copy only package files first to leverage Docker layer caching
COPY package.json package-lock.json ./

# Install dependencies (including vite for preview server)
RUN npm ci && \
    npm cache clean --force

# Copy application source code
COPY . .

# Build the application
RUN npm run build

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001 && \
    chown -R nodejs:nodejs /app

# Use non-root user
USER nodejs

# Expose port (Vite preview uses 4173 by default)
EXPOSE 4173

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --quiet --tries=1 --spider http://localhost:4173/ || exit 1

# Start Vite preview server
CMD ["npm", "run", "preview", "--", "--host", "0.0.0.0", "--port", "4173"]
