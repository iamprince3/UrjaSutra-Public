FROM node:20-alpine

WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
ARG NEXT_PUBLIC_API_URL=http://localhost:8000
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
RUN corepack enable

COPY package.json pnpm-workspace.yaml ./
COPY apps/web/package.json ./apps/web/package.json
RUN pnpm install --no-frozen-lockfile

COPY apps/web ./apps/web
RUN pnpm --filter @urjasutra/web build

EXPOSE 3000
CMD ["pnpm", "--filter", "@urjasutra/web", "start"]
