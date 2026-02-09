# MediaDownloader - Full Stack (Netlify Functions)

Esta versión contiene **TU PROPIO BACKEND** utilizando **Netlify Functions**.
Ya no depende de APIs públicas de terceros. El código que procesa el video es tuyo y vive en `netlify/functions/server.js`.

## 🛠️ Requisitos

Para que esto funcione, necesitas que Netlify instale las dependencias (`npm install`) y construya la función.

## 🚀 Cómo subir a Netlify (Método Correcto)

El método de "arrastrar carpeta" **NO FUNCIONA** para esta versión porque tiene un backend (Node.js) que necesita instalarse.

Debes usar **Netlify CLI** o **GitHub**:

### Opción A: Usando GitHub (Recomendada)
1.  Sube esta carpeta a un repositorio de GitHub.
2.  En Netlify, crea un "New site from Git".
3.  Selecciona tu repositorio.
4.  Netlify detectará automáticamente el archivo `netlify.toml` y configurará todo.
5.  ¡Dale a Deploy!

### Opción B: Usando Netlify CLI (Desde tu PC)
Si tienes Node.js instalado, puedes desplegar desde tu terminal:

1.  Instala la herramienta de Netlify:
    ```bash
    npm install -g netlify-cli
    ```
2.  Inicia sesión:
    ```bash
    netlify login
    ```
3.  Despliega:
    ```bash
    netlify deploy --prod
    ```
    (Sigue las instrucciones, usa `.` como directorio de publicación).

## ⚙️ Cómo funciona internamente

1.  El frontend (`script.js`) llama a `/api/info?url=...`
2.  `netlify.toml` redirige esa llamada a tu función interna `netlify/functions/server.js`.
3.  La función usa la librería `@distube/ytdl-core` para descifrar la firma de YouTube y obtener el enlace directo.
4.  El enlace se devuelve al frontend para que el usuario descargue.

## Nota sobre YouTube
YouTube actualiza su código frecuentemente para romper descargadores. Si deja de funcionar, necesitarás actualizar la librería `@distube/ytdl-core` en `package.json` y volver a desplegar.
