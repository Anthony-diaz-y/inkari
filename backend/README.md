# backend
# ☕ Inkari Coffee E-commerce - Backend

![Node.js](https://img.shields.io/badge/Node.js-v18+-339933?style=for-the-badge&logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-5.1-000000?style=for-the-badge&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Sequelize](https://img.shields.io/badge/Sequelize-6.37-52B0E7?style=for-the-badge&logo=sequelize&logoColor=white)

> **Sistema E-commerce para cafetería Inkari** - Proyecto de Laboratorio de Integración 4

API REST desarrollada con Node.js, TypeScript, Express y PostgreSQL para gestionar un sistema completo de e-commerce estilo Starbucks, incluyendo catálogo de productos, personalización de bebidas, gestión de pedidos, panel administrativo y sistema de roles.

---

## 📋 Tabla de Contenidos

- [Características](#-características)
- [Tecnologías](#-tecnologías)
- [Prerequisitos](#-prerequisitos)
- [Instalación](#-instalación)
- [Configuración](#-configuración)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [API Endpoints](#-api-endpoints)
- [Base de Datos](#-base-de-datos)
- [Scripts Disponibles](#-scripts-disponibles)
- [Equipo](#-equipo)

---

## ✨ Características

### 🔐 **Autenticación y Autorización**
- Registro de usuarios con confirmación por email
- Login con JWT
- Recuperación de contraseña
- Sistema de roles: **Admin**, **Manager** (encargado), **Customer** (cliente)
- Control de estados de usuario: activo, inactivo, baneado

### 🛍️ **Catálogo de Productos**
- Gestión de categorías de productos
- Productos con múltiples tamaños (Alto, Grande, Venti)
- Sistema de personalización flexible (tipo Starbucks)
  - Tipo de leche (entera, deslactosada, almendras, etc.)
  - Endulzantes
  - Extras (crema batida, shots de espresso, etc.)
  - Temperatura
- Control de stock por producto
- Productos destacados (featured)

### 📦 **Sistema de Pedidos**
- Carrito de compras
- Generación automática de número de orden
- Tracking de estado: pendiente, confirmado, preparando, listo, entregado, cancelado
- Historial completo de pedidos
- Snapshot de precios (histórico inmutable)

### 👨‍💼 **Panel Administrativo**
- Gestión completa de usuarios
- CRUD de categorías, productos, tamaños y personalizaciones
- Actualización de stock
- Gestión de roles y permisos
- Estadísticas de usuarios

### 📧 **Notificaciones**
- Emails de confirmación de cuenta
- Emails de recuperación de contraseña
- Emails de confirmación de pedidos (próximamente)
- Integración con AWS SES

### 💳 **Pagos** (Próximamente)
- Integración con Stripe
- Procesamiento seguro de pagos

---

## 🛠️ Tecnologías

### **Backend**
- **Node.js** v18+ - Runtime de JavaScript
- **TypeScript** v5.8 - Superset tipado de JavaScript
- **Express** v5.1 - Framework web minimalista

### **Nube**
- **Cloudinary** dependencias

npm install cloudinary multer
npm install --save-dev @types/multer
### **Base de Datos**
- **PostgreSQL** - Base de datos relacional
- **Sequelize** v6.37 - ORM para Node.js
- **Sequelize-TypeScript** v2.1 - Decoradores para Sequelize

### **Autenticación**
- **jsonwebtoken** v9.0 - Generación y verificación de JWT
- **bcrypt** v6.0 - Hashing de contraseñas

### **Emails**
- **Nodemailer** v7.0 - Envío de emails
- **AWS SES** - Servicio de email de Amazon

### **Validación y Seguridad**
- **express-validator** v7.2 - Validación de datos
- **express-rate-limit** v8.1 - Limitación de peticiones
- **cors** - Control de acceso CORS

### **Desarrollo**
- **Nodemon** v3.1 - Auto-restart en desarrollo
- **Morgan** v1.10 - Logger HTTP
- **Colors** v1.4 - Colores en consola
- **dotenv** v17.2 - Variables de entorno

---

## 📦 Prerequisitos

Antes de comenzar, asegúrate de tener instalado:

- **Node.js** v18 o superior
- **npm** v9 o superior
- **PostgreSQL** v12 o superior
- **Git**

---

## 🚀 Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/inkari-backend.git
cd backend
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

Crea un archivo `.env` en la raíz del proyecto:

```env
# Base de Datos
DATABASE_URL=postgresql://usuario:password@localhost:5432/inkari_db

# JWT
JWT_SECRET=tu_super_secreto_jwt_aqui

# Email (AWS SES o SMTP)
EMAIL_HOST=email-smtp.us-east-1.amazonaws.com
EMAIL_PORT=587
EMAIL_USER=tu_usuario_ses
EMAIL_PASS=tu_password_ses

# Frontend URL (para CORS y links en emails)
FRONTEND_URL=http://localhost:3000

# Puerto del servidor
PORT=4000

# Entorno
NODE_ENV=development
```

### 4. Crear base de datos

```bash
# Conéctate a PostgreSQL
psql -U postgres

# Crea la base de datos
CREATE DATABASE inkari_db;

# Sal de PostgreSQL
\q
```

### 5. Ejecutar el servidor en desarrollo

```bash
npm run dev
```

El servidor estará corriendo en `http://localhost:4000`

---

## ⚙️ Configuración

### **Configurar PostgreSQL en Render (Producción)**

1. Crea una cuenta en [Render](https://render.com)
2. Crea un nuevo PostgreSQL Database
3. Copia la **Internal Database URL**
4. Agrégala a las variables de entorno en Render

### **Configurar AWS SES para Emails**

1. Crea una cuenta en [AWS](https://aws.amazon.com)
2. Ve a Amazon SES
3. Verifica tu dominio o email
4. Obtén las credenciales SMTP
5. Agrégalas al `.env`

---
```
Instalar la librería (ignorando el conflicto de Jest):
npm install multer --legacy-peer-deps
```
## 📁 Estructura del Proyecto

```
backend/
├── src/
│   ├── config/
│   │   ├── db.ts                      # Configuración de Sequelize
│   │   ├── nodemailer.ts              # Configuración de email
│   │   └── limiter.ts                 # Rate limiting
│   │
│   ├── models/
│   │   ├── index.ts                   # Barrel export y relaciones
│   │   ├── auth/
│   │   │   └── User.ts                # Modelo de usuario
│   │   ├── product/
│   │   │   ├── Category.ts            # Categorías
│   │   │   ├── Product.ts             # Productos
│   │   │   ├── ProductSize.ts         # Tamaños
│   │   │   ├── CustomizationCategory.ts
│   │   │   ├── CustomizationOption.ts
│   │   │   └── ProductCustomization.ts
│   │   └── order/
│   │       ├── Order.ts               # Pedidos
│   │       ├── OrderItem.ts           # Items del pedido
│   │       └── OrderItemCustomization.ts
│   │
│   ├── controllers/
│   │   ├── AuthController.ts          # Autenticación
│   │   ├── UserProfileController.ts   # Perfil de usuario
│   │   ├── CategoryController.ts      # Categorías
│   │   ├── ProductController.ts       # Productos
│   │   ├── ProductSizeController.ts   # Tamaños
│   │   ├── CustomizationController.ts # Personalizaciones
│   │   └── UserController.ts          # Gestión de usuarios (Admin)
│   │
│   ├── routes/
│   │   ├── authRouter.ts              # /api/auth/*
│   │   ├── userRouter.ts              # /api/user/*
│   │   ├── publicRouter.ts            # /api/public/*
│   │   └── adminRouter.ts             # /api/admin/*
│   │
│   ├── middleware/
│   │   ├── auth.ts                    # Autenticación JWT
│   │   ├── admin.ts                   # Autorización por roles
│   │   └── validation.ts              # Validación de errores
│   │
│   ├── emails/
│   │   └── AuthEmail.ts               # Templates de emails
│   │
│   ├── utils/
│   │   ├── auth.ts                    # Hash y verificación
│   │   ├── jwt.ts                     # Generación de tokens
│   │   └── token.ts                   # Tokens de 6 dígitos
│   │
│   ├── index.ts                       # Entry point
│   └── server.ts                      # Configuración de Express
│
├── .env                               # Variables de entorno
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🌐 API Endpoints

### **Autenticación** (`/api/auth`)

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| `POST` | `/create-account` | Registro de usuario | ❌ |
| `POST` | `/confirm-account` | Confirmar cuenta | ❌ |
| `POST` | `/login` | Iniciar sesión | ❌ |
| `POST` | `/forgot-password` | Solicitar reset de password | ❌ |
| `POST` | `/validate-token` | Validar token de reset | ❌ |
| `POST` | `/reset-password/:token` | Resetear password | ❌ |

### **Usuario** (`/api/user`)

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| `GET` | `/profile` | Obtener mi perfil | ✅ |
| `PUT` | `/profile` | Actualizar mi perfil | ✅ |
| `PUT` | `/profile/phone` | Actualizar teléfono | ✅ |
| `POST` | `/check-password` | Verificar password | ✅ |
| `PUT` | `/change-password` | Cambiar password | ✅ |
| `GET` | `/address` | Obtener mi dirección | ✅ |
| `PUT` | `/address` | Actualizar dirección | ✅ |
| `GET` | `/orders` | Mis pedidos | ✅ |
| `GET` | `/orders/:orderNumber` | Detalle de pedido | ✅ |
| `DELETE` | `/account` | Eliminar mi cuenta | ✅ |

### **Público** (`/api/public`)

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| `GET` | `/categories` | Listar categorías | ❌ |
| `GET` | `/categories/:id` | Detalle de categoría | ❌ |
| `GET` | `/products` | Listar productos | ❌ |
| `GET` | `/products/:id` | Detalle de producto | ❌ |

### **Admin** (`/api/admin`)

#### Usuarios (Solo Admin 👑)

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| `GET` | `/users` | Listar usuarios | 👑 |
| `GET` | `/users/stats` | Estadísticas | 👑 |
| `GET` | `/users/:id` | Detalle de usuario | 👑 |
| `PUT` | `/users/:id` | Editar usuario | 👑 |
| `PUT` | `/users/:id/role` | Cambiar rol | 👑 |
| `PUT` | `/users/:id/status` | Cambiar estado | 👑 |
| `POST` | `/users/:id/ban` | Banear usuario | 👑 |
| `POST` | `/users/:id/unban` | Desbanear usuario | 👑 |
| `DELETE` | `/users/:id` | Eliminar usuario | 👑 |

#### Categorías

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| `GET` | `/categories` | Listar (incluye inactivas) | 👔 |
| `POST` | `/categories` | Crear categoría | 👑 |
| `PUT` | `/categories/:id` | Actualizar categoría | 👑 |
| `DELETE` | `/categories/:id` | Eliminar categoría | 👑 |

#### Productos

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| `GET` | `/products` | Listar (incluye inactivos) | 👔 |
| `POST` | `/products` | Crear producto | 👑 |
| `PUT` | `/products/:id` | Actualizar producto | 👑 |
| `PUT` | `/products/:id/stock` | Actualizar stock | 👔 |
| `DELETE` | `/products/:id` | Eliminar producto | 👑 |

#### Y más... (Tamaños, Personalizaciones, etc.)

**Leyenda:**
- ❌ = Sin autenticación
- ✅ = Requiere autenticación (cualquier rol)
- 👔 = Requiere Admin o Manager
- 👑 = Requiere Admin

---

## 🗄️ Base de Datos

### **Diagrama de Relaciones**

```
USER (1) ──────> (N) ORDER
                      │
                      └──> (N) ORDER_ITEM
                                │
                                ├──> (1) PRODUCT ──> (1) CATEGORY
                                │                 └─> (N) PRODUCT_SIZE
                                │                 └─> (N) PRODUCT_CUSTOMIZATION
                                │
                                ├──> (1) PRODUCT_SIZE
                                │
                                └──> (N) ORDER_ITEM_CUSTOMIZATION
                                          │
                                          └──> (1) CUSTOMIZATION_OPTION ──> (1) CUSTOMIZATION_CATEGORY
```

### **Modelos Principales**

1. **User** - Usuarios del sistema (clientes, managers, admins)
2. **Category** - Categorías de productos (Bebidas, Comidas, Postres)
3. **Product** - Productos del catálogo
4. **ProductSize** - Tamaños disponibles (Alto, Grande, Venti)
5. **CustomizationCategory** - Categorías de personalización (Tipo de leche, Extras)
6. **CustomizationOption** - Opciones de personalización (Leche entera, Crema batida)
7. **ProductCustomization** - Vinculación producto-personalización
8. **Order** - Pedidos realizados
9. **OrderItem** - Items de cada pedido
10. **OrderItemCustomization** - Personalizaciones aplicadas a cada item

---

## 📜 Scripts Disponibles

```bash
# Desarrollo (con hot-reload)
npm run dev

# Compilar TypeScript
npm run build

# Producción
npm start

# Tests (próximamente)
npm test
```

---

## 👥 Equipo

Proyecto desarrollado por el equipo de **Laboratorio de Integración 4**:

- **Backend Developer** - Zevallos Calle, Giussepe Moises
- **Backend Developer** - Ruiz Castillo, Nick Erickson
- **Backend Developer** - Vasquez Yangua, Jhon Kevin
- **Frontend Developer** - Roque Tello, Heri
- **Frontend Developer** - Condor Reyes, Juan David
- **Frontend Developer** - Diaz Yacsahuanga, Anthony Daniel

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
- 💬 Discord: [[Link del servidor](https://discord.gg/7Re4u5NX)]

---

<div align="center">
  
### ☕ Hecho con amor y mucho café

![Coffee](https://img.shields.io/badge/Made%20with-Coffee-brown?style=for-the-badge&logo=buy-me-a-coffee&logoColor=white)

</div>







To install dependencies:

```bash
bun install
```

To run:

```bash
bun run index.js
```

This project was created using `bun init` in bun v1.2.4. [Bun](https://bun.sh) is a fast all-in-one JavaScript runtime.
