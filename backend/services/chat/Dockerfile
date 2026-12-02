FROM node:22-alpine

WORKDIR /app

COPY services/chat/package*.json ./services/chat/

WORKDIR /app/services/chat

RUN npm ci --omit=dev

COPY services/chat ./

EXPOSE 8002

CMD ["node", "index.js"]