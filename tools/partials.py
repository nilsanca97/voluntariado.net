#!/usr/bin/env python3
"""Inserta la cabecera y el pie comunes en todas las páginas HTML de la raíz.

Uso (desde la raíz del repositorio):
    python3 tools/partials.py

No es un paso de build: las páginas ya están completas en el repositorio y
Render las sirve tal cual. Este script solo sirve para que, si se cambia
partials/cabecera.html o partials/pie.html, el cambio llegue a todas las
páginas sin tener que copiarlo a mano.

Cada página marca su sección en <body data-seccion="..."> (conoce, hazte,
formate, actualidad, entidades o nada) y el script pone aria-current en el
enlace del menú correspondiente: "page" si el enlace apunta a esa misma
página, "true" si la página está dentro de esa sección.
"""
import pathlib
import re

RAIZ = pathlib.Path(__file__).resolve().parent.parent
CAB = (RAIZ / "partials" / "cabecera.html").read_text(encoding="utf-8")
PIE = (RAIZ / "partials" / "pie.html").read_text(encoding="utf-8")

DESTINO = {
    "conoce": "conoce.html",
    "hazte": "6-pasos.html",
    "formate": "formate.html",
    "actualidad": "actualidad.html",
    "entidades": "para-entidades.html",
    "contacta": "contacta.html",
}


def cabecera(pagina: str, seccion: str) -> str:
    html = CAB
    for clave, destino in DESTINO.items():
        valor = ""
        if clave == seccion:
            valor = ' aria-current="page"' if destino == pagina else ' aria-current="true"'
        html = html.replace("{{" + clave + "}}", valor)
    return html


def bloque(texto: str, nombre: str, contenido: str) -> str:
    patron = re.compile(r"(<!-- %s -->\n).*?(<!-- /%s -->)" % (nombre, nombre), re.S)
    if not patron.search(texto):
        raise SystemExit(f"Falta el marcador <!-- {nombre} --> en la página")
    return patron.sub(lambda m: m.group(1) + contenido + m.group(2), texto)


for ruta in sorted(RAIZ.glob("*.html")):
    texto = ruta.read_text(encoding="utf-8")
    m = re.search(r'<body[^>]*data-seccion="([^"]*)"', texto)
    seccion = m.group(1) if m else ""
    nuevo = bloque(texto, "CABECERA", cabecera(ruta.name, seccion))
    pie = PIE
    if ruta.name == "6-pasos.html":
        # Al final de la guía, el siguiente paso natural son las ofertas (no repetir «Hazte voluntario/a»)
        pie = pie.replace(
            '<a class="btn" href="6-pasos.html">Hazte voluntario/a <span aria-hidden="true">→</span></a>',
            '<a class="btn" href="ofertas.html">Ver ofertas abiertas <span aria-hidden="true">→</span></a>')
    nuevo = bloque(nuevo, "PIE", pie)
    if nuevo != texto:
        ruta.write_text(nuevo, encoding="utf-8")
        print("actualizada", ruta.name)
