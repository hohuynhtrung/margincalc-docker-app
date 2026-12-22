FROM node:18-alpine
WORKDIR /app

# Prisma cần openssl trên alpine
RUN apk add --no-cache openssl

COPY package*.json ./
RUN npm install

COPY . .
RUN npx prisma generate && npm run build

EXPOSE 3000

# Tạo bảng trong DB rồi chạy server
CMD ["sh", "-c", "npx prisma db push --accept-data-loss && npx prisma db seed && npm start"]