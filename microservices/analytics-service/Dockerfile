FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./

RUN npm install --only=production

COPY . .

ENV NODE_ENV=production

EXPOSE 5003

CMD ["node", "server.js"]