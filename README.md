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
/contacta.html           Contacto (formulario y sedes)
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

## Qué se puede probar

- **Home**: botones «Ver ofertas de voluntariado» y «Ver entidades», cinta de cifras en movimiento (790 entidades · [n] ofertas abiertas · 13 cursos abiertos; se para al pasar el ratón, con el foco del teclado o con su botón de pausa, y queda quieta con «reducir movimiento»), tipos de voluntariado en «cortina» y carrusel con las 7 últimas noticias y una tarjeta final «Ver todas las noticias», con el funcionamiento del HUB: flechas, arrastre con ratón con inercia y encaje por tarjeta, cursor «Arrastra», deslizar con el dedo y barra de progreso.
- **Conoce**: submenú de sección, cortinas, carrusel de 10 historias (flechas, puntos, teclado y deslizar con el dedo) y 15 preguntas frecuentes.
- **6 pasos**: línea de metro con estaciones, foto por paso y lista desplegable sincronizadas.
- **Directorio y Ofertas**: filtros que funcionan sobre las tarjetas de ejemplo, con recuento anunciado a lectores de pantalla. Admiten parámetros en la URL (`?tipo=Social`, `?provincia=Madrid`, `?q=…`).
- **Fórmate**: filtro Tema (solo temas con cursos), «Solo cursos cortos» y «Ver más cursos». Las pestañas «Todos / Autoformación permanente / Con fechas» solo aparecen si hay cursos de los dos tipos; con los datos del mockup no los hay, así que para verlas abre `formate.html?demo=permanentes`.
- **Para entidades**: 3 pestañas (también por URL: `#entidad`, `#oferta`, `#curso`) con formularios que se validan en el navegador y no envían nada.
- **Actualidad**: filtro Todo / Noticias / Biblioteca y Tema. En móvil, con «Todo» aparece la franja «📚 Biblioteca · 33 recursos →», que activa el filtro Biblioteca.

## Fotos

Proceden de la biblioteca de medios de voluntariado.net (`assets/img/`, renombradas y optimizadas). Las de cabecera tienen versión de 960 y 1920 px; las de los 10 tipos de voluntariado se reutilizan en las tarjetas del directorio.

## Cabecera

Flotante, como la del HUB de Fundación Conecta+: transparente sobre la foto de la primera pantalla, se vuelve sólida (cristal oscuro) al bajar 40 px, se esconde al seguir bajando y vuelve a aparecer en cuanto se sube. No se esconde con el menú o el buscador abiertos, ni mientras el foco del teclado está dentro. En la Ficha de entidad (sin foto arriba) empieza ya sólida. Por debajo de 1360 px el menú pasa a desplegable.

**Nota para revisiones con axe:** en la Home, axe puede marcar el texto de la cabecera transparente como «contraste insuficiente» porque calcula contra el fondo blanco de la página y no ve la foto que hay detrás. Es un falso positivo: cada primera pantalla lleva una capa oscura en la parte de arriba (70 % de opacidad, más el degradado lateral), así que incluso sobre un píxel blanco de la foto el fondo efectivo es, como mucho, un gris medio (rgb 86, 86, 86), y el contraste del texto claro es de 6,9:1 o más.

Con la cabecera sólida (cristal malva al 66 %, el tono del HUB), todo el texto de la cabecera supera 5:1 incluso sobre las secciones blancas. Los logos de voluntariado.net y de Fundación Conecta+ son imágenes; en la cabecera se usa la versión clara del logo de voluntariado.net (`logo-voluntariado-claro.png`, «VOLUNTARIADO» en blanco) y la original queda en `logo-voluntariado.png` para fondos claros.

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
