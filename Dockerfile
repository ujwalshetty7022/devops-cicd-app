# Use Node.js LTS

FROM node:22-alpine

# Create app directory

WORKDIR /app

# Copy package files first

COPY package*.json ./

# Install dependencies

RUN npm install

# Copy project files

COPY . .

# Create database directory

RUN mkdir -p database

# Expose application port

EXPOSE 3000

# Health check

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
CMD wget --no-verbose --tries=1 --spider http://localhost:3000 || exit 1

# Start application

CMD ["node", "backend/server.js"]