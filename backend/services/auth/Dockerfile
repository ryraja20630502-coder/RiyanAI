FROM node:22-alpine

WORKDIR /app

COPY services/auth/package*.json ./services/auth/

WORKDIR /app/services/auth

RUN npm install --omit=dev

COPY services/auth ./

COPY shared /app/shared

RUN cd /app && npm install ioredis --omit=dev

EXPOSE 8001

CMD ["node", "index.js"]