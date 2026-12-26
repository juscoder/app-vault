# AppVault

Biblioteca personal de aplicaciones móviles. Guarda enlaces de Google Play, organiza aplicaciones por categorías y conserva tu colección aunque cambies de dispositivo.

## Stack
- Next.js (App Router) + React
- TypeScript + Tailwind CSS v4
- Neon PostgreSQL
- Drizzle ORM

## Desarrollo local
```bash
npm install
npm run dev
```
Abre http://localhost:3000.

## Base de datos
1. Copia `.env.example` como `.env.local`.
2. Sustituye el valor de `DATABASE_URL` por la cadena de conexión de tu proyecto Neon.
3. Genera las migraciones con `npm run db:generate`.
4. Aplica las migraciones con `npm run db:migrate`.
5. Opcionalmente abre Drizzle Studio con `npm run db:studio`.

No subas `.env.local` ni compartas la cadena de conexión. La conexión a Neon se realiza desde el servidor, nunca desde el navegador.

## Roadmap
- [x] Fase 0 — Definición inicial y estructura base.
- [x] Fase 1 — Interfaz principal responsive e interactiva.
- [x] Fase 2 — Modelo de datos y conexión Neon + Drizzle.
- [x] Fase 3 — CRUD conectado a la base de datos.
- [ ] Fase 4 — Autenticación y biblioteca por usuario.
- [ ] Fase 5 — Importación por URL de Google Play, iconos y metadatos.
- [ ] Fase 6 — PWA, respaldo y despliegue.

## Principios
- La biblioteca debe funcionar bien en móvil y escritorio.
- Cada aplicación conserva su URL de Play Store y, cuando sea posible, su identificador de paquete Android.
- Los datos deben poder exportarse.
- Los secretos nunca se exponen al navegador.
