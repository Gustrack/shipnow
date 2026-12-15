# ShipNow API

API profesional para la gestión logística de ShipNow. Desarrollada como proyecto integrador para el curso de **Programación Backend III (Testing y Escalabilidad)** de Coderhouse.

El proyecto evoluciona a través de 8 pre-entregas, incorporando progresivamente arquitectura por capas, configuración validada, mocking de datos, manejo centralizado de errores, logging, documentación, testing automatizado y carga de archivos.

## Tecnologías Utilizadas

- **Node.js** & **Express** (Servidor y rutas)
- **MongoDB** & **Mongoose** (Base de datos y ODM)
- **Dotenv** (Manejo de variables de entorno)
- **@faker-js/faker** (Generación de datos mock)
- **Winston** & **winston-daily-rotate-file** (Logging profesional y rotación de archivos)
- **Swagger UI** & **OpenAPI 3.0** (Documentación interactiva)
- **Mocha**, **Chai** & **Supertest** (Testing funcional)
- **Multer** (Carga y gestión de archivos)

## Requisitos Previos

- Node.js 18+
- MongoDB local (o URI de MongoDB Atlas)

## Instalación y Ejecución Local

1. **Clonar el repositorio:**

   ```bash
   git clone https://github.com/Gustrack/shipnow.git
   cd shipnow

   ```

2. Instalar dependencias:

   ```bash
   npm install
   ```

3. Configurar variables de entorno:
   Copiá el archivo de ejemplo y editá los valores reales:

   ```bash
   cp .env.example .env
   # En Windows PowerShell: Copy-Item .env.example .env
   ```

   Asegurate de tener MongoDB corriendo localmente o configurar una URI de Atlas en MONGODB_URI.

4. Levantar el servidor:

   ```bash
   npm start
   # O en modo desarrollo con auto-reload: npm run dev
   ```

   El servidor estará escuchando en http://localhost:3000.

## Módulo 2: Mocking y Carga de Datos

Esta versión incorpora un sistema para generar datos de prueba utilizando `@faker-js/faker`, respetando las relaciones y constantes del dominio.

### Endpoints disponibles (sin guardar en DB)

- **`GET /api/mocks/users?qty=5`**: Devuelve un array de usuarios simulados (mezcla roles `USER` y `COURIER`).
- **`GET /api/mocks/couriers?qty=5`**: Devuelve únicamente usuarios con rol `COURIER`.
- **`GET /api/mocks/products?qty=5`**: Devuelve productos simulados respetando la coherencia entre `stock` y `status` (si el stock es 0, el estado es `OUT_OF_STOCK`).

### Endpoint de carga en DB

- **`POST /api/mocks/seed?qty=10`**: Genera usuarios, productos, pedidos y entregas, y los inserta en MongoDB respetando las relaciones (pedido ↔ usuario, entrega ↔ pedido).

### Ejemplos de uso

**Obtener 3 usuarios simulados:**

```bash
curl http://localhost:3000/api/mocks/users?qty=3
```

Respuesta:

```json
{
  "data": [
    { "name": "Ana Pérez", "email": "ana@test.com", "role": "USER" },
    { "name": "Luis Gómez", "email": "luis@test.com", "role": "COURIER" },
    { "name": "Carlos Ruiz", "email": "carlos@test.com", "role": "USER" }
  ]
}
```

### Insertar datos de prueba en la DB:

```bash
curl -X POST http://localhost:3000/api/mocks/seed?qty=10
```

Respuesta:

```json
{
  "message": "Datos insertados",
  "insertados": { "users": 10, "products": 10, "orders": 10, "deliveries": 10 }
}
```

### Verificación en MongoDB:

Luego de ejecutar el seed, podés abrir MongoDB Compass y revisar las colecciones `users`, `products`, `orders` y `deliveries` para confirmar que los registros se insertaron con los ObjectIds relacionados correctamente.

_Vista de la colección `users` (usuarios y repartidores generados):_
![Mocks Users en MongoDB](./src/docs/images/mongo-users.png)

_Vista de la colección `products` (relación con el usuario):_
![Mocks Orders en MongoDB](./src/docs/images/mongo-products.png)

_Vista de la colección `orders` (relación con el usuario):_
![Mocks Orders en MongoDB](./src/docs/images/mongo-orders.png)

_Vista de la colección `deliveries` (relación con el pedido y el repartidor):_
![Mocks Deliveries en MongoDB](./src/docs/images/mongo-deliveries.png)

## Módulo 3: Manejo Profesional de Errores

La API cuenta con una capa centralizada de manejo de errores. Los servicios lanzan instancias de `AppError` utilizando un diccionario predefinido (`src/constants/errors.constants.js`). Un middleware global intercepta estos errores y formatea la respuesta final al cliente.

