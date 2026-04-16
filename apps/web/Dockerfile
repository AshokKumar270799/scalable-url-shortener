FROM node:20-alpine AS builder

WORKDIR /repo
ENV NEXT_TELEMETRY_DISABLED=1

COPY package.json tsconfig.base.json tsconfig.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json

RUN npm install --workspaces --include-workspace-root

COPY apps/web apps/web

RUN npm run --workspace @surl/web build

FROM node:20-alpine AS runner

WORKDIR /repo
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

COPY package.json ./
COPY --from=builder /repo/node_modules ./node_modules
COPY --from=builder /repo/apps/web ./apps/web

EXPOSE 3000

CMD ["npm", "run", "--workspace", "@surl/web", "start"]
