# Package Manager Alternatives to npm

While npm is the default package manager for Node.js, there are several alternatives you can use with StarNest. Here's a comparison:

## Available Package Managers

### 1. **pnpm** (Recommended for Docker builds)
**Pros:**
- Faster installs (uses hard links)
- More efficient disk usage
- Better for monorepos
- Strict dependency resolution

**Installation:**
```bash
npm install -g pnpm
```

**Usage:**
```bash
pnpm install
pnpm build
pnpm start
```

**Dockerfile modification:**
```dockerfile
# Install pnpm
RUN npm install -g pnpm

# Use pnpm instead of npm
RUN pnpm install --frozen-lockfile
RUN pnpm run build
```

### 2. **yarn** (Classic)
**Pros:**
- Faster than npm
- Better lockfile format
- Workspace support

**Installation:**
```bash
npm install -g yarn
```

**Usage:**
```bash
yarn install
yarn build
yarn start
```

**Dockerfile modification:**
```dockerfile
# Install yarn
RUN npm install -g yarn

# Use yarn instead of npm
RUN yarn install --frozen-lockfile
RUN yarn build
```

### 3. **yarn berry (yarn v2+)**
**Pros:**
- Plug'n'Play (no node_modules)
- Faster installs
- Better caching

**Installation:**
```bash
npm install -g yarn@berry
```

**Usage:**
```bash
yarn install
yarn build
yarn start
```

### 4. **bun** (Newest, fastest)
**Pros:**
- Extremely fast
- Built-in bundler
- TypeScript support out of the box

**Installation:**
```bash
curl -fsSL https://bun.sh/install | bash
```

**Usage:**
```bash
bun install
bun run build
bun start
```

**Note:** Bun is newer and may have compatibility issues with some packages.

## Recommended: pnpm for Docker

For Docker builds, **pnpm** is recommended because:
- Faster installs = faster Docker builds
- More efficient disk usage = smaller Docker images
- Better caching = faster rebuilds

## Dockerfile Example with pnpm

```dockerfile
FROM node:20-alpine AS base

# Install pnpm
RUN npm install -g pnpm

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json pnpm-lock.yaml* ./
RUN pnpm install --frozen-lockfile

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED 1

RUN pnpm run build

# Production image
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

CMD ["node", "server.js"]
```

## Migration Guide

### From npm to pnpm:

1. **Install pnpm:**
   ```bash
   npm install -g pnpm
   ```

2. **Remove npm lockfile:**
   ```bash
   rm package-lock.json
   ```

3. **Install with pnpm:**
   ```bash
   pnpm install
   ```

4. **Update Dockerfile** (see above)

5. **Update package.json scripts** (optional):
   ```json
   {
     "scripts": {
       "dev": "pnpm next dev",
       "build": "pnpm next build",
       "start": "pnpm next start"
     }
   }
   ```

## Performance Comparison

| Package Manager | Install Speed | Disk Usage | Docker Build Time |
|----------------|---------------|------------|-------------------|
| npm | Baseline | Baseline | Baseline |
| yarn | ~2x faster | Similar | ~20% faster |
| pnpm | ~3x faster | ~50% less | ~30% faster |
| bun | ~10x faster | Similar | ~50% faster* |

*Bun may have compatibility issues

## Recommendation

For StarNest, I recommend **pnpm** because:
1. ✅ Faster Docker builds
2. ✅ Smaller Docker images
3. ✅ Better dependency resolution
4. ✅ Widely supported
5. ✅ Stable and mature

## Current Setup

StarNest currently uses **npm** which works fine, but switching to **pnpm** would improve build times. The TypeScript error we just fixed is unrelated to the package manager choice.