### Estructura de error uniforme

Todos los errores devuelven el mismo formato JSON:

```json
{
  "status": "error",
  "code": "ERR_EJEMPLO",
  "message": "Descripción clara del error"
}
```

### Casos de prueba (Módulo de Mocks)

- Cantidad inválida (negativa):

```bash
curl "http://localhost:3000/api/mocks/users?qty=-5"
```

Respuesta: `400 Bad Request` con mensaje "La cantidad debe ser un número entero positivo mayor a 0".

- Cantidad no numérica:

```bash
curl "http://localhost:3000/api/mocks/users?qty=abc"
```

Respuesta: `400 Bad Request` con el mismo mensaje.

### Casos de prueba (Manejo de ID inválido)

- ID de Mongoose inválido:

```bash
curl "http://localhost:3000/api/products/123"
```

Respuesta: `400 Bad Request` con mensaje "El ID proporcionado no es válido" (código `ERR_INVALID_ID`).

### Casos de prueba (Recurso no encontrado)

- Producto inexistente:

```bash
curl "http://localhost:3000/api/products/000000000000000000000000"
```

Respuesta: `404 Not Found` con mensaje "Producto no encontrado".

## Módulo 4: Logging y Monitoreo Básico

Se implementó Winston como logger centralizado para reemplazar los `console.log()` sueltos.

### Niveles de Log

Se utilizan los siguientes niveles (de menor a mayor importancia):
`debug`, `http`, `info`, `warning`, `error`, `fatal`.

### Endpoint de Prueba

`GET /api/logger/test` genera mensajes en todos los niveles (consola y archivos).

### Persistencia y Rotación

Los logs se guardan en la carpeta `logs/` con rotación diaria (`winston-daily-rotate-file`):

- `logs/error-YYYY-MM-DD.log`: Guarda únicamente `warning`, `error` y `fatal`.

- `logs/combined-YYYY-MM-DD.log`: Guarda todos los niveles.

Nota: La carpeta `logs/` y los archivos `.log` están incluidos en el `.gitignore`.

## Modulo 5: Documentación de la API (Swagger)

![Vista previa de Swagger UI](./src/docs/images/swagger-preview.png)

La API cuenta con documentación interactiva donde podés consultar y probar todos los endpoints en vivo.

### Como acceder?

1. Levantá el servidor (npm start).
2. Abrí tu navegador y andá a: http://localhost:3000/api/docs
3. Desplegá cualquier endpoint y usá el botón "Try it out".

### Módulos documentados:

- Users: Listado, búsqueda y creación de usuarios.
- Products: Listado, búsqueda y creación de productos.
- Orders: Listado, búsqueda, creación y actualización de estados.
- Deliveries: Listado y búsqueda de entregas.
- Mocks: Generación de datos falsos en memoria y carga de datos de prueba en DB.
- Logger: Endpoint de prueba interna para validar los niveles de Winston.
- Uploads: Carga de documentos de usuario (multipart/form-data).

### Schemas reutilizables:

La documentación incluye schemas de `User`, `Product`, `Order`,`OrderItem`, `Delivery`, `SuccessResponse` y `ErrorResponse`. Todos los errores documentados reflejan la estructura uniforme implementada en el manejo centralizado de errores.

## Módulo 6: Testing Funcional

### Herramientas

- **Mocha**: Organización y ejecución de tests.
- **Chai**: Aserciones y validación de respuestas.
- **Supertest**: Simulación de peticiones HTTP sin levantar un servidor real.

### ¿Cómo ejecutar los tests?

1. Asegurate de tener MongoDB corriendo.
2. Creá el archivo `.env.test` a partir del ejemplo incluido en el repositorio:
   ```bash
   cp .env.test.example .env.test
   ```
3. En la terminal, ejecutá:

   ```bash
   npm test
   ```

### Variables de entorno de testing

El archivo `.env.test` requiere las siguientes variables:

- `PORT=3001` (Puerto separado para evitar conflictos con el servidor de desarrollo).

- `MONGODB_URI=mongodb://localhost:27017/shipnow_test` (Base de datos separada para testing).

- `NODE_ENV=test`.

### Módulos cubiertos por los tests

- Users: Listado correcto, manejo de roles inválidos (400), creación exitosa, 409 si el email ya existe y 404 si el usuario no existe (validando el `code` interno).

- Products: Listado correcto y 404 si el producto no existe.

- Orders (Pedidos): Creación exitosa, listado, búsqueda por ID, actualización de estados (PATCH) y validación de estados inválidos (400) y pedidos inexistentes (404).

- Estados: Validación de estado inválido en pedidos (400).

