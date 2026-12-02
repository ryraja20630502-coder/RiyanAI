FROM node:22-alpine

WORKDIR /app

COPY gateway/package*.json ./gateway/

WORKDIR /app/gateway

RUN npm install --omit=dev

COPY gateway ./

EXPOSE 8000

CMD ["node", "index.js"]