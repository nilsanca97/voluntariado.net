# voluntariado.net · Prototipo navegable del rediseño

Web estática (HTML, CSS y JavaScript sin frameworks) que convierte el mockup del rediseño de voluntariado.net en un prototipo navegable, para enseñarlo al equipo y probarlo en móvil y con herramientas de accesibilidad.

**No es la web definitiva**: la definitiva se montará en WordPress con Divi 5. Los formularios no envían nada (solo se validan en el navegador) y los enlaces a páginas que no forman parte del prototipo muestran un aviso.

## Estructura

```
/index.html              Home
/conoce.html             Conoce el voluntariado
/6-pasos.html            Hazte voluntario/a › 6 pasos
/directorio.html         Directorio de entidades
/ficha-entidad.html      Ficha de entidad
/ofertas.html            Ofertas de voluntariado
/formate.html            Fórmate › Catálogo de cursos
/para-entidades.html     Para entidades (3 formularios)
/actualidad.html         Actualidad y recursos
/assets/css/styles.css   Hoja de estilos única (variables CSS en :root)
/assets/js/main.js       Toda la interactividad
/assets/img/             Fotos de la biblioteca de medios
/partials/               Cabecera y pie comunes (fuente)
/tools/partials.py       Copia la cabecera y el pie en todas las páginas
render.yaml              Configuración de Render (Static Site)
```

## Verlo en local

No hace falta instalar nada: basta con servir la carpeta con cualquier servidor estático (abrir los archivos con doble clic también funciona, pero es mejor con servidor para que las rutas se comporten como en Render).

Con Python (viene instalado en macOS y Linux):

```bash
python3 -m http.server 8080
```

y abre <http://localhost:8080>.

Con Node:

```bash
npx serve .
```

## Cabecera y pie comunes

La cabecera y el pie están copiados dentro de cada página (entre los comentarios `<!-- CABECERA -->` y `<!-- PIE -->`) para que Render las sirva sin build. Si cambias `partials/cabecera.html` o `partials/pie.html`, ejecuta:

```bash
python3 tools/partials.py
```

El script marca con `aria-current` la sección activa según el atributo `data-seccion` del `<body>` de cada página.

## Desplegar en Render

Opción A · Blueprint (usa `render.yaml`):

1. En Render, **New › Blueprint** y elige este repositorio.
2. Render detecta `render.yaml` y crea el Static Site `voluntariado-prototipo`.
3. Cada push a la rama configurada vuelve a publicar la web.

Opción B · a mano:

1. En Render, **New › Static Site** y elige este repositorio y la rama.
2. **Build Command**: déjalo vacío.
3. **Publish Directory**: `.`
4. Crear. La URL será del tipo `https://voluntariado-prototipo.onrender.com`.

El prototipo envía la cabecera `X-Robots-Tag: noindex` (y las páginas llevan `<meta name="robots" content="noindex">`) para que no lo indexen los buscadores.