- Mocks: Generación exitosa para los 5 endpoints (`/users`, `/couriers`, `/products`, `/orders`, `/deliveries`), validación de cantidad inválida (400) y carga exitosa en DB (seed).

- Logger: Endpoint de generación de logs.

- Swagger: Disponibilidad de la interfaz de documentación.

- Global Errors: Rutas inexistentes (404) y recursos no encontrados, validando el `code` interno en todos los casos.

- Uploads: Carga exitosa de archivos, error por archivo faltante (400), tipo de documento inválido (400) y usuario inexistente (404), todos validando el `code` interno.

### Estrategia de limpieza

Antes y después de ejecutar los tests (hooks `before` y `after`), la suite se conecta a la DB de testing (`shipnow_test`) y limpia las colecciones para asegurar que los datos son controlados, repetibles y no dependen del estado previo. Además, al finalizar los tests de uploads, se eliminan los archivos generados en la carpeta `uploads/users`.

## Módulo 7: Carga de Archivos y Documentos

Se incorporó la carga de archivos utilizando Multer, con configuración centralizada y almacenamiento en disco (no en base de datos).

### Configuración de Multer

- Tipos permitidos: PDF, JPG, PNG.
- Tamaño máximo: 5 MB.
- Carpeta de destino: uploads/users/ (para documentos de usuario).
- Nombres de archivo: Se genera un nombre único con timestamp para evitar colisiones.
- Validaciones: El middleware de errores captura los errores de tamaño excedido (LIMIT_FILE_SIZE) y los devuelve con el formato uniforme de la API.

### Endpoint disponible

- POST /api/uploads/user-document
  - Recibe: multipart/form-data con los campos file (archivo), userId (ID del usuario) y documentType (DNI, LICENCIA o PASAPORTE).
  - Valida que el usuario exista, que el archivo no exceda el tamaño, que el tipo sea permitido y que el tipo de documento sea correcto.
  - Guarda los metadatos en el array documents del modelo User.
  - Documentado en Swagger (/api/docs).

### Seguridad

- La carpeta uploads/ está incluida en el .gitignore y no se sube al repositorio.
- En MongoDB solo se guardan los metadatos (nombre original, nombre generado, ruta, tipo, tamaño, tipo de documento y fecha de carga), nunca el archivo binario.

## Módulo 8: Performance, Escalabilidad y Docker

### Performance

- **Paginación**: Los endpoints de listado (`/api/products`, `/api/orders`, `/api/users`, `/api/deliveries`) aceptan parámetros `page` y `limit` para evitar devolver colecciones completas.
- **Metadatos**: Las respuestas paginadas incluyen `data`, `total`, `page` y `pages` para permitir navegación real.
- **Límites en archivos**: Multer configurado con 5MB, tipos permitidos y almacenamiento fuera del repositorio.

### Producción

- **Health Check**: Nuevo endpoint `GET /api/health` que verifica la conexión a MongoDB (`database: "connected"`), además de reportar `status`, `environment`, `uptime` y `timestamp` (sin información sensible).
- **Criterio de endpoints internos**: En producción (`NODE_ENV=production`), los endpoints de Mocks, Logger y Swagger **se deshabilitan** para evitar exponer herramientas de desarrollo.
- **Variables de entorno**: El archivo `.env.example` incluye `PORT`, `MONGODB_URI`, `NODE_ENV`, `LOG_LEVEL` y `JWT_SECRET` (opcional).

### Docker

- **Dockerfile**:
  - Imagen base `node:20-alpine` (compatible con `@faker-js/faker`).
  - Instalación determinista con `npm ci --omit=dev`.
  - Usuario no-root (`USER node`) para mayor seguridad.
  - `HEALTHCHECK` configurado para verificar el endpoint `/api/health` cada 30 segundos.
- **.dockerignore**: Ignora `node_modules`, `.git`, `.env`, `logs`, `uploads`, `coverage`, etc.

_Vista Docker-desktop:_
![Docker-desktop](./src/docs/images/docker-desktop.png)

### Cómo construir y ejecutar:

```bash
docker build -t shipnow-api .
docker run -p 3001:3000 --env-file .env shipnow-api
```

Nota para MongoDB: Si MongoDB corre localmente, usar `host.docker.internal` en la URI (ej. `mongodb://host.docker.internal:27017/shipnow`).

## Docker Compose (API + MongoDB)

El repositorio incluye un `docker-compose.yml` que levanta la API y una instancia de MongoDB con healthcheck. La API no inicia hasta que MongoDB esté lista.

```bash
docker-compose up --build
```

Esto levanta:

`shipnow-mongo` en `localhost:27017`

`shipnow-api` en `localhost:3000`

Para detener:

```bash
docker-compose down
```

Para detener y borrar volúmenes (datos de Mongo, uploads y logs):

