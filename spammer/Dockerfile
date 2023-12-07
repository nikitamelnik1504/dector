FROM node:18-alpine
WORKDIR /app
COPY package.json .
COPY package-lock.json .
RUN npm i
EXPOSE 3000 3001
COPY . .
CMD ["npm", "start"]
