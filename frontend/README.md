# ☕ Inkari Frontend

**Inkari** es una plataforma web para una cafetería de especialidad peruana. Permite a los clientes explorar el menú, realizar pedidos en línea, localizar tiendas y gestionar su cuenta. Además, incluye un panel de administración completo para la gestión de productos, categorías, cupones, pedidos y más.

> **Stack principal:** Next.js 15 · React 19 · TypeScript · Tailwind CSS 4 · Zustand · React Query · Zod · Stripe

---

## 📋 Tabla de Contenidos

- [Requisitos Previos](#-requisitos-previos)
- [Instalación](#-instalación)
- [Variables de Entorno](#-variables-de-entorno)
- [Scripts Disponibles](#-scripts-disponibles)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Módulos Principales](#-módulos-principales)
- [Rutas de la Aplicación](#-rutas-de-la-aplicación)
- [Tecnologías y Librerías](#-tecnologías-y-librerías)
- [Convenciones del Proyecto](#-convenciones-del-proyecto)

---

## ✅ Requisitos Previos

- **Node.js** ≥ 18.x
- **npm** (incluido con Node.js) o **pnpm** / **yarn**
- Backend de Inkari corriendo (por defecto en `http://localhost:4000`)

---

## 🚀 Instalación

```bash
# 1. Clonar el repositorio
git clone https://github.com/HeriRoqueTello/inkari.git
cd inkari/frontend

# 2. Instalar dependencias
npm install

# 3. Copiar variables de entorno
cp .env.example .env
# Editar .env con tus valores (ver sección siguiente)

# 4. Levantar el servidor de desarrollo
npm run dev
```

La aplicación estará disponible en **[http://localhost:3000](http://localhost:3000)**.

---

## 🔐 Variables de Entorno

Crea un archivo `.env` en la raíz del frontend basándote en `.env.example`:

| Variable                             | Descripción                                | Ejemplo                          |
| ------------------------------------ | ------------------------------------------ | -------------------------------- |
| `API_URL`                            | URL del backend (server-side, no expuesta) | `http://localhost:4000/api`      |
| `NEXT_PUBLIC_API_URL`                | URL del backend (client-side, pública)     | `http://localhost:4000/api`      |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID`       | Client ID de Google OAuth                  | `123456.apps.googleusercontent…` |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Clave pública de Stripe para pagos         | `pk_test_…`                      |
| `NEXT_PUBLIC_MP_PUBLIC_KEY`          | Clave pública de MercadoPago               | `APP_USR-…`                      |

> Las variables con prefijo `NEXT_PUBLIC_` son accesibles desde el navegador. Las demás solo están disponibles en el servidor.

---

## 📜 Scripts Disponibles

| Comando          | Descripción                                        |
| ---------------- | -------------------------------------------------- |
| `npm run dev`    | Inicia el servidor de desarrollo con **Turbopack** |
| `npm run build`  | Genera el build de producción con **Turbopack**    |
| `npm run start`  | Inicia el servidor de producción                   |
| `npm run lint`   | Ejecuta el linter con **Biome**                    |
| `npm run format` | Formatea el código con **Biome**                   |

---

## 📂 Estructura del Proyecto

```
frontend/
├── public/                  # Archivos estáticos (imágenes, iconos)
├── src/
│   ├── app/                 # App Router de Next.js (rutas y layouts)
│   │   ├── admin/           # Panel de administración
│   │   ├── auth/            # Autenticación (login, registro, etc.)
│   │   ├── client/          # Área del cliente (perfil, pedidos)
│   │   ├── ecommerce/       # Tienda online (menú, carrito, checkout)
│   │   ├── prime/           # Sección Inkari Prime
│   │   ├── store/           # Localizador de tiendas
│   │   ├── layout.tsx       # Layout raíz
│   │   ├── page.tsx         # Página de inicio
│   │   ├── error.tsx        # Página de error global
│   │   ├── not-found.tsx    # Página 404
│   │   └── sitemap.ts       # Generador de sitemap
│   ├── components/ui/       # Componentes UI reutilizables (shadcn/ui)
│   ├── modules/             # Módulos de negocio (arquitectura modular)
│   │   ├── admin/           # Lógica del panel admin
│   │   ├── auth/            # Autenticación (DAL, actions, providers)
│   │   ├── cart/            # Carrito de compras
│   │   ├── checkout/        # Proceso de pago
│   │   ├── client/          # Área del cliente
│   │   ├── home/            # Página de inicio
│   │   ├── menu/            # Menú de productos
│   │   ├── prime/           # Suscripción Prime
│   │   ├── products/        # Productos
│   │   └── store/           # Tiendas físicas
│   ├── shared/              # Código compartido
│   │   ├── api/             # Configuración de API (axios, etc.)
│   │   ├── lib/             # Utilidades generales
│   │   └── ui/              # Componentes UI compartidos (Header, Layout)
│   └── types/               # Tipos globales de TypeScript
├── .env.example             # Plantilla de variables de entorno
├── biome.json               # Configuración de Biome (linter + formatter)
├── next.config.ts           # Configuración de Next.js
├── tailwind.config.*        # Configuración de Tailwind CSS
├── tsconfig.json            # Configuración de TypeScript
└── package.json
```

---

## 🧩 Módulos Principales

El proyecto sigue una **arquitectura modular** donde cada dominio de negocio vive en `src/modules/<modulo>/` con su propia estructura interna:

| Módulo       | Descripción                                                                                                                |
| ------------ | -------------------------------------------------------------------------------------------------------------------------- |
| **auth**     | Login, registro, recuperación de contraseña, verificación de cuenta, DAL, providers y server actions.                      |
| **admin**    | Panel de administración: CRUD de productos, categorías, tamaños, cupones, pedidos, opciones personalizadas y perfil admin. |
| **home**     | Página de inicio y componentes de landing.                                                                                 |
| **menu**     | Catálogo de productos con filtrado y navegación.                                                                           |
| **cart**     | Carrito de compras con estado global (Zustand).                                                                            |
| **checkout** | Flujo de pago integrado con Stripe y MercadoPago.                                                                          |
| **client**   | Área del cliente autenticado: perfil y historial de pedidos.                                                               |
| **prime**    | Suscripción Inkari Prime (beneficios exclusivos).                                                                          |
| **store**    | Localizador de tiendas físicas con mapa interactivo (Leaflet).                                                             |
| **products** | Lógica compartida de productos.                                                                                            |

Cada módulo puede contener:

- `components/` — Componentes React específicos del módulo
- `container/` — Contenedores (smart components)
- `hooks/` — Hooks personalizados
- `schemas/` — Esquemas de validación (Zod)
- `types/` — Tipos TypeScript
- `actions/` — Server Actions de Next.js
- `dal/` — Data Access Layer (acceso a datos server-side)
- `adapters/` — Adaptadores de datos
- `providers/` — Context providers
- `constants/` — Constantes

---

## 🗺️ Rutas de la Aplicación

### Públicas

| Ruta         | Descripción                 |
| ------------ | --------------------------- |
| `/`          | Página de inicio (landing)  |
| `/store`     | Listado de tiendas          |
| `/store/map` | Mapa interactivo de tiendas |
| `/prime`     | Información de Inkari Prime |

### Autenticación (`/auth`)

| Ruta                    | Descripción                   |
| ----------------------- | ----------------------------- |
| `/auth/login`           | Iniciar sesión                |
| `/auth/register`        | Crear cuenta                  |
| `/auth/confirm-account` | Confirmar cuenta (código OTP) |
| `/auth/forgot-password` | Recuperar contraseña          |
| `/auth/new-password`    | Establecer nueva contraseña   |

### E-commerce (`/ecommerce`)

| Ruta                  | Descripción                  |
| --------------------- | ---------------------------- |
| `/ecommerce/menu`     | Menú / catálogo de productos |
| `/ecommerce/cart`     | Carrito de compras           |
| `/ecommerce/checkout` | Proceso de pago              |

### Cliente autenticado (`/client`)

| Ruta              | Descripción          |
| ----------------- | -------------------- |
| `/client/profile` | Perfil del usuario   |
| `/client/orders`  | Historial de pedidos |

### Administración (`/admin`) — Protegido por rol

| Ruta                            | Descripción                     |
| ------------------------------- | ------------------------------- |
| `/admin/dashboard`              | Dashboard general               |
| `/admin/productos`              | Gestión de productos            |
| `/admin/categorias`             | Gestión de categorías           |
| `/admin/tamanos`                | Gestión de tamaños              |
| `/admin/personalizados`         | Productos personalizados        |
| `/admin/opcionespersonalizados` | Opciones de personalización     |
| `/admin/coupons`                | Gestión de cupones de descuento |
| `/admin/orders`                 | Gestión de pedidos              |
| `/admin/perfil`                 | Perfil del administrador        |

---

## 🛠️ Tecnologías y Librerías

| Categoría            | Tecnología                                                                                            |
| -------------------- | ----------------------------------------------------------------------------------------------------- |
| **Framework**        | [Next.js 15](https://nextjs.org/) (App Router + Turbopack)                                            |
| **UI**               | [React 19](https://react.dev/) + [Tailwind CSS 4](https://tailwindcss.com/)                           |
| **Componentes**      | [shadcn/ui](https://ui.shadcn.com/) (Radix UI primitives)                                             |
| **Estado global**    | [Zustand](https://zustand.docs.pmnd.rs/)                                                              |
| **Data fetching**    | [TanStack React Query](https://tanstack.com/query)                                                    |
| **HTTP Client**      | [Axios](https://axios-http.com/)                                                                      |
| **Formularios**      | [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/)                             |
| **Animaciones**      | [Framer Motion](https://motion.dev/)                                                                  |
| **Pagos**            | [Stripe](https://stripe.com/) + MercadoPago                                                           |
| **Auth social**      | [Google OAuth](https://www.npmjs.com/package/@react-oauth/google)                                     |
| **Mapas**            | [Leaflet](https://leafletjs.com/) + [React Leaflet](https://react-leaflet.js.org/)                    |
| **Gráficos**         | [Recharts](https://recharts.org/)                                                                     |
| **Iconos**           | [Lucide React](https://lucide.dev/) + [React Icons](https://react-icons.github.io/react-icons/)       |
| **Notificaciones**   | [Sonner](https://sonner.emilkowal.ski/) + [React Toastify](https://fkhadra.github.io/react-toastify/) |
| **Fechas**           | [date-fns](https://date-fns.org/) + [React Day Picker](https://react-day-picker.js.org/)              |
| **Linter/Formatter** | [Biome](https://biomejs.dev/)                                                                         |
| **Lenguaje**         | [TypeScript 5](https://www.typescriptlang.org/)                                                       |

---

## 📏 Convenciones del Proyecto

- **Arquitectura modular** — Cada dominio de negocio está encapsulado en `src/modules/`.
- **Alias de importación** — Usa `@/` como alias para `src/` (configurado en `tsconfig.json`).
- **Server Actions** — Las mutaciones (login, logout, CRUD) usan Server Actions de Next.js (`"use server"`).
- **DAL (Data Access Layer)** — Acceso a datos server-side con `cache()` de React y `cookies()` de Next.js.
- **Validación** — Todos los formularios validan con esquemas Zod via `@hookform/resolvers`.
- **Formateo y linting** — Biome se encarga de ambos; ejecutar `npm run format` y `npm run lint`.
- **Componentes UI** — Los primitivos de UI están en `src/components/ui/` (shadcn/ui) y los compartidos en `src/shared/ui/`.
- **Estilos** — Tailwind CSS 4 con `tw-animate-css` para animaciones. No se usa CSS modules.
- **Fuente** — Poppins (cargada con `next/font/google`).
