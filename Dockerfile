# Use Apify's Node.js base image
FROM apify/actor-node:18

# Copy package files
COPY package.json package-lock.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY main.js scraper.js ./

# Set the entry point
CMD npm start
