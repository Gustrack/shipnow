# ShipNow API

API profesional para la gestión logística de ShipNow.  
El proyecto se desarrolla a través de 8 pre-entregas hasta consolidarse en la **Entrega Final (`v1.0.0-final`)**, incorporando arquitectura por capas, configuración validada, mocking de datos, manejo centralizado de errores, logging, documentación interactiva, testing automatizado, carga de archivos y dockerización.

## Tecnologías Utilizadas

- **Node.js** & **Express** (Servidor y rutas)
- **MongoDB** & **Mongoose** (Base de datos y ODM)
- **Dotenv** (Manejo de variables de entorno)
- **@faker-js/faker** (Generación de datos mock)
- **Winston** & **winston-daily-rotate-file** (Logging profesional y rotación de archivos)
- **Swagger UI** & **OpenAPI 3.0** (Documentación interactiva)
- **Mocha**, **Chai** & **Supertest** (Testing funcional)
- **Multer** (Carga y gestión de archivos)
- **Docker** & **Docker Compose** (Contenerización y orquestación)

## Requisitos Previos

- Node.js 18+
- MongoDB local (o URI de MongoDB Atlas)
- Docker y Docker Compose (opcional, para ejecución contenerizada)

## Instalación y Ejecución Local

1. **Clonar el repositorio:**

   ```bash
   git clone https://github.com/Gustrack/shipnow.git
   cd shipnow
   ```

2. **Instalar dependencias:**

   ```bash
   npm install
   ```

3. **Configurar variables de entorno:**
   Copiá el archivo de ejemplo y editá los valores reales:

   ```bash
   cp .env.example .env
   # En Windows PowerShell: Copy-Item .env.example .env
   ```

   Asegurate de tener MongoDB corriendo localmente o configurar una URI de Atlas en `MONGODB_URI`.

4. **Levantar el servidor:**

   ```bash
   npm start
   # O en modo desarrollo con auto-reload: npm run dev
   ```

   El servidor estará escuchando en `http://localhost:3000`.

## Arquitectura General

El proyecto sigue una **arquitectura por capas** estricta:

```text
Router → Controller → Service → Repository → Model (MongoDB)
```

- **Router**: define rutas y anotaciones OpenAPI. No conoce modelos ni lógica de negocio.
- **Controller**: extrae datos de `req`, llama al service y arma la respuesta HTTP (`res`). Delega errores con `next(error)`.
- **Service**: contiene reglas de negocio (validaciones, coherencia de estados, email único, límites de `qty`, etc.) y lanza `AppError`.
- **Repository**: único punto de acceso a MongoDB (usa modelos de Mongoose, `.lean()`, `.select("-__v")`, filtros y paginación).
- **Model**: esquemas de Mongoose (`User`, `Product`, `Order`, `Delivery`).

Esta separación aplica a **todas** las rutas principales, incluidos `health` y `uploads`.

### Estructura del Proyecto

```text
shipnow/
├── src/
│   ├── config/           # env.config.js, logger.js, multer.config.js
│   ├── constants/        # roles, estados, errors.constants.js
│   ├── controllers/      # user, product, order, delivery, mock, upload, health, logger
│   ├── docs/             # swagger.js e imágenes para el README
│   │   └── images/
│   ├── middlewares/      # errorHandler.js
│   ├── models/           # User, Product, Order, Delivery
│   ├── repositories/     # user, product, order, delivery, upload, health
│   ├── routes/           # routers + anotaciones @openapi
│   ├── services/         # user, product, order, delivery, mock, upload, health
│   ├── utils/            # AppError.js
│   ├── app.js            # Configuración de Express
│   └── server.js         # Conexión a DB, servidor y graceful shutdown
├── tests/                # Suite funcional Mocha/Chai/Supertest
├── uploads/              # Archivos subidos (solo .gitkeep versionado)
├── logs/                 # Logs generados (solo .gitkeep versionado)
├── .env.example
├── .env.test.example
├── .dockerignore
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── package.json
└── README.md
```

## Variables de Entorno

Archivo `.env.example`:

