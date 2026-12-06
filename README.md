<div align="center">

# 🛠️ Linaje Roto · Backoffice

**Panel de administración del contenido de [Linaje Roto](https://github.com/Federico-Cortese/linaje-roto)**

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Drizzle](https://img.shields.io/badge/Drizzle_ORM-PostgreSQL-C5F74F?logo=drizzle&logoColor=black)

</div>

Fue lo primero que hice en la Práctica (el primer sprint): una aplicación web para cargar y editar todo el contenido del juego sin tocar el código. Lo que se guarda acá lo entrega el [servidor](https://github.com/Federico-Cortese/linaje-roto-server) y el juego lo descarga al iniciar.

## Qué se puede administrar

- **Objetos:** armas, armaduras, accesorios y consumibles, con estadísticas, pasivas, nivel requerido e ícono. Grilla con filtros por tipo.
- **Habilidades:** costo, poder, escalado, efectos combinables (veneno, aturdir, potenciar...), elemento, rama y requisitos del árbol.
- **Clases:** evoluciones, pasivas y requisitos (nivel, rama, atributos, fragmentos).
- **Enemigos:** estadísticas, movimientos especiales y ultis, debilidades, inmunidades y botín.
- **Tiendas** y **misiones** (objetivo, recompensas y orden).
- **Usuarios** del panel.

## Cómo está hecho

- **Next.js (App Router) con React 19 y TypeScript**: la interfaz y las rutas de la API (`src/app/api/*`) en el mismo proyecto.
- **PostgreSQL con Drizzle ORM** para el esquema y las migraciones; los cambios de contenido grandes van como scripts SQL versionados en [`sql/`](sql).
- **Seguridad en dos capas:** en producción, Cloudflare Access (solo mails autorizados, verificado también acá) y además usuario y contraseña propios, con contraseñas hasheadas con **scrypt** y sesión en un **JWT** (`jose`) en cookie `httpOnly`.
- **Trazas con OpenTelemetry**, imagen **Docker** y deploy a **Google Cloud Run** con GitHub Actions.

## Cómo correrlo

```bash
npm install
cp .env.example .env    # DATABASE_URL de tu PostgreSQL
npm run db:migrate
npm run db:seed         # datos de ejemplo
npm run dev             # http://localhost:3000 (en local, sin contraseña configurada, entra directo)
npm run crear-clave     # para producción: genera la contraseña y el hash para BO_ADMIN_PASSWORD_HASH
```

## Qué aprendí

Mi primer proyecto con React y Next.js: componentes, formularios con validación, rutas de API, un ORM con migraciones y cómo pensar una herramienta interna para que alguien que no programa pueda cargar contenido sin romper nada.

---

Hecho por **Federico Cortese** · [GitHub](https://github.com/Federico-Cortese)
