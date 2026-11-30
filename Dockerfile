FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

# Instalación determinista (solo producción)
RUN npm ci --omit=dev

COPY . .

# Dar permisos al usuario node para las carpetas de escritura
RUN chown -R node:node /app

# Cambiar a usuario no-root
USER node

EXPOSE 3000

# Healthcheck (usa wget, incluido en alpine)
HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/api/health || exit 1

CMD ["npm", "start"]