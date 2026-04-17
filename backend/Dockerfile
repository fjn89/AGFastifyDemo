FROM node:22-alpine

WORKDIR /app

COPY backend/package.json ./
RUN npm install

COPY backend ./

EXPOSE 3000

CMD ["sh", "-c", "npm run migrate && npm run start"]
