FROM node:22-alpine AS base
WORKDIR /app

# 1) Install dependencies from the lockfile only.
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# 2) Build the app.
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# 3) Run.
ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

# The data file and the uploaded photos live in /app/.data.
# Mount a volume there so they survive a restart.
VOLUME ["/app/.data"]

CMD ["npm", "run", "start"]
