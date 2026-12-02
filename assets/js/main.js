/* ==========================================================================
   voluntariado.net · Prototipo navegable
   Un único archivo para toda la interactividad. Sin dependencias.
   Cada bloque se activa solo si su HTML está en la página.
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  var conRaton = window.matchMedia('(hover: hover) and (pointer: fine)');

  /* ---------- Aviso (toast) ---------- */
  var avisoTimer;
  function aviso(texto) {
    var el = $('#aviso');
    if (!el) return;
    el.textContent = '';
    clearTimeout(avisoTimer);
    // pequeño retardo para que los lectores de pantalla anuncien el cambio
    setTimeout(function () {
      el.textContent = texto;
      el.classList.add('aviso--visible');
    }, 30);
    avisoTimer = setTimeout(function () { el.classList.remove('aviso--visible'); }, 4200);
  }
  window.vnAviso = aviso;

  /* Enlaces a páginas que no forman parte del prototipo */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="#"]');
    if (!a) return;
    e.preventDefault();
    aviso('Esta página no forma parte del prototipo.');
  });

  /* ---------- Cabecera: menú desplegable y buscador ---------- */
  function initCabecera() {
    var cab = $('#cabecera');
    if (!cab) return;
    var btnMenu = $('#btn-menu');
    var btnBuscar = $('#btn-buscar');
    var buscador = $('#buscador');

    function cerrarMenu(devolverFoco) {
      cab.classList.remove('cab--abierta');
      btnMenu.setAttribute('aria-expanded', 'false');
      if (devolverFoco) btnMenu.focus();
    }
    btnMenu.addEventListener('click', function () {
      var abrir = btnMenu.getAttribute('aria-expanded') !== 'true';
      cab.classList.toggle('cab--abierta', abrir);
      btnMenu.setAttribute('aria-expanded', String(abrir));
      if (abrir) cerrarBuscador();
    });

    function cerrarBuscador(devolverFoco) {
      buscador.hidden = true;
      btnBuscar.setAttribute('aria-expanded', 'false');
      if (devolverFoco) btnBuscar.focus();
    }
    btnBuscar.addEventListener('click', function () {
      var abrir = buscador.hidden;
      buscador.hidden = !abrir;
      btnBuscar.setAttribute('aria-expanded', String(abrir));
      if (abrir) { cerrarMenu(); $('input', buscador).focus(); }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (btnMenu.getAttribute('aria-expanded') === 'true' && cab.contains(document.activeElement)) cerrarMenu(true);
      if (!buscador.hidden && cab.contains(document.activeElement)) cerrarBuscador(true);
    });
    // Al pasar a escritorio, el menú desplegable deja de tener sentido
    window.matchMedia('(min-width: 1280px)').addEventListener('change', function (m) { if (m.matches) cerrarMenu(); });
  }

  /* ---------- Boletín del pie (solo validación en el navegador) ---------- */
  function initBoletin() {
    var f = $('#boletin');
    if (!f) return;
    var input = $('#boletin-email', f);
    var msg = $('#boletin-msg', f);
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!input.value.trim() || !input.validity.valid) {
        input.setAttribute('aria-invalid', 'true');
        msg.className = 'pie__msg pie__msg--error';
        msg.textContent = input.value.trim() ? 'Revisa el email: falta la @ o el dominio.' : 'Escribe tu email para suscribirte.';
        input.focus();
        return;
      }
      input.removeAttribute('aria-invalid');
      msg.className = 'pie__msg';
      msg.textContent = 'Prototipo: el formulario es válido, pero no se envía nada.';
      f.reset();
    });
  }

  /* ---------- Tipos de voluntariado en «cortina» ---------- */
  function initCortinas() {
    var cortinas = $$('[data-cortina]');
    if (!cortinas.length) return;
    function poner(c, abierta) {
      c.classList.toggle('cortina--abierta', abierta);
      $('.cortina__btn', c).setAttribute('aria-expanded', String(abierta));
    }
    cortinas.forEach(function (c) {
      var btn = $('.cortina__btn', c);
      btn.addEventListener('click', function () {
        var abrir = btn.getAttribute('aria-expanded') !== 'true';
        cortinas.forEach(function (o) { if (o !== c) poner(o, false); });
        poner(c, abrir);
      });
      c.addEventListener('mouseenter', function () {
        if (!conRaton.matches) return;
        cortinas.forEach(function (o) { if (o !== c) poner(o, false); });
        poner(c, true);
      });
      c.addEventListener('mouseleave', function () {
        if (!conRaton.matches || c.contains(document.activeElement)) return;
        poner(c, false);
      });
      c.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { poner(c, false); btn.focus(); }
      });
      c.addEventListener('focusout', function (e) {
        if (!c.contains(e.relatedTarget)) poner(c, false);
      });
    });
  }

  /* ---------- Búsqueda rápida de la Home ---------- */
  function initBusquedaRapida() {
    var f = $('#busqueda-rapida');
    if (!f) return;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var destino = $('#rapida-busco', f).value;
      var params = new URLSearchParams();
      var tipo = f.elements.tipo.value;
      var prov = f.elements.provincia.value;
      if (destino === 'formate.html') {
        if (tipo) params.set('tema', tipo);
      } else {
        if (tipo) params.set('tipo', tipo);
        if (prov) params.set('provincia', prov);
      }
      var qs = params.toString();
      window.location.href = destino + (qs ? '?' + qs : '');
    });
  }

  /* ---------- Arranque ---------- */
  function init() {
    initCabecera();
    initBoletin();
    initCortinas();
    initBusquedaRapida();
    (window.vnInits || []).forEach(function (fn) { fn({ $: $, $$: $$, aviso: aviso, reducido: reducido }); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