| Variable      | Descripción                                                                | Valor de ejemplo                    |
| ------------- | -------------------------------------------------------------------------- | ----------------------------------- |
| `PORT`        | Puerto HTTP del servidor                                                   | `3000`                              |
| `MONGODB_URI` | URI de conexión a MongoDB                                                  | `mongodb://localhost:27017/shipnow` |
| `NODE_ENV`    | Entorno (`development`, `production`, `test`)                              | `development`                       |
| `LOG_LEVEL`   | Nivel mínimo de log (`fatal`, `error`, `warning`, `info`, `http`, `debug`) | `debug`                             |
| `JWT_SECRET`  | Secreto JWT (opcional, no usado actualmente)                               | —                                   |

Archivo `.env.test.example`:

| Variable      | Valor de ejemplo                         |
| ------------- | ---------------------------------------- |
| `PORT`        | `3001`                                   |
| `MONGODB_URI` | `mongodb://localhost:27017/shipnow_test` |
| `NODE_ENV`    | `test`                                   |

La configuración se valida al arrancar (`src/config/env.config.js`): falla si faltan variables requeridas o si `PORT` no es un entero positivo.

## Módulo 2: Mocking y Carga de Datos

Generación de datos de prueba con `@faker-js/faker`, respetando relaciones y constantes del dominio.

### Endpoints disponibles (sin guardar en DB)

- `GET /api/mocks/users?qty=5` — Usuarios simulados (mezcla roles `USER` y `COURIER`).
- `GET /api/mocks/couriers?qty=5` — Solo usuarios con rol `COURIER`.
- `GET /api/mocks/products?qty=5` — Productos simulados (coherencia `stock` ↔ `status`: stock 0 → `OUT_OF_STOCK`).
- `GET /api/mocks/orders?qty=5` — Pedidos simulados.
- `GET /api/mocks/deliveries?qty=5` — Entregas simuladas.

### Endpoint de carga en DB

- `POST /api/mocks/seed?qty=10` — Genera e inserta usuarios, productos, pedidos y entregas respetando relaciones (`order ↔ user`, `delivery ↔ order`).

Todos los endpoints de mocks validan `qty` (entero positivo) y lanzan `ERR_INVALID_QUANTITY` si es inválido.

### Ejemplo de uso

```bash
curl "http://localhost:3000/api/mocks/users?qty=3"
```

```json
{
  "data": [
    { "name": "Ana Pérez", "email": "ana@test.com", "role": "USER" },
    { "name": "Luis Gómez", "email": "luis@test.com", "role": "COURIER" }
  ]
}
```

```bash
curl -X POST "http://localhost:3000/api/mocks/seed?qty=10"
```

```json
{
  "message": "Datos insertados",
  "insertados": { "users": 10, "products": 10, "orders": 10, "deliveries": 10 }
}
```

## Módulo 3: Manejo Profesional de Errores

Los services lanzan instancias de `AppError` usando el diccionario `src/constants/errors.constants.js`. Un middleware global (`src/middlewares/errorHandler.js`) intercepta cualquier excepción y devuelve una respuesta JSON estandarizada.

### Estructura de error uniforme

```json
{
  "status": "error",
  "code": "ERR_USER_NOT_FOUND",
  "message": "Usuario no encontrado"
}
```

### Errores personalizados del dominio

| Código                      | HTTP | Caso                            |
| --------------------------- | ---- | ------------------------------- |
| `ERR_NOT_FOUND`             | 404  | Ruta inexistente                |
| `ERR_INVALID_ID`            | 400  | ObjectId inválido (`CastError`) |
| `ERR_VALIDATION`            | 400  | Datos inválidos                 |
| `ERR_USER_NOT_FOUND`        | 404  | Usuario inexistente             |
| `ERR_PRODUCT_NOT_FOUND`     | 404  | Producto inexistente            |
| `ERR_ORDER_NOT_FOUND`       | 404  | Pedido inexistente              |
| `ERR_DELIVERY_NOT_FOUND`    | 404  | Entrega inexistente             |
| `ERR_EMAIL_EXISTS`          | 409  | Email duplicado                 |
| `ERR_INVALID_ROLE`          | 400  | Rol inválido                    |
| `ERR_NEGATIVE_PRICE`        | 400  | Precio negativo                 |
| `ERR_INVALID_ORDER_STATUS`  | 400  | Estado de pedido inválido       |
| `ERR_INVALID_QUANTITY`      | 400  | Cantidad inválida de mocks      |
| `ERR_FILE_REQUIRED`         | 400  | Archivo requerido               |
| `ERR_INVALID_FILE_TYPE`     | 400  | Tipo de archivo inválido        |
| `ERR_FILE_TOO_LARGE`        | 400  | Archivo supera el límite        |
| `ERR_INVALID_DOCUMENT_TYPE` | 400  | Tipo de documento inválido      |
| `ERR_UPLOAD_ERROR`          | 500  | Error al guardar archivo        |

