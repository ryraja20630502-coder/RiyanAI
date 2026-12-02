FROM node:22-alpine

WORKDIR /app

COPY services/billing/package*.json ./services/billing/

WORKDIR /app/services/billing

RUN npm ci --omit=dev

COPY services/billing ./

EXPOSE 8004

CMD ["node", "index.js"]