# Build context is the repo root: the app imports ../../../data/rankings.json at build time.
FROM node:26.15.1-bookworm-slim AS base

ENV NODE_ENV=production

FROM base AS build

WORKDIR /src/app
COPY app/package.json app/package-lock.json ./
RUN npm ci

COPY app/ ./
COPY data/ /src/data/
RUN npm run build

FROM base

WORKDIR /app
COPY --from=build /src/app/.output ./.output

ENV PORT=3000
ENV HOST=0.0.0.0
EXPOSE 3000

CMD ["node", ".output/server/index.mjs"]