```bash
docker-compose down -v
```

Variables de entorno en Docker Compose: se definen en el `environment` del servicio `api` (`NODE_ENV=production`, `PORT=3000`, `MONGODB_URI=mongodb://mongo:27017/shipnow`, `LOG_LEVEL=info`). En producción, Mocks y Logger quedan deshabilitados; Swagger sigue disponible en `/api/docs`.

Volúmenes: `uploads_data` y `logs_data` persisten archivos y logs entre reinicios del contenedor. `mongo_data` persiste la base.

### Aclaraciones sobre logs y uploads

- **Logs**: se escriben en `logs/` con rotación diaria (`combined-*.log` y `error-*.log`). La carpeta está en `.gitignore`. En `development`, también se loguea a consola; en `test` y `production`, solo a archivo.
- **Uploads**: los archivos se guardan en `uploads/users/` y `uploads/receipts/`. La carpeta está en `.gitignore` y **no contiene archivos de pruebas locales** (solo `.gitkeep` si quieres versionarla vacía). En los tests, la carpeta se limpia en el hook `after`.
- **Swagger**: disponible en `/api/docs` en todos los entornos. Mocks y Logger solo en `development`/`test`.

## Arquitectura y Decisiones de Diseño

### ¿Por qué separamos Service y Repository?

El Repository encapsula el acceso a MongoDB: filtros por defecto (ej. stock > 0), proyecciones (-\_\_v) y lean() para respuestas más livianas. El Service contiene las reglas de negocio que no dependen de la base de datos: validación de precio no negativo, email único, coherencia entre stock y status, y traducción de errores. Si cambia la regla de negocio, solo se toca el Service; si cambia cómo se consulta Mongo, solo se toca el Repository. El Controller nunca sabe que existe Mongoose.

### Manejo Centralizado de Errores

Los servicios lanzan instancias de AppError utilizando un diccionario predefinido de errores (src/constants/errors.constants.js). Un middleware global intercepta estos errores y formatea la respuesta final al cliente.

Estructura de error uniforme:

```json
{
  "status": "error",
  "message": "Descripción clara del error"
}
```

### Logging Profesional

Se utiliza Winston para clasificar eventos por importancia (debug, http, info, warning, error, fatal) y guardar errores en archivos con rotación diaria.

- logs/error-YYYY-MM-DD.log: Guarda únicamente los niveles warning, error y fatal.
- logs/combined-YYYY-MM-DD.log: Guarda todos los niveles.
- Nota: La carpeta logs/ y los archivos .log están incluidos en el .gitignore.

## Historial de Versiones (Pre-entregas)

Este repositorio utiliza Git Tags para marcar la evolución del proyecto. Podés consultar cada versión en la sección de Releases.

- v0.1.0-pre1: Arquitectura por capas + Configuración de entorno validada.
- v0.2.0-pre2: Sistema de Mocking y carga de datos de prueba.
- v0.3.0-pre3: Manejo centralizado de errores y validaciones.
- v0.4.0-pre4: Logging profesional con Winston y rotación de archivos.
- v0.5.0-pre5: Documentación interactiva con Swagger/OpenAPI.
- v0.6.0-pre6: Suite de tests funcionales con Mocha, Chai y Supertest.
- v0.7.0-pre7: Carga de archivos con Multer y metadatos en DB.
- v0.8.0-pre8: Performance, Health Check y Docker.

# Estructura del Proyecto

shipnow/  
├── src/  
│ ├── config/ # Configuración de entorno, logger y Multer  
│ ├── constants/ # Diccionarios de roles, estados y errores  
│ ├── controllers/ # Puerta de entrada HTTP (req/res)  
│ ├── docs/ # Configuración de Swagger e imágenes  
│ │ └── images/ # Capturas para el README  
│ ├── middlewares/ # Manejo global de errores y logs HTTP  
│ ├── models/ # Esquemas de Mongoose  
│ ├── repositories/ # Acceso a datos (MongoDB)  
│ ├── routes/ # Definición de endpoints  
│ ├── services/ # Lógica de negocio  
│ ├── utils/ # Clases utilitarias (AppError)  
│ ├── app.js # Configuración de Express  
│ └── server.js # Levantamiento del servidor y conexión a DB  
├── tests/ # Suite de tests funcionales (Mocha/Chai/Supertest)  
├── uploads/ # Archivos subidos (ignorado en Git)  
├── .env.example # Variables de entorno de ejemplo  
├── .env.test.example # Variables de entorno de testing de ejemplo  
├── Dockerfile # Configuración de Docker  
├── .dockerignore # Archivos ignorados por Docker  
├── .mocharc.json # Configuración de Mocha (opcional)  
└── package.json
