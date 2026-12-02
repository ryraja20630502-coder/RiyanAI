FROM node:22-alpine

WORKDIR /app

# Agent package files
COPY services/agent/package*.json ./services/agent/

# Install production dependencies
WORKDIR /app/services/agent
RUN npm ci --omit=dev
RUN cd /app && npm install ioredis --omit=dev

# Copy Agent source
COPY services/agent ./

# Copy shared Redis module
COPY shared /app/shared

# Create uploads directory
RUN mkdir -p uploads

EXPOSE 8003

CMD ["node", "index.js"]