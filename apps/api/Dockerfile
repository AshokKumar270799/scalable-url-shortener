FROM node:20-alpine AS builder

WORKDIR /repo

COPY package.json tsconfig.base.json tsconfig.json ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json

RUN npm install --workspaces --include-workspace-root

COPY apps/api apps/api

RUN npm run --workspace @surl/api db:generate
RUN npm run --workspace @surl/api build

FROM node:20-alpine AS runner

WORKDIR /repo
ENV NODE_ENV=production

COPY package.json ./
COPY --from=builder /repo/node_modules ./node_modules
COPY --from=builder /repo/apps/api ./apps/api

EXPOSE 4000

CMD ["sh", "-c", "npm run --workspace @surl/api db:migrate && npm run --workspace @surl/api start"]
