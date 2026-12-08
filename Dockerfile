FROM node:22-alpine AS build
WORKDIR /app
# WebSocket-ul merge direct la backend-ul publicat de docker compose.
ARG VITE_WS_URL=ws://localhost:8000
ENV VITE_WS_URL=$VITE_WS_URL
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
