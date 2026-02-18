# ☕ Inkari Coffee E-commerce — Backend

![Node.js](https://img.shields.io/badge/Node.js-v18+-339933?style=for-the-badge&logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.21-000000?style=for-the-badge&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Sequelize](https://img.shields.io/badge/Sequelize-6.37-52B0E7?style=for-the-badge&logo=sequelize&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-20.2-635BFF?style=for-the-badge&logo=stripe&logoColor=white)

> **Sistema E-commerce para cafetería Inkari** — Proyecto de Laboratorio de Integración 4

API REST desarrollada con Node.js, TypeScript, Express y PostgreSQL para gestionar un sistema completo de e-commerce estilo Starbucks, incluyendo catálogo de productos, personalización de bebidas, gestión de pedidos con pagos (Stripe / MercadoPago), cupones de descuento, reportes con IA generativa, panel administrativo y sistema de roles.

---

## 📋 Tabla de Contenidos

- [Características](#-características)
- [Tecnologías](#-tecnologías)
- [Requisitos Previos](#-requisitos-previos)
- [Instalación](#-instalación)
- [Variables de Entorno](#-variables-de-entorno)
- [Docker (Base de Datos)](#-docker-base-de-datos)
- [Scripts Disponibles](#-scripts-disponibles)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [API Endpoints](#-api-endpoints)
- [Base de Datos](#-base-de-datos)
- [Servicios Externos](#-servicios-externos)
- [Equipo](#-equipo)

---

## ✨ Características

### 🔐 Autenticación y Autorización

- Registro de usuarios con confirmación por email (código OTP de 6 dígitos)
- Login con JWT (cookie `httpOnly`)
- Login social con **Google OAuth**
- Recuperación de contraseña por email
- Sistema de roles: **Admin**, **Manager** (encargado), **Customer** (cliente)
- Control de estados de usuario: activo, inactivo, baneado
- Middleware de autenticación opcional para rutas públicas con personalización

### 🛍️ Catálogo de Productos

- Gestión de categorías con imágenes (Cloudinary)
- Productos con múltiples tamaños y precios por tamaño
- Sistema de personalización flexible (tipo Starbucks)
  - Tipo de leche, endulzantes, extras, temperatura, etc.
  - Categorías de personalización configurables
- Control de stock e inventario
- Productos destacados (featured)
- Subida de imágenes con **Multer** + **Cloudinary**

### 📦 Sistema de Pedidos

- Generación automática de número de orden
- Tracking de estado: pendiente → confirmado → preparando → listo → entregado / cancelado
- Historial completo de pedidos por usuario
- Snapshot de precios (histórico inmutable)
- Ítems con personalizaciones asociadas

### 🎟️ Cupones de Descuento

- Cupones porcentuales y de monto fijo
- Fecha de expiración y límite de usos
- Monto mínimo de compra y descuento máximo
- Validación automática al aplicar en pedidos

### 💳 Pagos

- **Stripe** — Checkout Sessions, webhooks para confirmación de pago
- **MercadoPago** — Integración con clave pública/token de acceso
- Webhook endpoint dedicado (`/api/webhook`)

### 🤖 Inteligencia Artificial

- Integración con **Google Gemini** (`@google/generative-ai`)
- Sugerencias de IA para administración (modelo `AISuggestion`)
- Servicio dedicado `AIService`

### 📊 Reportes y Analíticas

- Reportes de ventas (`SalesReport`)
- Reportes de productos (`ProductsReport`)
- Registro de actividad administrativa (`ActivityLog`)
- Generación de PDFs con **PDFKit**

### 📧 Notificaciones por Email

- Emails transaccionales vía **Brevo** (ex Sendinblue)
- Confirmación de cuenta, recuperación de contraseña
- Confirmación de pedidos (`OrderMail`)
- Servicio centralizado `MailService`

### ⏱️ Tareas Programadas

- Cron jobs con **node-cron** (limpieza, reportes periódicos, etc.)

### 🗄️ Caché

- Caché en memoria con **node-cache** para optimizar consultas frecuentes

### 👨‍💼 Panel Administrativo

- Gestión completa de usuarios, roles y permisos
- CRUD de categorías, productos, tamaños, personalizaciones y cupones
- Gestión de pedidos
- Estadísticas de usuarios y ventas

---

## 🛠️ Tecnologías

| Categoría          | Tecnología                                                                                                                                                                                              |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Runtime**        | [Node.js](https://nodejs.org/) v18+                                                                                                                                                                     |
| **Lenguaje**       | [TypeScript](https://www.typescriptlang.org/) 5.8                                                                                                                                                       |
| **Framework web**  | [Express](https://expressjs.com/) 4.21                                                                                                                                                                  |
| **Base de datos**  | [PostgreSQL](https://www.postgresql.org/) 17                                                                                                                                                            |
| **ORM**            | [Sequelize](https://sequelize.org/) 6.37 + [sequelize-typescript](https://github.com/sequelize/sequelize-typescript) 2.1                                                                                |
| **Autenticación**  | [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken) 9 · [bcrypt](https://github.com/kelektiv/node.bcrypt.js) 6 · [google-auth-library](https://github.com/googleapis/google-auth-library-nodejs) |
| **Pagos**          | [Stripe](https://stripe.com/) 20.2 · MercadoPago                                                                                                                                                        |
| **Almacenamiento** | [Cloudinary](https://cloudinary.com/) 2.8 · [Multer](https://github.com/expressjs/multer) 2                                                                                                             |
| **Emails**         | [Brevo](https://www.brevo.com/) (`@getbrevo/brevo` 3)                                                                                                                                                   |
| **IA**             | [Google Gemini](https://ai.google.dev/) (`@google/generative-ai` 0.24)                                                                                                                                  |
| **PDF**            | [PDFKit](http://pdfkit.org/) 0.17                                                                                                                                                                       |
| **Caché**          | [node-cache](https://github.com/node-cache/node-cache) 5                                                                                                                                                |
| **Cron**           | [node-cron](https://github.com/node-cron/node-cron) 4                                                                                                                                                   |
| **Validación**     | [express-validator](https://express-validator.github.io/) 7.2                                                                                                                                           |
| **Seguridad**      | [express-rate-limit](https://github.com/express-rate-limit/express-rate-limit) 8.1 · [cors](https://github.com/expressjs/cors) · [cookie-parser](https://github.com/expressjs/cookie-parser)            |
| **Logging**        | [Morgan](https://github.com/expressjs/morgan) 1.10 · [Colors](https://github.com/Marak/colors.js) 1.4                                                                                                   |
| **Testing**        | [Jest](https://jestjs.io/) 30 · [ts-jest](https://kulshekhar.github.io/ts-jest/) · [node-mocks-http](https://github.com/howardabrams/node-mocks-http)                                                   |
| **Contenedores**   | [Docker Compose](https://docs.docker.com/compose/) (PostgreSQL 17)                                                                                                                                      |

---

## 📦 Requisitos Previos

- **Node.js** ≥ 18.x
- **npm** ≥ 9
- **PostgreSQL** 12+ (o Docker)
- **Git**

---

## 🚀 Instalación

```bash
# 1. Clonar el repositorio
git clone https://github.com/HeriRoqueTello/inkari.git
cd inkari/backend

# 2. Instalar dependencias
npm install

# 3. Copiar variables de entorno
cp .env.example .env
# Editar .env con tus valores (ver sección siguiente)

# 4. Levantar PostgreSQL con Docker (opcional)
docker compose up -d

# 5. Iniciar en modo desarrollo
npm run dev
```

El servidor estará corriendo en **http://localhost:4000**.

> La base de datos se sincroniza automáticamente al iniciar (Sequelize `sync`).

---

## 🔐 Variables de Entorno

Crea un archivo `.env` basándote en `.env.example`:

| Variable                | Descripción                               | Ejemplo                                          |
| ----------------------- | ----------------------------------------- | ------------------------------------------------ |
| `DATABASE_URL`          | URL de conexión a PostgreSQL              | `postgresql://heri:hrt123@localhost:5432/inkari` |
| `NODE_ENV`              | Entorno de ejecución                      | `development`                                    |
| `JWT_SECRET`            | Secreto para firmar tokens JWT            | `mi_super_secreto`                               |
| `MAIL_DOMAIN`           | Dominio del remitente de emails           | `inkari.shop`                                    |
| `FRONTEND_URL`          | URL del frontend (CORS + links en emails) | `http://localhost:3000`                          |
| `FRONTEND_URL_PROD`     | URL del frontend en producción            | `https://inkari.shop`                            |
| `CLOUDINARY_CLOUD_NAME` | Nombre de cloud en Cloudinary             | `dxxxxxx`                                        |
| `CLOUDINARY_API_KEY`    | API Key de Cloudinary                     | `123456789012345`                                |
| `CLOUDINARY_API_SECRET` | API Secret de Cloudinary                  | `aBcDeFgHiJkLmNoPqRs`                            |
| `GOOGLE_CLIENT_ID`      | Client ID de Google OAuth                 | `123456.apps.googleusercontent.com`              |
| `MP_PUBLIC_KEY`         | Clave pública de MercadoPago              | `APP_USR-…`                                      |
| `MP_ACCESS_TOKEN`       | Token de acceso de MercadoPago            | `APP_USR-…`                                      |
| `STRIPE_SECRET_KEY`     | Clave secreta de Stripe                   | `sk_test_…`                                      |
| `STRIPE_WEBHOOK_SECRET` | Secreto del webhook de Stripe             | `whsec_…`                                        |
| `GEMINI_API_KEY`        | API Key de Google Gemini (IA)             | `AIzaSy…`                                        |
| `BREVO_API_KEY`         | API Key de Brevo (emails)                 | `xkeysib-…`                                      |
| `BREVO_SENDER_EMAIL`    | Email remitente en Brevo                  | `no-reply@inkari.shop`                           |
| `BREVO_SENDER_NAME`     | Nombre remitente en Brevo                 | `Inkari Cafetería`                               |

---

## 🐳 Docker (Base de Datos)

El proyecto incluye un `docker-compose.yml` para levantar PostgreSQL 17 de forma rápida:

```bash
docker compose up -d
```

Esto crea un contenedor `inkari-db` con:

- **Usuario:** `heri`
- **Contraseña:** `hrt123`
- **Base de datos:** `inkari`
- **Puerto:** `5432`

> Ajusta las credenciales en `docker-compose.yml` y `.env` según tu entorno.

---

## 📜 Scripts Disponibles

| Comando           | Descripción                                            |
| ----------------- | ------------------------------------------------------ |
| `npm run dev`     | Inicia el servidor con **Nodemon** (hot-reload)        |
| `npm run dev:api` | Inicia el servidor con flag `--api`                    |
| `npm run build`   | Compila TypeScript a JavaScript (`dist/`)              |
| `npm start`       | Inicia el build de producción (`node ./dist/index.js`) |
| `npm test`        | Ejecuta tests con **Jest**                             |

---

## 📂 Estructura del Proyecto

```
backend/
├── public/assets/                     # Archivos estáticos
├── src/
│   ├── config/
│   │   ├── cloudinary.ts              # Configuración de Cloudinary
│   │   ├── db.ts                      # Conexión y sync de Sequelize
│   │   └── limiter.ts                 # Rate limiting
│   │
│   ├── models/
│   │   ├── index.ts                   # Barrel export y relaciones
│   │   ├── auth/
│   │   │   └── User.ts               # Modelo de usuario
│   │   ├── product/
│   │   │   ├── Category.ts            # Categorías
│   │   │   ├── Product.ts             # Productos
│   │   │   ├── Size.ts                # Tamaños globales
│   │   │   ├── ProductSize.ts         # Tamaño-precio por producto
│   │   │   ├── CustomizationCategory.ts
│   │   │   ├── CustomizationOption.ts
│   │   │   └── ProductCustomization.ts
│   │   ├── order/
│   │   │   ├── Coupon.ts              # Cupones de descuento
│   │   │   ├── Order.ts               # Pedidos
│   │   │   ├── OrderItem.ts           # Ítems del pedido
│   │   │   └── OrderItemCustomization.ts
│   │   └── admin/
│   │       ├── ActivityLog.ts         # Registro de actividad
│   │       ├── AISuggestion.ts        # Sugerencias de IA
│   │       ├── SalesReport.ts         # Reportes de ventas
│   │       └── ProductsReport.ts      # Reportes de productos
│   │
│   ├── controllers/
│   │   ├── AdminController.ts         # Administración general
│   │   ├── AuthController.ts          # Autenticación
│   │   ├── CategoryController.ts      # Categorías
│   │   ├── ClientController.ts        # Área del cliente
│   │   ├── CouponController.ts        # Cupones
│   │   ├── CustomizationController.ts # Personalizaciones
│   │   ├── InventoryController.ts     # Inventario / stock
│   │   ├── OrderController.ts         # Pedidos
│   │   ├── ProductController.ts       # Productos
│   │   ├── ProductSizeController.ts   # Tamaños de producto
│   │   ├── PublicController.ts        # Endpoints públicos
│   │   ├── SizeController.ts          # Tamaños globales
│   │   ├── UploadController.ts        # Subida de archivos
│   │   ├── UserController.ts          # Gestión de usuarios (Admin)
│   │   └── WebhookController.ts       # Webhook de Stripe
│   │
│   ├── routes/
│   │   ├── authRouter.ts              # /api/auth/*
│   │   ├── clientRouter.ts            # /api/client/*
│   │   ├── customizationRouter.ts     # /api/customizations/*
│   │   ├── paymentRouter.ts           # /api/payment/*
│   │   ├── publicRouter.ts            # /api/public/*
│   │   ├── uploadRouter.ts            # /api/upload/*
│   │   └── admin/
│   │       ├── index.ts               # Router padre de admin
│   │       ├── administrationRouter.ts
│   │       ├── categoryRouter.ts
│   │       ├── customizationCategoryRouter.ts
│   │       ├── productRouter.ts
│   │       ├── sizeRouter.ts
│   │       └── userRouter.ts
│   │
│   ├── middleware/
│   │   ├── auth.ts                    # Autenticación JWT
│   │   ├── authenticateOptional.ts    # Auth opcional (público con contexto)
│   │   ├── admin.ts                   # Autorización por roles
│   │   ├── errorHandler.ts            # Manejo global de errores
│   │   ├── upload.ts                  # Multer (subida de archivos)
│   │   └── validation.ts             # Validación de express-validator
│   │
│   ├── services/
│   │   ├── AIService.ts               # Servicio de IA (Gemini)
│   │   └── MailService.ts             # Servicio de emails (Brevo)
│   │
│   ├── emails/
│   │   ├── AuthEmail.ts               # Templates de auth
│   │   └── OrderMail.ts               # Templates de pedidos
│   │
│   ├── utils/
│   │   ├── auth.ts                    # Hash y verificación bcrypt
│   │   ├── cache.ts                   # Caché en memoria (node-cache)
│   │   ├── cron.ts                    # Tareas programadas
│   │   ├── jwt.ts                     # Generación/verificación JWT
│   │   ├── logger.ts                  # Logger personalizado
│   │   ├── token.ts                   # Tokens OTP de 6 dígitos
│   │   └── upload.ts                  # Utilidades de subida
│   │
│   ├── index.ts                       # Entry point
│   └── server.ts                      # Configuración de Express
│
├── docker-compose.yml                 # PostgreSQL 17 containerizado
├── jest.config.js                     # Configuración de Jest
├── tsconfig.json                      # Configuración de TypeScript
├── package.json
└── .env.example
```

---

## 🌐 API Endpoints

### Autenticación — `/api/auth`

| Método | Endpoint                 | Descripción                 | Auth |
| ------ | ------------------------ | --------------------------- | ---- |
| `POST` | `/create-account`        | Registro de usuario         | ❌   |
| `POST` | `/confirm-account`       | Confirmar cuenta (OTP)      | ❌   |
| `POST` | `/login`                 | Iniciar sesión              | ❌   |
| `POST` | `/login/google`          | Login con Google OAuth      | ❌   |
| `POST` | `/forgot-password`       | Solicitar reset de password | ❌   |
| `POST` | `/validate-token`        | Validar token de reset      | ❌   |
| `POST` | `/reset-password/:token` | Resetear password           | ❌   |
| `GET`  | `/user`                  | Obtener usuario autenticado | ✅   |

### Cliente — `/api/client`

| Método | Endpoint               | Descripción          | Auth |
| ------ | ---------------------- | -------------------- | ---- |
| `GET`  | `/profile`             | Obtener mi perfil    | ✅   |
| `PUT`  | `/profile`             | Actualizar mi perfil | ✅   |
| `GET`  | `/orders`              | Mis pedidos          | ✅   |
| `GET`  | `/orders/:orderNumber` | Detalle de pedido    | ✅   |

### Público — `/api/public`

| Método | Endpoint          | Descripción          | Auth |
| ------ | ----------------- | -------------------- | ---- |
| `GET`  | `/categories`     | Listar categorías    | ❌   |
| `GET`  | `/categories/:id` | Detalle de categoría | ❌   |
| `GET`  | `/products`       | Listar productos     | ❌   |
| `GET`  | `/products/:id`   | Detalle de producto  | ❌   |

### Personalizaciones — `/api/customizations`

| Método | Endpoint | Descripción                          | Auth |
| ------ | -------- | ------------------------------------ | ---- |
| `GET`  | `/`      | Listar categorías de personalización | ❌   |

### Pagos — `/api/payment`

| Método | Endpoint  | Descripción                        | Auth |
| ------ | --------- | ---------------------------------- | ---- |
| `POST` | `/stripe` | Crear sesión de checkout de Stripe | ✅   |
| `POST` | `/mp`     | Crear preferencia de MercadoPago   | ✅   |

### Webhook — `/api/webhook`

| Método | Endpoint | Descripción                              | Auth         |
| ------ | -------- | ---------------------------------------- | ------------ |
| `POST` | `/`      | Webhook de Stripe (confirmación de pago) | Firma Stripe |

### Subida de archivos — `/api/upload`

| Método | Endpoint | Descripción               | Auth |
| ------ | -------- | ------------------------- | ---- |
| `POST` | `/`      | Subir imagen a Cloudinary | ✅   |

### Admin — `/api/admin`

#### Usuarios (Solo Admin 👑)

| Método   | Endpoint            | Descripción        | Auth |
| -------- | ------------------- | ------------------ | ---- |
| `GET`    | `/users`            | Listar usuarios    | 👑   |
| `GET`    | `/users/stats`      | Estadísticas       | 👑   |
| `GET`    | `/users/:id`        | Detalle de usuario | 👑   |
| `PUT`    | `/users/:id`        | Editar usuario     | 👑   |
| `PUT`    | `/users/:id/role`   | Cambiar rol        | 👑   |
| `PUT`    | `/users/:id/status` | Cambiar estado     | 👑   |
| `POST`   | `/users/:id/ban`    | Banear usuario     | 👑   |
| `POST`   | `/users/:id/unban`  | Desbanear usuario  | 👑   |
| `DELETE` | `/users/:id`        | Eliminar usuario   | 👑   |

#### Categorías

| Método   | Endpoint          | Descripción              | Auth |
| -------- | ----------------- | ------------------------ | ---- |
| `GET`    | `/categories`     | Listar (incl. inactivas) | 👔   |
| `POST`   | `/categories`     | Crear categoría          | 👑   |
| `PUT`    | `/categories/:id` | Actualizar categoría     | 👑   |
| `DELETE` | `/categories/:id` | Eliminar categoría       | 👑   |

#### Productos

| Método   | Endpoint        | Descripción              | Auth |
| -------- | --------------- | ------------------------ | ---- |
| `GET`    | `/products`     | Listar (incl. inactivos) | 👔   |
| `POST`   | `/products`     | Crear producto           | 👑   |
| `PUT`    | `/products/:id` | Actualizar producto      | 👑   |
| `DELETE` | `/products/:id` | Eliminar producto        | 👑   |

#### Tamaños

| Método   | Endpoint     | Descripción       | Auth |
| -------- | ------------ | ----------------- | ---- |
| `GET`    | `/sizes`     | Listar tamaños    | 👔   |
| `POST`   | `/sizes`     | Crear tamaño      | 👑   |
| `PUT`    | `/sizes/:id` | Actualizar tamaño | 👑   |
| `DELETE` | `/sizes/:id` | Eliminar tamaño   | 👑   |

#### Personalización de categorías

| Método   | Endpoint                        | Descripción                     | Auth |
| -------- | ------------------------------- | ------------------------------- | ---- |
| `GET`    | `/customization-categories`     | Listar categorías de custom.    | 👔   |
| `POST`   | `/customization-categories`     | Crear categoría de custom.      | 👑   |
| `PUT`    | `/customization-categories/:id` | Actualizar categoría de custom. | 👑   |
| `DELETE` | `/customization-categories/:id` | Eliminar categoría de custom.   | 👑   |

#### Administración general

| Método | Endpoint          | Descripción           | Auth |
| ------ | ----------------- | --------------------- | ---- |
| `GET`  | `/dashboard`      | Datos del dashboard   | 👔   |
| `GET`  | `/activity`       | Registro de actividad | 👔   |
| `GET`  | `/reports/sales`  | Reportes de ventas    | 👔   |
| `GET`  | `/ai/suggestions` | Sugerencias de IA     | 👔   |

**Leyenda:**

- ❌ Sin autenticación
- ✅ Requiere autenticación (cualquier rol)
- 👔 Requiere Admin o Manager
- 👑 Requiere Admin

---

## 🗄️ Base de Datos

### Diagrama de Relaciones

```
USER (1) ──────────> (N) ORDER
  │                       │
  │                       ├──> (N) ORDER_ITEM
  │                       │         │
  │                       │         ├──> (1) PRODUCT ──> (1) CATEGORY
  │                       │         │         └─> (N) PRODUCT_SIZE ──> (1) SIZE
  │                       │         │         └─> (N) PRODUCT_CUSTOMIZATION
  │                       │         │
  │                       │         ├──> (1) PRODUCT_SIZE
  │                       │         │
  │                       │         └──> (N) ORDER_ITEM_CUSTOMIZATION
  │                       │                   └──> (1) CUSTOMIZATION_OPTION
  │                       │                             └──> (1) CUSTOMIZATION_CATEGORY
  │                       │
  │                       └──> (0..1) COUPON
  │
  └──> (N) ACTIVITY_LOG

AI_SUGGESTION (standalone)
SALES_REPORT  (standalone)
PRODUCTS_REPORT (standalone)
```

### Modelos

| #   | Modelo                     | Descripción                             |
| --- | -------------------------- | --------------------------------------- |
| 1   | **User**                   | Usuarios (clientes, managers, admins)   |
| 2   | **Category**               | Categorías de productos                 |
| 3   | **Product**                | Productos del catálogo                  |
| 4   | **Size**                   | Tamaños globales (Alto, Grande, Venti)  |
| 5   | **ProductSize**            | Precio por tamaño de producto           |
| 6   | **CustomizationCategory**  | Categorías de personalización           |
| 7   | **CustomizationOption**    | Opciones de personalización             |
| 8   | **ProductCustomization**   | Vinculación producto ↔ personalización  |
| 9   | **Coupon**                 | Cupones de descuento                    |
| 10  | **Order**                  | Pedidos realizados                      |
| 11  | **OrderItem**              | Ítems de cada pedido                    |
| 12  | **OrderItemCustomization** | Personalizaciones aplicadas a cada ítem |
| 13  | **ActivityLog**            | Registro de actividad admin             |
| 14  | **AISuggestion**           | Sugerencias generadas por IA            |
| 15  | **SalesReport**            | Reportes de ventas                      |
| 16  | **ProductsReport**         | Reportes de productos                   |

---

## 🔌 Servicios Externos

| Servicio          | Uso                                         | Configuración                |
| ----------------- | ------------------------------------------- | ---------------------------- |
| **Cloudinary**    | Almacenamiento y CDN de imágenes            | `CLOUDINARY_*` en `.env`     |
| **Stripe**        | Procesamiento de pagos + webhooks           | `STRIPE_*` en `.env`         |
| **MercadoPago**   | Procesamiento de pagos alternativo          | `MP_*` en `.env`             |
| **Google OAuth**  | Login social                                | `GOOGLE_CLIENT_ID` en `.env` |
| **Google Gemini** | IA generativa para sugerencias y reportes   | `GEMINI_API_KEY` en `.env`   |
| **Brevo**         | Emails transaccionales (confirmación, etc.) | `BREVO_*` en `.env`          |

---

## 👥 Equipo

Proyecto desarrollado por el equipo de **Laboratorio de Integración 4**:

- **Backend Developer** — Zevallos Calle, Giussepe Moises
- **Backend Developer** — Ruiz Castillo, Nick Erickson
- **Backend Developer** — Vasquez Yangua, Jhon Kevin
- **Frontend Developer** — Roque Tello, Heri
- **Frontend Developer** — Condor Reyes, Juan David
- **Frontend Developer** — Diaz Yacsahuanga, Anthony Daniel

---

## 📝 Licencia

Este proyecto es privado y está desarrollado con fines académicos para el curso de Laboratorio de Integración 4.

---

## 🤝 Contribuir

Si eres parte del equipo:

1. Crea una rama desde `main`
2. Haz tus cambios
3. Crea un Pull Request
4. Espera la revisión del equipo

---

## 📞 Soporte

Si tienes problemas con la instalación o configuración, contacta al equipo:

- 📧 Email: [info@inkari.com]
- 💬 Discord: [Servidor de Discord](https://discord.gg/7Re4u5NX)

---

<div align="center">

### ☕ Hecho con amor y mucho café

![Coffee](https://img.shields.io/badge/Made%20with-Coffee-brown?style=for-the-badge&logo=buy-me-a-coffee&logoColor=white)

</div>