## Módulo 4: Logging con Winston

Logger centralizado (`src/config/logger.js`) con niveles diferenciados:

`fatal`, `error`, `warning`, `info`, `http`, `debug`.

### Comportamiento por entorno

| Entorno       | Consola        | Archivos                                            |
| ------------- | -------------- | --------------------------------------------------- |
| `development` | ✅ Con colores | ✅ `combined-*.log` y `error-*.log`                 |
| `test`        | ❌             | ✅ `combined-*.log` y `error-*.log`                 |
| `production`  | ❌             | ✅ `combined-*.log` (nivel `info`+) y `error-*.log` |

- `logs/error-YYYY-MM-DD.log`: guarda `warning`, `error` y `fatal`.
- `logs/combined-YYYY-MM-DD.log`: guarda todos los niveles.
- Endpoint de prueba (solo desarrollo/testing): `GET /api/logger/test`.

**Logs no se versionan**: la carpeta `logs/` está en `.gitignore`; solo se versiona `logs/.gitkeep`.

## Módulo 5: Documentación de la API (Swagger)

Disponible en:

```text
http://localhost:3000/api/docs
```

Swagger está disponible en **todos los entornos**. Mocks y Logger solo en `development`/`test`.

### Tags documentados

- **Users**: listado paginado, búsqueda por ID y creación.
- **Products**: listado, búsqueda y creación.
- **Orders**: listado, búsqueda, creación y actualización de estado.
- **Deliveries**: listado y búsqueda.
- **Mocks**: generación en memoria (`users`, `couriers`, `products`, `orders`, `deliveries`) y `seed` a DB, todos con `qty` documentado.
- **Logger**: endpoint interno de prueba.
- **Uploads**: `user-document`, `order-receipt` y `delivery-receipt`.
- **Health**: estado de la API y conexión a MongoDB.

### Schemas reutilizables

`User`, `Product`, `Order`, `Delivery`, `Document`, `SuccessResponse`, `ErrorResponse`.

Todos los endpoints documentan sus respuestas exitosas y de error usando estos schemas (incluyendo `code` y `message` en `ErrorResponse`).

## Módulo 6: Testing Funcional

### Herramientas

- **Mocha**: organización y ejecución.
- **Chai**: aserciones.
- **Supertest**: peticiones HTTP sin levantar servidor real.

### Cómo ejecutar

1. Asegurate de tener MongoDB corriendo.
2. Creá `.env.test` a partir del ejemplo:

   ```bash
   cp .env.test.example .env.test
   ```

3. Ejecutá:

   ```bash
   npm test
   ```

**Estado actual: 40 passing.**

**Nota**: `npm test` requiere haber ejecutado `npm install` completo (con devDependencies: `mocha`, `chai`, `supertest`).  
 El archivo `.env.test` es **opcional**: si no existe, la configuración de test cae automáticamente en `.env.test.example` (o en defaults `PORT=3001`, `MONGODB_URI=mongodb://localhost:27017/shipnow_test`, `NODE_ENV=test`).

### Cobertura

- **Users**: listado, rol inválido (400), creación (201), email duplicado (409), usuario inexistente (404).
- **Products**: listado y producto inexistente (404).
- **Orders**: creación, listado, búsqueda por ID, actualización de estado (`PATCH`), estado inválido (400), pedido inexistente (404).
- **Mocks**: generación en los 5 endpoints, cantidad inválida (400), `seed` en DB y `seed` con cantidad inválida.
- **Logger**: endpoint de prueba.
- **Health**: `GET /api/health` → 200 con `database: "connected"`.
- **Swagger**: `GET /api/docs/` → 200.
- **Global Errors**: ruta inexistente (404), producto inexistente (404), usuario inexistente (404), validando `code`.
- **Uploads**:
  - `user-document`: éxito, archivo faltante (400), tipo de documento inválido (400), usuario inexistente (404), archivo >5MB (400), MIME no permitido (400), persistencia de metadatos.
  - `order-receipt`: éxito, archivo faltante, pedido inexistente (404), persistencia.
  - `delivery-receipt`: éxito, archivo faltante, entrega inexistente (404), persistencia.

### Estrategia de limpieza

