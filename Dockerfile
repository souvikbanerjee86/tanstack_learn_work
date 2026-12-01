# Stage 1: Build stage
FROM node:22-slim AS builder

# Install pnpm v10 (matches lockfile & package.json pnpm.onlyBuiltDependencies)
RUN npm install -g pnpm@10

ENV PNPM_CONFIG_STRICT_DEP_BUILDS=false \
    PNPM_CONFIG_DANGEROUSLY_ALLOW_ALL_BUILDS=true

WORKDIR /app

# Copy dependency manifests and Prisma files
COPY package.json pnpm-lock.yaml .npmrc ./
COPY prisma.config.ts ./
COPY prisma ./prisma/

# Install build dependencies
RUN pnpm install --frozen-lockfile

# Generate Prisma Client (uses placeholder DATABASE_URL for build phase)
# ENV DATABASE_URL="postgresql://placeholder:5432/placeholder"
# RUN pnpm prisma generate

# Copy the rest of the application files
COPY . .

# Pass build-time environment variables for Vite/Firebase client-side configuration
ARG VITE_FIREBASE_API_KEY="AIzaSyAou5LkijMZz4j_ULPdoZy7zGrFYmccVX0"
ARG VITE_FIREBASE_AUTH_DOMAIN="project-a499b6f5-ddf5-4b31-b83.firebaseapp.com"
ARG VITE_FIREBASE_PROJECT_ID="project-a499b6f5-ddf5-4b31-b83"
ARG VITE_FIREBASE_STORAGE_BUCKET="project-a499b6f5-ddf5-4b31-b83.firebasestorage.app"
ARG VITE_FIREBASE_MESSAGING_SENDER_ID="671965170523"
ARG VITE_FIREBASE_APP_ID="1:671965170523:web:fd669208c80aba969f287e"
ARG VITE_FIREBASE_MEASUREMENT_ID="G-8HYW7KXSYJ"

ENV VITE_FIREBASE_API_KEY=$VITE_FIREBASE_API_KEY
ENV VITE_FIREBASE_AUTH_DOMAIN=$VITE_FIREBASE_AUTH_DOMAIN
ENV VITE_FIREBASE_PROJECT_ID=$VITE_FIREBASE_PROJECT_ID
ENV VITE_FIREBASE_STORAGE_BUCKET=$VITE_FIREBASE_STORAGE_BUCKET
ENV VITE_FIREBASE_MESSAGING_SENDER_ID=$VITE_FIREBASE_MESSAGING_SENDER_ID
ENV VITE_FIREBASE_APP_ID=$VITE_FIREBASE_APP_ID
ENV VITE_FIREBASE_MEASUREMENT_ID=$VITE_FIREBASE_MEASUREMENT_ID

# Build the application with increased Node.js heap space to prevent OOM under Docker emulation
ENV NODE_OPTIONS="--max-old-space-size=4096"
RUN pnpm build

# Stage 2: Production dependencies stage
FROM node:22-slim AS prod-deps

# Install pnpm v10
RUN npm install -g pnpm@10

ENV PNPM_CONFIG_STRICT_DEP_BUILDS=false \
    PNPM_CONFIG_DANGEROUSLY_ALLOW_ALL_BUILDS=true

WORKDIR /app

# Copy dependency manifests and Prisma files
COPY package.json pnpm-lock.yaml .npmrc ./
COPY prisma.config.ts ./
COPY prisma ./prisma/

# Install only production dependencies
RUN pnpm install --prod --frozen-lockfile

# Generate Prisma Client for production runtime
# ENV DATABASE_URL="postgresql://placeholder:5432/placeholder"
# RUN pnpm prisma generate

# Stage 3: Final runner stage
FROM node:22-slim AS runner

WORKDIR /app

# Set production environment variables
ENV NODE_ENV=production
ENV PORT=8080
ENV HOST=0.0.0.0
ENV NITRO_HOST=0.0.0.0

# Copy built application output from builder stage
COPY --from=builder /app/.output ./.output

# Copy production node_modules from prod-deps stage
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

# Expose port 3000 (Cloud Run will override this with PORT env var, but good practice)
EXPOSE 8080

# Start the application
CMD ["node", ".output/server/index.mjs"]
