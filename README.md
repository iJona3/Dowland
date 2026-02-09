# MediaDownloader - Static Web App

Esta es una versión **completamente estática** de MediaDownloader.
¡No requiere backend, PHP, ni servidores complejos!

Está lista para subirse a **Netlify**, **Vercel** o **GitHub Pages**.

## 🚀 Cómo subir a Netlify

1.  Regístrate o inicia sesión en [Netlify](https://www.netlify.com/).
2.  Ve a tu panel de control ("Team Overview").
3.  Arrastra la carpeta **`Dowland`** (completa) al cuadro que dice **"Drag and drop your site output folder here"**.
4.  ¡Listo! En unos segundos tendrás un enlace público (ej. `https://mi-downloader-genial.netlify.app`).

## ⚙️ Cómo funciona

Esta aplicación utiliza **APIs públicas** (como la increíble [Cobalt API](https://cobalt.tools)) para procesar las descargas.
El navegador (JavaScript) envía la URL a estas APIs y recibe un enlace directo de descarga.

### Características
*   ✅ **Sin Backend**: Solo HTML, CSS y JS.
*   ✅ **Multi-sitio**: YouTube, SoundCloud, TikTok, Twitter/X, Instagram, etc.
*   ✅ **Formatos**: Puedes elegir entre Video (hasta 1080p) o solo Audio (MP3).
*   ✅ **Diseño Moderno**: Interfaz oscura, limpia y rápida.

## ⚠️ Nota sobre confiabilidad

Dado que usa APIs públicas gratuitas, a veces los servidores pueden estar saturados. El script está programado para intentar con varios servidores automáticamente. Si falla, intenta de nuevo en unos minutos.
