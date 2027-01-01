# hernirod

Web personal: https://hernanrodeblas-tech.github.io/ (español) y https://hernanrodeblas-tech.github.io/en/ (inglés).

HTML y CSS estáticos, sin frameworks ni paquetes. GitHub Pages la publica tal cual desde la rama `main`.

## Añadir un proyecto

Solo hay que editar [`data/projects.json`](data/projects.json): añade un bloque más dentro de `"projects"`. El orden
del archivo es el orden en la web.

```json
{
  "id": "mi-proyecto",
  "name": "Mi proyecto",
  "mark": "MP",
  "badge": "VR",
  "summary": {
    "es": "Qué es y por qué es interesante, en una o dos frases.",
    "en": "What it is and why it is interesting, in one or two sentences."
  },
  "tags": ["C#", "Unity"],
  "links": [
    { "type": "site", "url": "https://..." },
    { "type": "code", "url": "https://github.com/hernanrodeblas-tech/mi-proyecto" },
    { "type": "download", "url": "https://github.com/hernanrodeblas-tech/mi-proyecto/releases" }
  ]
}
```

| Campo | Qué hace |
|---|---|
| `id` | Identificador sin espacios; permite enlazar a `#p-<id>`. |
| `name` | Nombre visible. |
| `summary` | Descripción en `es` y `en`. |
| `tags` | Tecnologías (se muestran como etiquetas). |
| `links` | `type` puede ser `site` (Web), `code` (Código), `download` (Descargar), `video` (Tráiler) o `demo`. La `url` puede ser un texto o `{ "es": ..., "en": ... }`. Para otro texto, usa `"label": { "es": "...", "en": "..." }`. |
| `image` | Opcional. Ruta a una captura dentro de `assets/projects/`. Puede ser un texto o `{ "es": ..., "en": ... }`. `imageDark` es la versión para modo oscuro e `imageAlt` el texto alternativo (`es`/`en`). Para elegir qué parte queda en el centro del recorte: `"imageFocus": { "x": 0.6, "y": 0.4 }` (de 0 a 1 desde la esquina superior izquierda). |
| `imageFit` | Opcional, para tarjetas `featured`: `cover` hace que una foto llene su mitad de la tarjeta (sin él, la imagen se muestra entera, como la ventana de una app). |
| `mark` | Si no hay imagen: las letras grandes de la portada. |
| `badge` | Opcional: etiqueta pequeña en la esquina de la portada (p. ej. `VR`). |
| `featured` | `true` para la tarjeta grande a todo el ancho. |
| `size` | Opcional: `featured`, `big` o `small` para forzar el tamaño; si no, se alternan solos. |
| `hidden` | `true` para ocultarlo sin borrarlo. |

Después: `git add -A`, `git commit` y `git push`. GitHub Pages la actualiza en uno o dos minutos.

El número de proyectos del inicio se calcula solo.

## Habilidades y textos

Están directamente en `index.html` (español) y `en/index.html` (inglés).

## Gráfica de lenguajes

La gráfica radial de «Habilidades» lee [`data/languages.json`](data/languages.json): bytes de código por lenguaje
sumando los repos públicos (lo que GitHub cuenta en cada repo), sin esta web ni los archivos generados que el
script lista en `$generated`. Para actualizarla con los repos de ahora, en
PowerShell desde esta carpeta:

```powershell
.\tools\update-languages.ps1
```

Necesita `gh` con la sesión iniciada. Reescribe `data/languages.json`; luego haz commit y push.

## Diagrama de perfil

El diagrama de araña «Mi perfil, en siete ejes» lee [`data/profile.json`](data/profile.json). Cada eje tiene un
nombre corto para el gráfico (`short`), el título completo (`label`), una nota (`note`), todo en `es` y `en`, y su
valor (`value`, de 1 a `max`). Puedes cambiar valores, textos o añadir y quitar ejes (mínimo 3).
