# Arab Gulf STEM Lab — container for Google Cloud Run (or Render Docker deploy)
FROM node:22-slim AS build
WORKDIR /app
COPY package.json bun.lock* package-lock.json* ./
RUN npm install --no-audit --no-fund
COPY . .
RUN npm run build

FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app /app
# Cloud Run injects PORT (default 8080); server.ts reads process.env.PORT
EXPOSE 8080
CMD ["npx", "tsx", "server.ts"]
