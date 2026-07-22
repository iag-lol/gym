# KetoFit Control

Aplicación web **PWA** para control de **pérdida de peso**, **alimentación
cetogénica**, **ayuno**, **ejercicio**, **pasos**, **calorías** y **medidas
corporales**, diseñada específicamente para un **turno nocturno** (22:00–08:00)
y una meta inicial de **12 semanas**.

Mobile-first, oscura y premium, instalable como app, y **completamente conectada
a Supabase** (autenticación, PostgreSQL con RLS, Storage e historial real).

---

## ✨ Características

- **Hoy**: línea de tiempo de la jornada adaptada al turno nocturno, resumen de
  calorías/macros/pasos/déficit, cumplimiento, racha, entrenamiento del día,
  ayuno con cuenta regresiva y accesos rápidos (peso, agua, café, pasos,
  consumo, calorías del reloj, cancelar entrenamiento).
- **Alimentación**: comidas planificadas (primera, principal, turno) con
  preparación paso a paso, control cetogénico (carbos totales, fibra, **netos**,
  semáforo verde/amarillo/naranja/rojo), registro de cetonas ("cetosis
  confirmada" sólo con medición válida), agregar consumo desde catálogo, agua y
  café, y alertas (1.500/1.700/1.800 kcal, carbos > 30 g, proteína baja).
- **Ejercicios**: rutina lunes–viernes (cardio + máquinas para conservar
  músculo), registro de cardio (duración, velocidad, inclinación, FC, calorías,
  esfuerzo) y de máquinas (peso, series, reps), **cancelar entrenamiento** con
  motivo, catálogo de máquinas con instrucciones paso a paso.
- **Progreso**: peso inicial/actual/objetivo, kg perdidos, % de meta, déficit
  acumulado, promedios, **gráficos** (peso, déficit, carbos, proteína, pasos,
  cumplimiento, cintura) con filtros 7d/30d/12sem/6m/todo, y cambios de medidas.
- **Más**: Ayuno (historial, rachas, promedio), Pasos (promedios, racha, mejor
  día, comparación semanal), **Logros** (medallas con progreso real), **Metas**
  (objetivo de 12 semanas, proyección, riesgo de atraso, modo mantenimiento),
  **Lista de compras** (precios, costo semanal/mensual, stock), **Historial**
  (por jornada + export CSV/PDF), **Notificaciones** locales, **Configuración**
  completa (perfil editable, Mifflin-St Jeor, método de cálculo, eliminar cuenta).

### Motor de cálculo transparente
- **Metabolismo basal**: Mifflin-St Jeor (usa sexo biológico).
- **Déficit** en 3 modos: (1) calorías totales del reloj, (2) activas + basal,
  (3) estimación (basal × factor + pasos). Evita duplicar pasos/gimnasio.
- **Pérdida teórica** = déficit acumulado ÷ 7.700 (siempre marcada como
  estimación).
- **Jornada nocturna**: el "día lógico" empieza al despertar (17:30), por lo que
  la comida de las 02:30 pertenece a la jornada del día anterior.

---

## 🧱 Stack

- **Next.js 14** (App Router) · **React 18** · **TypeScript estricto**
- **Tailwind CSS** (tema oscuro, componentes accesibles)
- **Supabase** (Auth · PostgreSQL · RLS · Storage) vía `@supabase/ssr`
- **Recharts** (gráficos) · **Lucide** (íconos) · **date-fns / date-fns-tz**
- **React Hook Form** + **Zod** (validación)
- **PWA**: manifest + service worker (offline básico, arquitectura push lista)

---

## 🚀 Puesta en marcha

### 1) Requisitos
- Node.js ≥ 18.18 (recomendado 20+)
- Una cuenta y proyecto en [Supabase](https://supabase.com)

### 2) Instalar dependencias
```bash
npm install
```

### 3) Variables de entorno
Copia `.env.example` a `.env.local` y completa con los datos de tu proyecto
(Supabase → Project Settings → API):
```bash
cp .env.example .env.local
```
```env
NEXT_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
SUPABASE_SERVICE_ROLE_KEY=            # opcional, sólo para eliminar cuenta
NEXT_PUBLIC_APP_NAME=KetoFit Control
NEXT_PUBLIC_DEFAULT_TIMEZONE=America/Santiago
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```
> `NEXT_PUBLIC_*` se incrustan en el build: defínelas **antes** de `npm run build`.

### 4) Base de datos
Ejecuta las migraciones en orden (SQL Editor o CLI). Ver
[`supabase/migrations/README.md`](supabase/migrations/README.md):
```
0001_schema.sql → 0002_rls.sql → 0003_storage.sql → 0004_seed.sql
```

### 5) Configurar Auth (opcional pero recomendado)
- Supabase → Authentication → URL Configuration:
  - **Site URL**: `http://localhost:3000` (y tu dominio en producción)
  - **Redirect URLs**: agrega `http://localhost:3000/auth/callback`
- Para pruebas rápidas puedes desactivar "Confirm email" en Auth → Providers →
  Email.

### 6) Ejecutar
```bash
npm run dev
```
Abre `http://localhost:3000` → **Crear cuenta** → completa el **onboarding**
(sexo biológico, edad, altura, pesos y meta de pasos) → ¡listo!

---

## 📦 Scripts

| Script | Descripción |
|---|---|
| `npm run dev` | Desarrollo |
| `npm run build` | Build de producción |
| `npm run start` | Servir el build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Verificación de tipos |

---

## 📱 Instalar como PWA
- **Android/Chrome**: menú → "Agregar a la pantalla de inicio".
- **iOS/Safari**: Compartir → "Agregar a inicio".
- **Escritorio**: ícono de instalar en la barra de direcciones.

Los íconos están en `public/icons`. Puedes reemplazar `icon-192.png` /
`icon-512.png` por los tuyos manteniendo los nombres.

---

## ☁️ Despliegue (Vercel)

1. Sube el repo a GitHub.
2. En [Vercel](https://vercel.com) → **New Project** → importa el repo.
3. **Environment Variables**: agrega las mismas de `.env.local`
   (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, etc.).
4. Deploy. Vercel detecta Next.js automáticamente.
5. En Supabase → Auth → URL Configuration, agrega tu dominio de Vercel a
   **Site URL** y **Redirect URLs** (`https://tu-dominio/auth/callback`).

> También funciona en cualquier host con soporte Node/Next (Netlify, Render,
> Railway, self-hosted). Para self-hosting: `npm run build && npm run start`.

---

## 🔐 Seguridad
- **RLS** activo en todas las tablas de usuario.
- Storage privado por usuario para **fotos de progreso** y **de comidas**
  (`{user_id}/archivo`), y bucket público sólo para **imágenes de máquinas**.
- La `service_role key` **nunca** se expone al cliente (sólo en el route handler
  de eliminación de cuenta, del lado servidor).

---

## 🗂️ Estructura

```
src/
  app/
    (auth)/            login · registro · recuperar
    (app)/             hoy · alimentacion · ejercicios · progreso · mas
                       + ayuno · pasos · logros · metas · compras
                       + historial · notificaciones · configuracion
    api/delete-account route handler (service role)
    auth/callback      intercambio de código OAuth/recuperación
    bienvenida         onboarding
  components/          UI + secciones (client components)
  lib/
    supabase/          clientes browser/server/middleware + tipos
    calc/              metabolism · keto · alertas
    date/turno.ts      lógica de jornada nocturna (día lógico)
    data/              agregadores (day, metrics, profile)
    seed/              plan (plantillas) + ensure (siembra perezosa)
supabase/migrations/   SQL (schema · rls · storage · seed)
public/                manifest · sw.js · icons
```

---

## ⚠️ Notas de salud
Las estimaciones de calorías, déficit y pérdida de peso son **aproximaciones**
educativas. El peso real varía por agua, glucógeno, sodio y digestión. La app
muestra "consumo compatible con cetosis" por bajos carbohidratos, pero sólo
confirma cetosis con una **medición de cetonas** válida. No sustituye consejo
médico o nutricional profesional.

---

## 🛣️ Roadmap sugerido
- Integración con Google Fit / Health Connect / Apple Health para pasos.
- Notificaciones push (Web Push / FCM) — arquitectura ya preparada en `sw.js`.
- Subida de fotos de progreso/comidas con recorte (buckets ya configurados).
- Export XLSX nativo y PDF con plantilla.
