# Node version (seniki v22, lekin stable ishlatamiz)
FROM node:20-alpine

# app papka
WORKDIR /app

# package fayllar
COPY package*.json ./

# dependency install
RUN npm install

# qolgan fayllar
COPY . .

# port
EXPOSE 3000

# start command
CMD ["node", "app.js"]