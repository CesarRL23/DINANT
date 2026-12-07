# DINANT · Joyería con probador virtual

Web de DINANT donde el cliente elige una joya y se ve con ella puesta usando la cámara.

- **Next.js** (React) para la web
- **MediaPipe Face Landmarker** (Google) para detectar la cara en tiempo real
- Todo se procesa en el dispositivo del cliente: el video no se envía a ningún servidor

## Probar en tu computadora

```bash
npm install
npm run dev
```

Abre http://localhost:3000 en Chrome, Edge o Safari y permite el acceso a la cámara.

## Publicar en Vercel

1. Sube esta carpeta a un repositorio nuevo de GitHub:
   ```bash
   git init
   git add .
   git commit -m "DINANT fase 1: catálogo y probador virtual"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/dinant.git
   git push -u origin main
   ```
2. Entra a https://vercel.com, inicia sesión con GitHub y pulsa **Add New → Project**.
3. Elige el repositorio `dinant` y pulsa **Deploy** (Vercel detecta Next.js solo).
4. Listo: cada `git push` a `main` actualiza la web. Si trabajas en otra rama, Vercel crea un
   enlace de vista previa aparte para mostrarle al cliente lo nuevo.

> La cámara solo funciona con HTTPS (o en localhost). Vercel ya da HTTPS automáticamente.

## Agregar o cambiar joyas

1. Guarda la imagen en `public/productos/`: PNG o WebP con **fondo transparente**, de buena resolución
   (mínimo 1200 px de ancho) y sin marcas de agua.
   - Collares: la cadena en forma de "U", con los extremos arriba a la izquierda y a la derecha.
   - Anillos: el anillo solo, recortado.
2. Agrega la joya en `lib/productos.js` (ahí está explicado qué significa cada campo).
   Los nombres, materiales y descripciones actuales son de ejemplo.
3. Si en la cámara queda corrida, ajusta `ancho` y `bajada` del objeto `prueba`.

## Páginas

| Ruta | Qué muestra |
|---|---|
| `/` | Inicio: portada, categorías, probador virtual, selección y la casa |
| `/joyeria`, `/joyeria/anillos`, `/joyeria/collares` | Catálogo con filtros |
| `/producto/[id]` | Ficha de la joya con el botón **Pruébatelo con tu cámara** |

## Archivos principales

| Archivo | Qué hace |
|---|---|
| `lib/productos.js` | Catálogo y categorías |
| `app/page.jsx` | Página de inicio |
| `app/producto/[id]/page.jsx` | Ficha de producto |
| `components/Probador.jsx` | Cámara: detección de cara (collares) y de mano (anillos) |
| `app/globals.css` | Todo el diseño |

## Próximas fases

- Fase 2: foto con la joya puesta para descargar o compartir
- Fase 3: joyas en 3D con brillo realista y que el arete se esconda detrás de la oreja
- Fase 4: pulseras y aretes
