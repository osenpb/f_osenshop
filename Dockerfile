# Stage 1: Build the application
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# production (por defecto, API en Railway) | docker (API por proxy de nginx en el mismo origen)
ARG BUILD_CONFIG=production
RUN npm run build -- --configuration ${BUILD_CONFIG}

# Stage 2: Serve with nginx
FROM nginx:stable-alpine
COPY --from=build /app/dist/osenshop/browser /usr/share/nginx/html

# Copia la config de nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY security-headers.conf /etc/nginx/security-headers.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
