# Configuración de Variables de Entorno para Railway QA

## 📋 Problema Resuelto

El entorno QA estaba mostrando datos de producción porque:
1. Las variables de conexión a la base de datos no especificaban el schema `qa`
2. El frontend estaba hardcodeado para escuchar el schema `public` en Realtime

## ✅ Solución Implementada

### Backend API (adn-servers-manager-api)

El código ya estaba preparado para leer el schema de la URL de conexión. Solo necesitas actualizar las variables de entorno en Railway.

### Frontend (adn-servers-manager-front)

Se agregó soporte para la variable `NEXT_PUBLIC_SUPABASE_SCHEMA` que permite especificar qué schema usar en las suscripciones de Realtime.

---

## 🔧 Variables de Entorno a Actualizar en Railway QA

### **Servicio: adn-servers-manager-api (QA)**

Actualiza estas dos variables para incluir `&schema=qa` al final:

```bash
# ANTES (incorrecto - usa schema public por defecto)
DATABASE_URL="postgresql://postgres.kqcgqpybvvfjcmlokvqm:K0jeLFcTwLnc4wRr@aws-0-us-west-2.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.kqcgqpybvvfjcmlokvqm:K0jeLFcTwLnc4wRr@aws-0-us-west-2.pooler.supabase.com:5432/postgres"

# DESPUÉS (correcto - usa schema qa)
DATABASE_URL="postgresql://postgres.kqcgqpybvvfjcmlokvqm:K0jeLFcTwLnc4wRr@aws-0-us-west-2.pooler.supabase.com:6543/postgres?pgbouncer=true&schema=qa"
DIRECT_URL="postgresql://postgres.kqcgqpybvvfjcmlokvqm:K0jeLFcTwLnc4wRr@aws-0-us-west-2.pooler.supabase.com:5432/postgres?schema=qa"
```

### **Servicio: adn-servers-manager-front (QA)**

Agrega esta nueva variable:

```bash
NEXT_PUBLIC_SUPABASE_SCHEMA="qa"
```

---

## 📝 Pasos para Aplicar los Cambios

### 1. Actualizar Backend API

1. Ve a Railway Dashboard
2. Selecciona el proyecto **adn-servers-manager-api** (entorno QA)
3. Ve a la pestaña **Variables**
4. Edita `DATABASE_URL` y agrega `&schema=qa` al final
5. Edita `DIRECT_URL` y agrega `?schema=qa` al final
6. Guarda los cambios (se redesplegará automáticamente)

### 2. Actualizar Frontend

1. Ve a Railway Dashboard
2. Selecciona el proyecto **adn-servers-manager-front** (entorno QA)
3. Ve a la pestaña **Variables**
4. Agrega nueva variable:
   - **Nombre:** `NEXT_PUBLIC_SUPABASE_SCHEMA`
   - **Valor:** `qa`
5. Guarda los cambios (se redesplegará automáticamente)

### 3. Verificar el Deploy

Espera 2-3 minutos para que Railway complete el deploy automático de ambos servicios.

### 4. Probar

1. Accede a `https://sm.apps-adn.com` (QA)
2. Haz login
3. Verifica que:
   - No hay datos de producción
   - Las tablas están vacías (como debe ser en QA)
   - El Realtime funciona correctamente (revisa la consola del navegador)

---

## 🔍 Cómo Verificar que Funciona

### En el Backend (API)

Revisa los logs de Railway para el servicio API. Deberías ver:

```
[PrismaService] Configurando Prisma para usar schema: qa
[PrismaService] Search path establecido a "qa" en nueva conexión
[PrismaService] Prisma conectado exitosamente
```

### En el Frontend

Abre la consola del navegador (F12) y busca estos logs:

```
[Realtime] Iniciando suscripción a snapshot_executions...
[Realtime] Usando schema: qa
[Realtime] ✅ Conectado a snapshot_executions
```

---

## 📚 Información Adicional

### Estructura de Schemas en Supabase

- **`public`**: Schema de producción (usado por main)
- **`qa`**: Schema de QA (usado por qa)
- Ambos schemas tienen la misma estructura de tablas
- Los datos están completamente separados

### Variables de Entorno por Ambiente

| Variable | Desarrollo | QA | Producción |
|----------|-----------|-----|------------|
| `DATABASE_URL` | `...?schema=public` | `...?schema=qa` | `...?schema=public` |
| `DIRECT_URL` | `...?schema=public` | `...?schema=qa` | `...?schema=public` |
| `NEXT_PUBLIC_SUPABASE_SCHEMA` | `public` | `qa` | `public` |

---

## ⚠️ Importante

- **NO** modifiques las variables de producción
- **NO** elimines el parámetro `pgbouncer=true` de `DATABASE_URL`
- Los cambios en Railway se aplican automáticamente al guardar
- El deploy puede tardar 2-3 minutos

---

## 🐛 Troubleshooting

### Problema: Sigo viendo datos de producción

**Solución:** Verifica que:
1. Las variables tengan exactamente `&schema=qa` (backend) y `NEXT_PUBLIC_SUPABASE_SCHEMA=qa` (frontend)
2. El deploy se completó exitosamente en Railway
3. Limpiaste la caché del navegador (Ctrl+Shift+R)

### Problema: Realtime no funciona

**Solución:** Verifica en la consola del navegador que el schema sea `qa`. Si sigue siendo `public`, el deploy del frontend no se completó.

### Problema: Error de conexión a la base de datos

**Solución:** Verifica que no hayas eliminado `pgbouncer=true` de `DATABASE_URL`. Debe quedar: `?pgbouncer=true&schema=qa`
