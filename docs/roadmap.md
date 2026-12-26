# AppVault — Roadmap de desarrollo

## Objetivo del producto

AppVault es una biblioteca personal y multiplataforma para guardar aplicaciones móviles que el usuario ya utiliza o desea probar. No instala aplicaciones: conserva fichas y enlaces oficiales para recuperarlas desde cualquier dispositivo.

## Fases

### Fase 0 — Alcance y decisiones
- Definir el caso de uso y el stack.
- Confirmar repositorio vacío y rama principal.
- Registrar el roadmap.

### Fase 1 — Fundamentos de interfaz
- Crear la aplicación Next.js con App Router.
- Implementar una interfaz responsive tipo launcher/biblioteca.
- Añadir búsqueda y filtros de presentación con datos de ejemplo.
- Mantener componentes preparados para conectar datos reales.

**Criterio de aceptación:** la aplicación arranca localmente y muestra una biblioteca navegable en móvil y escritorio.

### Fase 2 — Persistencia
- Crear proyecto Neon PostgreSQL.
- Definir esquema con Drizzle.
- Añadir migraciones y variables de entorno.
- Diseñar relaciones entre usuarios, apps, categorías, etiquetas y notas.

**Criterio de aceptación:** la aplicación puede leer y escribir registros de prueba desde el servidor.

### Fase 3 — Gestión de aplicaciones
- Crear, editar y eliminar aplicaciones.
- Guardar nombre, URL de Play Store, package name, icono, descripción y estado.
- Implementar categorías, etiquetas y favoritos.

### Fase 4 — Cuentas y privacidad
- Añadir autenticación.
- Aislar los datos por usuario en consultas del servidor.
- Añadir validación y controles de acceso.

### Fase 5 — Iconos automáticos
- Aceptar una URL oficial de Google Play al crear una aplicación.
- Identificar el package name desde el parámetro `id` de la URL.
- Intentar obtener el icono desde la imagen Open Graph de la ficha de Google Play.
- Mostrar una vista previa antes de guardar y conservar el icono en `icon_url`.
- Si Google Play no proporciona el icono o cambia su página, usar la inicial del nombre como respaldo sin bloquear el registro.
- No descargar ni almacenar imágenes externas; guardar únicamente una URL validada de Google Play CDN.

### Fase 6 — PWA y portabilidad
- Añadir manifest e iconos instalables.
- Evaluar caché offline para la interfaz.
- Exportar e importar la biblioteca (JSON/CSV).
- Desplegar y documentar configuración.

## Forma de trabajo

Cada fase debe incluir:
1. Objetivo y conceptos que aprenderemos.
2. Cambios de código pequeños y revisables.
3. Verificación local.
4. Commit con mensaje descriptivo.
5. Resumen de lo aprendido y siguiente paso.
