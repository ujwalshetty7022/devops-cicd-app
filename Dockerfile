
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY backend ./backend
COPY frontend ./frontend
COPY database ./database

EXPOSE 3000

CMD ["npm", "start"]
