FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./

RUN npm install --only=production

# Copy only application files required to run the server to avoid build-context issues
COPY server.js ./
COPY models ./models
COPY routes ./routes

ENV NODE_ENV=production

EXPOSE 5000

CMD ["node", "server.js"]