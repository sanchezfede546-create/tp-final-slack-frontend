# Slack Clone - Frontend

Interfaz web de un Slack simplificado: registro, login, workspaces, canales y mensajes. Trabajo Integrador Final de la Diplomatura en Web Full Stack (UTN.BA).

- **Frontend desplegado:** https://tp-final-slack-frontend.vercel.app
- **API desplegada:** https://tp-backend-slack.onrender.com
- **Repo del backend:** https://github.com/sanchezfede546-create/tp-backend

> La API está en el plan gratuito de Render: si estuvo inactiva, la primera petición puede tardar ~50 segundos en responder.

## Stack

- React + Vite
- React Router
- Fetch API con token JWT (Bearer)

## Funcionalidades

- Registro de usuarios con verificación por email
- Login y sesión con JWT
- CRUD de workspaces
- CRUD de canales dentro de un workspace
- CRUD de mensajes dentro de un canal
- Rutas protegidas: solo se puede crear, editar y eliminar estando logueado

## Estructura

```
src/
├── api/          llamadas al backend (auth, workspaces, channels, messages)
├── components/   componentes reutilizables
├── context/      estado de autenticación
├── pages/        pantallas (login, registro, workspaces, canal)
├── routes/       rutas y protección de rutas
├── App.jsx
└── main.jsx
```

## Variables de entorno

Crear un archivo `.env` en la raíz:

```
VITE_API_URL=http://localhost:3000/api
```

En producción (Vercel) se configura con la URL pública del backend:

```
VITE_API_URL=https://tp-backend-slack.onrender.com/api
```

## Instalación y ejecución

```bash
npm install
npm run dev
```

La app queda en `http://localhost:5173`. Requiere el backend corriendo (ver el repo del backend).

## Deploy

Desplegado en Vercel. Cada push a `main` genera un nuevo deploy.