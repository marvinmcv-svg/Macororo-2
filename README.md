# Halden Peaks · portada

`index.html` es la portada de **Halden Peaks**: un viaje en ascensor controlado por scroll. Es un solo archivo (fuentes embebidas); las imágenes y los clips se cargan desde Higgsfield y `mp4box` desde unpkg.

El sitio de Macororó se movió a `macororo.html` (`/macororo`) y se describe abajo.

Publicado en Cloudflare Workers: <https://halden-peaks.marvinmcv.workers.dev>. Para actualizarlo, `npx wrangler deploy` (config en `wrangler.jsonc`; `.assetsignore` define qué archivos no se publican).

---

# Macororó 16|17 · City Park — sitio web

Sitio inmersivo para **Macororó 16|17** (Grupo Macororó, Santa Cruz de la Sierra).
Es estático y no tiene dependencias, así que se despliega tal cual en Vercel, Netlify o cualquier hosting.

## Experiencia

| Sección | Qué hace |
|---|---|
| **Hero** | Fachada real a pantalla completa con Ken Burns y la tarjeta de la unidad destacada (Piso 24 · 102 m² · US$ 165.000). |
| **Residencias** | Plano esquemático en vidrio ("Elegí un ambiente"). Cada ambiente abre un visor inmersivo con mini-mapa **"Estás aquí"**, pestañas, flechas, swipe y el botón **Foto real ↔ Render**. |
| **Disponible** | Ficha de la unidad y el plano real en un modal. |
| **Amenidades** | Grilla editorial con 7 amenidades; cada una abre el visor en pantalla completa. |
| **Vistas** | Ventana con la vista real desde la torre, selector Día/Noche y slider de hora (17:00 → 23:00). El slider también lleva el hero del atardecer a la noche. |
| **Ubicación** | Vista aérea, masterplan y torres en pestañas, más un link a "Cómo llegar". |
| **Recorrido real** | Video vertical del departamento a estrenar y fotos reales. |
| **Trayectoria** | Macororó 10 → 19. |
| **Visita privada** | Formulario de leads (ver configuración). |
| **⌘K / Ctrl K / "/"** | Paleta "Ir a…" para saltar a cualquier ambiente, amenidad o sección. |

Rutas profundas: `/macororo#/residencias/cocina`, `/macororo#/amenidades/spa`, `/macororo#/real/balcon`.

## Correr localmente

```bash
python3 -m http.server 8080
```

## Configurar leads (`config.js`)

- `whatsapp`: número de ventas (solo dígitos, con código de país). El formulario abre WhatsApp con el mensaje listo.
- `supabaseUrl` + `supabaseAnonKey`: además guarda cada lead en la tabla `leads`. Primero aplicá `supabase/leads.sql`; su política RLS solo permite inserts.
- Si no configurás nada, el formulario copia el mensaje y abre un DM de Instagram a @grupo.macororo.

## Medios

Todo sale de la carpeta de Drive del proyecto:
- Se quitaron las marcas de agua de terceros. En los mapas, el pin dorado de la marca tapa la zona retocada.
- Las imágenes se convirtieron a WebP (≈3,7 MB en total).
- Las fotos "reales" son cuadros del video de recorrido.
- El video se re-codificó a 540p H.264 sin audio (1,4 MB).

`assets/img` — renders y fotos · `assets/video/recorrido.mp4` — recorrido real.