`tests/setup.js` conecta a `shipnow_test`, limpia colecciones en `beforeAll`/`afterAll` y desconecta al final. Además, el hook `after` de `tests/uploads.test.js` elimina los archivos generados en `uploads/users` y `uploads/receipts`.

## Módulo 7: Carga de Archivos con Multer

Configuración centralizada en `src/config/multer.config.js`:

- **Tipos permitidos**: PDF (`application/pdf`), JPG (`image/jpeg`), PNG (`image/png`).
- **Tamaño máximo**: 5 MB.
- **Carpetas**: `uploads/users/` (documentos de usuario) y `uploads/receipts/` (comprobantes de pedidos/entregas).
- **Nombre de archivo**: único con timestamp para evitar colisiones.
- **Errores**: `LIMIT_FILE_SIZE` → `ERR_FILE_TOO_LARGE`; tipo inválido → `ERR_INVALID_FILE_TYPE`; archivo faltante → `ERR_FILE_REQUIRED`.
- **Limpieza**: si falla la validación o el guardado, se elimina el archivo del disco (`fs.unlinkSync`).

### Endpoints disponibles

1. **`POST /api/uploads/user-document`**
   - `multipart/form-data`: `file`, `userId`, `documentType` (`DNI`, `LICENCIA`, `PASAPORTE`).
   - Valida usuario existente, tipo de documento, tipo de archivo y tamaño.
   - Guarda metadatos en `User.documents[]`.

2. **`POST /api/uploads/order-receipt`**
   - `multipart/form-data`: `file`, `orderId`.
   - Valida pedido existente.
   - Guarda metadatos en `Order.documents[]` con `documentType: "RECEIPT"`.

3. **`POST /api/uploads/delivery-receipt`**
   - `multipart/form-data`: `file`, `deliveryId`.
   - Valida entrega existente.
   - Guarda metadatos en `Delivery.documents[]` con `documentType: "RECEIPT"`.

### Seguridad

- `uploads/` y `logs/` están en `.gitignore`; solo se versionan `uploads/.gitkeep` y `logs/.gitkeep`.
- En MongoDB se guardan **solo metadatos** (nombre original, nombre generado, ruta, MIME, tamaño, tipo de documento, fecha), nunca el binario.
- Los archivos subidos y los logs generados en runtime no se suben al repositorio.

## Módulo 8: Performance, Producción y Docker

### Performance

- **Paginación**: `/api/products`, `/api/orders`, `/api/users`, `/api/deliveries` aceptan `page` y `limit`.
- **Metadatos**: respuestas paginadas con `{ data, total, page, pages }`.
- **Límites en archivos**: Multer con 5 MB, tipos permitidos y almacenamiento fuera del repositorio.

### Producción

- **Health Check**: `GET /api/health` (por capas: router → controller → service → repository) verifica conexión a MongoDB y reporta `status`, `environment`, `uptime`, `timestamp`, `database`.
- **Endpoints internos**: en `NODE_ENV=production`, **Mocks y Logger se deshabilitan** (responden 404 `ERR_NOT_FOUND`). **Swagger sigue disponible** en `/api/docs`.
- **Variables de entorno**: `.env.example` incluye `PORT`, `MONGODB_URI`, `NODE_ENV`, `LOG_LEVEL` y `JWT_SECRET` (opcional).
- **Graceful shutdown**: `server.js` cierra servidor HTTP y conexión a MongoDB en `SIGTERM`/`SIGINT`.

### Dockerfile

- Imagen base `node:20-alpine` (compatible con `@faker-js/faker`).
- Instalación determinista con `npm ci --omit=dev`.
- Usuario no-root (`USER node`).
- Carpetas `uploads/users`, `uploads/receipts` y `logs` creadas con permisos para `node`.
- `HEALTHCHECK` cada 30 s contra `/api/health`.
- `.dockerignore` ignora `node_modules`, `.git`, `.env`, `.env.test`, `logs`, `uploads`, `coverage`, `*.log`.
- **Multi-stage build**: etapa `deps` (instala solo dependencias de producción con `npm ci --omit=dev`) + etapa `runner` (imagen final mínima con código y usuario no-root).

### Docker Compose (API + MongoDB)

El repositorio incluye `docker-compose.yml` en la raíz. Levanta:

- `shipnow-mongo` en `localhost:27017` (con healthcheck `mongosh db.adminCommand('ping')`).
- `shipnow-api` en `localhost:3000`, que **espera** a que Mongo esté `healthy` (`depends_on: condition: service_healthy`).

