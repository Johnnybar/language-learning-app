FROM node:20-alpine

WORKDIR /app

# Install build dependencies for native modules
RUN apk add --no-cache python3 make g++

# Copy package files from backend directory
COPY backend/package.json ./
RUN npm install

# Copy TypeScript config and source from backend directory
COPY backend/tsconfig.json ./
COPY backend/src ./src

# Build the application
RUN npm run build

# Expose the backend port
EXPOSE 3000

# Start the server
CMD ["npm", "start"]
