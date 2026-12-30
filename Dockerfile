FROM node:22-alpine
WORKDIR /app
COPY . .
RUN npm test && npm run build
EXPOSE 3000
USER node
CMD ["npm", "start"]
