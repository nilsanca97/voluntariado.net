# Pendientes del prototipo

## Logo de voluntariado.net

Preguntar si existe un logotipo de **voluntariado.net** (archivo SVG o PNG con fondo transparente). Ahora la cabecera lleva el logo de Fundación Conecta+ (`assets/img/logo-fundacion-conecta.png`) seguido del nombre «voluntariado.net» escrito en texto, y el pie solo lleva el nombre en texto. Cuando esté el logo, sustituirlo en `partials/cabecera.html` y `partials/pie.html` y ejecutar `python3 tools/partials.py`.

## Fotos: 3 fotos que aún se repiten

Hay que buscar 3 fotos nuevas para que no se repita ninguna imagen en el prototipo. Tienen que ser **distintas de las que ya se usan** en «Para entidades», «Fórmate» y «Conoce» (y, en general, de cualquier otra del prototipo).

| Hueco | Dónde | Foto actual | Por qué hay que cambiarla |
|---|---|---|---|
| N4 | Actualidad · noticia «Abiertas las inscripciones a los Campos de Voluntariado…» | `assets/img/noticia-4.webp` (manos unidas) | Es la misma que la primera pantalla de Para entidades (`hero-entidades`) |
| F1 | Home · bloque «03 · Fórmate · Aprende a tu ritmo» | `assets/img/hero-formate-960.jpg` (jóvenes con portátiles) | Es la misma que la primera pantalla de Fórmate |
| F2 | Para entidades · columna lateral («Jóvenes voluntarios en el Foro de Juventud») | `assets/img/hero-conoce-960.jpg` (voluntarias con camisetas) | Es la misma que la primera pantalla de Conoce |

Cuando estén las fotos: adjuntarlas indicando el hueco (N4, F1, F2). Las que estén en `devvoluntariado.fundacionesplai.org` hay que adjuntarlas como archivo, porque ese servidor no es accesible desde fuera.

### Repeticiones que se mantienen a propósito

- Las 10 fotos de los tipos de voluntariado salen en la Home y en Conoce (es el mismo bloque de «cortinas»).
- Las tarjetas del Directorio, de la Ficha de entidad («Entidades parecidas») y de Ofertas usan la foto de su tipo como **imagen por defecto** cuando la entidad o la oferta no tiene imagen propia, tal como indican las notas de montaje.

## Historias: ¿página propia en el futuro?

Ahora las 10 historias están en Conoce (en móvil: 3 visibles y «Ver más historias»). Valorar una página propia de testimonios si las historias crecen mucho (30–50 o más), si cada una tendrá contenido ampliado (texto largo, entrevista, vídeo, foto real) o si se quieren filtrar por tipo de voluntariado o lugar. En ese caso: 3 historias destacadas en Conoce + enlace «Ver todas las historias →».

## Preguntas frecuentes: ¿página propia en la web definitiva?

Ahora las 15 preguntas están en Conoce. En WordPress, valorar una página de «Ayuda / Preguntas frecuentes» si crecen (más de 30, con buscador) o si se quieren unir con las «Preguntas de entidades» de Para entidades en un único centro de ayuda. Una página de preguntas frecuentes bien marcada (datos estructurados FAQPage) además ayuda a aparecer en Google. El enlace «Escríbenos» del final del bloque está pendiente de la página de contacto.

## Menú: «Hazte voluntario/a» como desplegable

La sección «Hazte voluntario/a» tiene tres páginas (6 pasos, Directorio de entidades y Ofertas), pero el menú solo lleva a 6 pasos. Valorar convertir ese enlace en un desplegable (como en el HUB de Fundación Conecta+) con: «Empieza en 6 pasos», «Busca una entidad» y «Ofertas de voluntariado», para que cada persona elija su puerta desde cualquier página. Afecta a la cabecera de escritorio y al menú de móvil (accesible con teclado: botón con aria-expanded y Esc para cerrar).

## 6 pasos: llamada final «¿Prefieres hacerlo con nosotros?»

Repasar y decidir qué hacer con el bloque final de `6-pasos.html` («Voluntariado con la Fundación · ¿Prefieres hacerlo con nosotros? · Ver proyectos e inscribirme»): si se mantiene, a dónde lleva (ahora no tiene destino) y si encaja después de un recorrido que termina en Ofertas y Fórmate.

## Pie de página: consultar con el referente

Puntos abiertos del pie (los ya decididos están aplicados: sin «Archivo del foro», con Directorio y Ofertas en «Explora» y con «Ver portales de Fundación Conecta+» en «La fundación»):

1. **Contacto directo visible:** ¿se pone en el pie un email (y teléfono) de contacto? Indicar cuáles.
2. **Redes sociales:** ¿tiene la fundación o voluntariado.net perfiles que deban aparecer? Indicar cuáles y sus enlaces.
3. **Logos de financiadores:** si el portal recibe subvenciones (ministerio, 0,7 % IRPF…), suele ser obligatorio mostrar sus logos. Confirmar si hace falta y conseguir los logos.
4. **«Configurar cookies»:** solo tiene sentido si la web definitiva tiene un aviso de cookies que se pueda reabrir. Confirmar.
6. **Logo en el pie:** ahora es el nombre en texto. Poner el logo de voluntariado.net cuando exista (ver «Logo de voluntariado.net») o, mientras tanto, el de Fundación Conecta+ como en la cabecera.
7. **Pie en móvil:** el mockup de móvil plegaba las columnas en desplegables. Ahora están abiertas en dos columnas (recomendado para usuarios con poca experiencia). Confirmar.

## Contacta: datos reales

En `contacta.html` faltan los datos reales de voluntariado.net: teléfono, email de contacto y horario de atención (ahora entre corchetes). Las sedes son las de Fundación Conecta+ (las mismas que en Gestión Tercer Sector): confirmar que son correctas para voluntariado.net. La foto de fondo de la primera pantalla sale de un recorte circular de 357 px ampliado y suavizado: conseguir el original a buena resolución (mínimo 1920 px de ancho) para que se vea nítida.

