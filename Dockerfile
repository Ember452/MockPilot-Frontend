# syntax=docker/dockerfile:1.7

FROM node:20-alpine AS builder

WORKDIR /app

# Disable husky hooks in container builds.
ENV HUSKY=0

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ARG VITE_API_BASE_URL=/api
ARG VITE_WS_BASE_URL=
ARG VITE_API_TARGET=
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
ENV VITE_WS_BASE_URL=${VITE_WS_BASE_URL}
ENV VITE_API_TARGET=${VITE_API_TARGET}

RUN npm run build

FROM nginx:1.27-alpine AS runtime

# Backend upstream for the /api reverse proxy (overridable at runtime).
ENV BACKEND_HOST=backend
ENV BACKEND_PORT=8002

# Rendered to /etc/nginx/conf.d/default.conf by the nginx entrypoint (envsubst).
COPY docker/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -q -O - http://127.0.0.1/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