```bash
docker-compose up --build
```

Detener:

```bash
docker-compose down
```

Detener y borrar volúmenes:

```bash
docker-compose down -v
```

Variables en `docker-compose.yml`: `NODE_ENV=production`, `PORT=3000`, `MONGODB_URI=mongodb://mongo:27017/shipnow`, `LOG_LEVEL=info`.

Volúmenes nombrados: `mongo_data`, `uploads_data`, `logs_data`.

**Nota sobre Swagger en producción**: en Docker Compose, `NODE_ENV=production`, por lo que Mocks y Logger devuelven 404, pero **Swagger (`/api/docs`) sigue disponible**.

## Aclaraciones sobre Logs y Uploads

- **Logs**: se escriben en `logs/` con rotación diaria (`combined-*.log`, `error-*.log`). La carpeta está en `.gitignore` y solo se versiona `logs/.gitkeep`. En `development` también se loguea a consola; en `test` y `production`, solo a archivo.
- **Uploads**: se guardan en `uploads/users/` y `uploads/receipts/`. La carpeta está en `.gitignore` y se versiona únicamente `uploads/.gitkeep`. No se suben archivos de pruebas locales al repositorio. En los tests, se limpian las carpetas en el hook `after`.
- **Swagger**: disponible en `/api/docs` en todos los entornos.
- **Mocks y Logger**: solo disponibles en `development` y `test`.

## Endpoints Principales

| Método   | Endpoint                        | Descripción                         |
| -------- | ------------------------------- | ----------------------------------- |
| GET      | `/api/health`                   | Health check (API + DB)             |
| GET/POST | `/api/users`                    | Listar (paginado) / crear usuarios  |
| GET      | `/api/users/:id`                | Obtener usuario                     |
| GET/POST | `/api/products`                 | Listar (paginado) / crear productos |
| GET      | `/api/products/:id`             | Obtener producto                    |
| GET/POST | `/api/orders`                   | Listar (paginado) / crear pedidos   |
| GET      | `/api/orders/:id`               | Obtener pedido                      |
| PATCH    | `/api/orders/:id/status`        | Actualizar estado                   |
| GET      | `/api/deliveries`               | Listar entregas                     |
| GET      | `/api/deliveries/:id`           | Obtener entrega                     |
| GET      | `/api/mocks/users?qty=N`        | Mocks usuarios (dev/test)           |
| GET      | `/api/mocks/couriers?qty=N`     | Mocks couriers (dev/test)           |
| GET      | `/api/mocks/products?qty=N`     | Mocks productos (dev/test)          |
| GET      | `/api/mocks/orders?qty=N`       | Mocks pedidos (dev/test)            |
| GET      | `/api/mocks/deliveries?qty=N`   | Mocks entregas (dev/test)           |
| POST     | `/api/mocks/seed?qty=N`         | Insertar datos de prueba (dev/test) |
| GET      | `/api/logger/test`              | Prueba de niveles de log (dev/test) |
| POST     | `/api/uploads/user-document`    | Documento de usuario                |
| POST     | `/api/uploads/order-receipt`    | Comprobante de pedido               |
| POST     | `/api/uploads/delivery-receipt` | Comprobante de entrega              |
| GET      | `/api/docs`                     | Swagger UI                          |

Para detalles de request/response, ver Swagger en `/api/docs`.

## Historial de Versiones

Este repositorio utiliza Git Tags para marcar la evolución del proyecto:

- `v0.1.0-pre1`: Arquitectura por capas + configuración de entorno validada.
- `v0.2.0-pre2`: Sistema de mocking y carga de datos de prueba.
- `v0.3.0-pre3`: Manejo centralizado de errores y validaciones.
- `v0.4.0-pre4`: Logging profesional con Winston y rotación de archivos.
- `v0.5.0-pre5`: Documentación interactiva con Swagger/OpenAPI.
- `v0.6.0-pre6`: Suite de tests funcionales con Mocha, Chai y Supertest.
- `v0.7.0-pre7`: Carga de archivos con Multer y metadatos en DB.
- `v0.8.0-pre8`: Performance, Health Check y Docker.
- **`v1.0.0-final`**: **Entrega Final consolidada** (arquitectura por capas completa, uploads con repository, health por capas, docker-compose, 40 tests, Swagger actualizado).
