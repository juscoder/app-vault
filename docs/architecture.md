# Arquitectura inicial

## Capas

- **UI:** componentes React en `src/components` y rutas en `src/app`.
- **Aplicación/servidor:** lógica de negocio y acceso a datos del lado servidor.
- **Datos:** Neon PostgreSQL mediante Drizzle ORM (se incorpora en la fase 2).
- **Autenticación:** se seleccionará e implementará en la fase 4.
- **PWA:** manifest, iconos y estrategia de caché en la fase 6.

## Entidad principal: App

Campos previstos:
- `id`: identificador interno.
- `userId`: propietario de la ficha.
- `name`: nombre visible.
- `packageName`: identificador Android, por ejemplo `com.example.app`.
- `storeUrl`: enlace oficial de la tienda.
- `iconUrl`: URL del icono.
- `description`: descripción opcional.
- `status`: instalada, pendiente o archivada.
- `createdAt` y `updatedAt`: fechas de auditoría.

## Decisiones

1. Guardar el enlace original, no solamente el identificador del paquete.
2. Permitir aplicaciones sin package name (por ejemplo, enlaces de otras tiendas).
3. Tratar los metadatos externos como datos editables; no asumir que siempre se podrán extraer automáticamente.
4. Mantener credenciales de Neon exclusivamente en variables de entorno del servidor.
5. Diseñar exportación de datos desde el inicio para evitar dependencia de proveedor.
