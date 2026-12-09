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
      if (abrir) {
        cerrarBuscador();
        // los enlaces del menú van antes del botón en el código: llevamos el foco al primero
        $('#menu-principal a').focus();
      }
    });

    function cerrarBuscador(devolverFoco) {
      buscador.hidden = true;
      btnBuscar.setAttribute('aria-expanded', 'false');
      cab.classList.remove('cab--buscando');
      if (devolverFoco) btnBuscar.focus();
    }
    btnBuscar.addEventListener('click', function () {
      var abrir = buscador.hidden;
      buscador.hidden = !abrir;
      btnBuscar.setAttribute('aria-expanded', String(abrir));
      cab.classList.toggle('cab--buscando', abrir);
      if (abrir) { cerrarMenu(); $('input', buscador).focus(); }
    });

    // Comportamiento del HUB: transparente arriba, sólida tras 40 px, se esconde al bajar (a partir de 400 px) y vuelve al subir
    var primera = $('main > :first-child');
    var sinFoto = !primera || !primera.classList.contains('hero');
    var ultimaY = window.scrollY;
    // Durante un salto a una sección (chips de Conoce) la cabecera se queda escondida, para que se vea la barra de chips y el título
    var saltando = false, saltoT = null;
    window.vnSaltoSeccion = function (ms) {
      saltando = true; mostrar(false);
      clearTimeout(saltoT);
      saltoT = setTimeout(function () { saltando = false; ultimaY = window.scrollY; }, ms);
    };
    function alHacerScroll() {
      var y = window.scrollY;
      var d = y - ultimaY;
      cab.classList.toggle('cab--solida', sinFoto || y > 40);
      if (saltando) { ultimaY = y; return; }
      var ocupada = cab.classList.contains('cab--abierta') || !buscador.hidden || cab.contains(document.activeElement);
      if (d > 0 && y > 400 && !ocupada) mostrar(false);
      else if (d < 0 || y <= 400) mostrar(true);
      ultimaY = y;
    }
    function mostrar(si) {
      cab.classList.toggle('cab--oculta', !si);
      document.documentElement.classList.toggle('cab-oculta', !si);
    }
    window.addEventListener('scroll', function () { window.requestAnimationFrame(alHacerScroll); }, { passive: true });
    // Si se llega a la cabecera con el teclado, se muestra aunque estuviera escondida
    cab.addEventListener('focusin', function () { mostrar(true); });
    // primer pintado sin transición (p. ej. la Ficha empieza ya sólida)
    cab.classList.add('cab--quieta');
    alHacerScroll();
    window.requestAnimationFrame(function () { window.requestAnimationFrame(function () { cab.classList.remove('cab--quieta'); }); });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (btnMenu.getAttribute('aria-expanded') === 'true' && cab.contains(document.activeElement)) cerrarMenu(true);
      if (!buscador.hidden && cab.contains(document.activeElement)) cerrarBuscador(true);
    });
    // Al pasar a escritorio, el menú desplegable deja de tener sentido
    window.matchMedia('(min-width: 1360px)').addEventListener('change', function (m) { if (m.matches) cerrarMenu(); });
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

  /* ---------- Utilidades ---------- */
  var params = new URLSearchParams(window.location.search);
  function norm(t) { return (t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function plural(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }
  function ponerSelect(sel, valor) {
    if (!sel || !valor) return;
    Array.prototype.some.call(sel.options, function (o) {
      if ((o.value || o.text) === valor) { sel.value = o.value || o.text; return true; }
      return false;
    });
  }
  /* Grupo de botones-píldora con aria-pressed (selección única) */
  function grupoPills(botones, alCambiar) {
    botones.forEach(function (b) {
      b.addEventListener('click', function () {
        botones.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        alCambiar(b);
      });
    });
  }
  /* Pestañas accesibles (flechas, Inicio, Fin) */
  function pestanas(lista, alCambiar) {
    var tabs = $$('[role="tab"]', lista);
    function activar(t, foco) {
      tabs.forEach(function (o) {
        var on = o === t;
        o.setAttribute('aria-selected', String(on));
        o.tabIndex = on ? 0 : -1;
      });
      if (foco) t.focus();
      alCambiar(t);
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { activar(t); });
      t.addEventListener('keydown', function (e) {
        var j = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % tabs.length;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') j = 0;
        if (e.key === 'End') j = tabs.length - 1;
        if (j !== null) { e.preventDefault(); activar(tabs[j], true); }
      });
    });
    return activar;
  }

  /* ---------- Submenú de sección con la sección actual marcada ---------- */
  function initSubnav() {
    var nav = $('.subnav');
    if (!nav || !('IntersectionObserver' in window)) return;
    // Chips de sección (del hero y de la barra): la sección queda con su título justo debajo de la barra de chips
    function saltar(id, suave) {
      var sec = document.getElementById(id);
      if (!sec) return false;
      var pad = parseFloat(getComputedStyle(sec).paddingTop) || 0;
      var y = sec.getBoundingClientRect().top + window.scrollY + pad - (8 + nav.offsetHeight + 24);
      if (window.vnSaltoSeccion) window.vnSaltoSeccion(suave ? 1200 : 300);
      window.scrollTo({ top: Math.max(0, y), behavior: suave && !reducido.matches ? 'smooth' : 'auto' });
      var tit = $('h2', sec);
      if (tit) { tit.setAttribute('tabindex', '-1'); tit.focus({ preventScroll: true }); }
      return true;
    }
    $$('.subnav a[href^="#"], .hero__ancla[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href').slice(1);
        if (saltar(id, true)) { e.preventDefault(); if (history.pushState) history.pushState(null, '', '#' + id); }
      });
    });
    window.addEventListener('hashchange', function () {
      var h2 = window.location.hash.slice(1);
      if ($$('.subnav a').some(function (a) { return a.getAttribute('href') === '#' + h2; })) setTimeout(function () { saltar(h2, false); }, 30);
    });
    if (window.location.hash) {
      var h = window.location.hash.slice(1);
      if ($$('.subnav a').some(function (a) { return a.getAttribute('href') === '#' + h; })) {
        window.addEventListener('load', function () { setTimeout(function () { saltar(h, false); }, 60); });
      }
    }
    var enlaces = $$('a[href^="#"]', nav);
    var secciones = enlaces.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); }).filter(Boolean);
    function marcar(id) {
      enlaces.forEach(function (a) {
        if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) { if (e.isIntersecting) marcar(e.target.id); });
    }, { rootMargin: '-35% 0px -60% 0px' });
    secciones.forEach(function (s) { io.observe(s); });
    marcar(secciones[0].id);
    // Solo se muestra cuando la primera pantalla (que ya lleva sus propios chips) ha salido de la vista
    var hero = $('.hero');
    if (hero) {
      new IntersectionObserver(function (e) {
        nav.classList.toggle('subnav--visible', !e[0].isIntersecting);
      }, { rootMargin: '-120px 0px 0px 0px' }).observe(hero);
    } else nav.classList.add('subnav--visible');
  }

  /* ---------- Carrusel de historias ---------- */
  function initCarrusel() {
    $$('[data-carrusel]').forEach(function (c) {
      var diapos = $$('.carrusel__diapo', c);
      var puntos = $$('.punto', c);
      var pos = $('[data-pos]', c);
      var actual = 0;
      var total = diapos.length;
      var dos = function (n) { return (n < 10 ? '0' : '') + n; };
      function ir(i, focoPunto) {
        actual = (i + total) % total;
        diapos.forEach(function (d, j) { d.hidden = j !== actual; });
        puntos.forEach(function (p, j) {
          if (j === actual) p.setAttribute('aria-current', 'true'); else p.removeAttribute('aria-current');
        });
        pos.textContent = dos(actual + 1) + ' / ' + dos(total);
        if (focoPunto) puntos[actual].focus();
      }
      $('[data-ant]', c).addEventListener('click', function () { ir(actual - 1); });
      $('[data-sig]', c).addEventListener('click', function () { ir(actual + 1); });
      puntos.forEach(function (p, j) {
        p.addEventListener('click', function () { ir(j); });
        p.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowRight') { e.preventDefault(); ir(j + 1, true); }
          if (e.key === 'ArrowLeft') { e.preventDefault(); ir(j - 1, true); }
          if (e.key === 'Home') { e.preventDefault(); ir(0, true); }
          if (e.key === 'End') { e.preventDefault(); ir(total - 1, true); }
        });
      });
      // Deslizar con el dedo
      var x0 = null;
      var escena = $('.carrusel__diapos', c);
      escena.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      escena.addEventListener('touchend', function (e) {
        if (x0 === null) return;
        var dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 50) ir(actual + (dx < 0 ? 1 : -1));
        x0 = null;
      });
    });
  }

  /* ---------- Conoce · derechos y deberes (mosaico de iconos) ---------- */
  function initDerechos() {
    var d = $('[data-derechos]');
    if (!d) return;
    var tiles = $$('.der-tile', d);
    var panel = $('[data-der-panel]');
    var unaColumna = window.matchMedia('(max-width: 1199px)');
    unaColumna.addEventListener('change', function (m) { if (!m.matches) d.after(panel); });
    tiles.forEach(function (t) {
      t.addEventListener('click', function () {
        tiles.forEach(function (o) { o.setAttribute('aria-pressed', String(o === t)); });
        var esD = t.dataset.k === 'd';
        panel.classList.toggle('der-panel--d', esD);
        panel.classList.toggle('der-panel--b', !esD);
        $('[data-etq]', panel).textContent = esD ? 'Tienes derecho a' : 'Te comprometes a';
        $('[data-t]', panel).textContent = t.dataset.t;
        $('[data-d]', panel).textContent = t.dataset.d;
        // en una columna (tableta y móvil), el panel se coloca justo debajo de la lista del elemento pulsado
        var grupo = t.closest('.der__grupo');
        if (unaColumna.matches) grupo.appendChild(panel);
        // en pantallas pequeñas el panel puede quedar fuera de la vista: se acerca sin mover el foco
        var r = panel.getBoundingClientRect();
        if (r.bottom > window.innerHeight || r.top < 0) panel.scrollIntoView({ block: 'nearest', behavior: reducido.matches ? 'auto' : 'smooth' });
      });
    });
  }

  /* Móvil: pestañas Derechos / Deberes */
  function initDerechosMovil() {
    var m = $('[data-der-movil]');
    if (!m) return;
    var lista = $('[role="tablist"]', m);
    var activar = pestanas(lista, function (t) {
      $$('[role="tabpanel"]', m).forEach(function (p) { p.hidden = p.id !== t.getAttribute('aria-controls'); });
    });
    $('[data-ir-deberes]', m).addEventListener('click', function () {
      activar($('#der-tab-b'), true);
      if (window.vnSaltoSeccion) window.vnSaltoSeccion(900);
      m.scrollIntoView({ block: 'start', behavior: reducido.matches ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Conoce · historias en móvil (3 + «Ver más historias») ---------- */
  function initHistoriasMovil() {
    var m = $('[data-hist-movil]');
    if (!m) return;
    var b = $('[data-hist-mas]', m);
    b.addEventListener('click', function () {
      var ocultas = $$('.hist-card[hidden]', m);
      ocultas.forEach(function (h) { h.hidden = false; });
      b.remove();
      if (ocultas[0]) ocultas[0].focus({ preventScroll: true });
    });
  }

  /* ---------- 6 pasos · línea de metro ---------- */
  function initMetro() {
    var m = $('[data-metro]');
    if (!m) return;
    var estaciones = $$('.estacion', m);
    var fotos = $$('.metro__foto img', m);
    var items = $$('[data-paso-item]', m);
    var num = $('[data-num]', m);
    var anuncio = $('[data-anuncio]', m);
    var ant = $('.metro__flechas [data-ant]', m);
    var sig = $('.metro__flechas [data-sig]', m);
    var nombres = estaciones.map(function (e) { return $('.estacion__nombre', e).lastChild.textContent.trim(); });
    var paso = 1;
    function abrir(item, on) {
      var b = $('.paso__btn', item);
      b.setAttribute('aria-expanded', String(on));
      $('.paso__det', item).hidden = !on;
    }
    function ir(k, opciones) {
      opciones = opciones || {};
      paso = Math.max(1, Math.min(6, k));
      m.style.setProperty('--avance', (paso - 1) / 5);
      estaciones.forEach(function (e, i) {
        var n = i + 1;
        e.classList.toggle('estacion--hecha', n < paso);
        if (n === paso) e.setAttribute('aria-current', 'step'); else e.removeAttribute('aria-current');
      });
      fotos.forEach(function (f, i) { f.classList.toggle('activa', i + 1 === paso); });
      items.forEach(function (it, i) {
        var n = i + 1;
        it.classList.toggle('paso--hecho', n < paso);
        it.classList.toggle('paso--activo', n === paso);
        abrir(it, n === paso);
      });
      num.textContent = '0' + paso;
      ant.disabled = paso === 1;
      sig.disabled = paso === 6;
      anuncio.textContent = 'Paso ' + paso + ' de 6: ' + nombres[paso - 1];
      if (opciones.foco) $('#paso-btn-' + paso).focus();
    }
    estaciones.forEach(function (e, i) { e.addEventListener('click', function () { ir(i + 1); }); });
    ant.addEventListener('click', function () { ir(paso - 1); if (ant.disabled) sig.focus(); });
    sig.addEventListener('click', function () { ir(paso + 1); if (sig.disabled) ant.focus(); });
    items.forEach(function (it, i) {
      var b = $('.paso__btn', it);
      b.addEventListener('click', function () {
        if (i + 1 === paso && b.getAttribute('aria-expanded') === 'true') abrir(it, false);
        else ir(i + 1);
      });
      var s = $('[data-siguiente]', it);
      if (s) s.addEventListener('click', function () { ir(i + 2, { foco: true }); });
    });
  }

  /* ---------- 6 pasos · línea de metro vertical (móvil) ---------- */
  function initMetroVertical() {
    var l = $('[data-metro-v]');
    if (!l) return;
    var pasos = $$('[data-paso-v]', l);
    var movil = window.matchMedia('(max-width: 760px)');
    function act() {
      if (!movil.matches) return;
      var r = l.getBoundingClientRect();
      var mitad = window.innerHeight * 0.55;
      // la línea se rellena hasta la altura de lectura (algo por debajo de la mitad de la pantalla)
      var p = Math.max(0, Math.min(1, (mitad - r.top - 20) / (r.height - 40)));
      l.style.setProperty('--progreso', reducido.matches ? 1 : p);
      var actual = -1;
      pasos.forEach(function (el, i) { if (el.getBoundingClientRect().top < mitad) actual = i; });
      if (actual < 0) actual = 0;
      pasos.forEach(function (el, i) {
        el.classList.toggle('metro-v__paso--hecho', i < actual);
        el.classList.toggle('metro-v__paso--actual', i === actual);
      });
    }
    window.addEventListener('scroll', function () { window.requestAnimationFrame(act); }, { passive: true });
    window.addEventListener('resize', act);
    act();
  }

  /* ---------- Directorio ---------- */
  var CAUSAS = {
    'Social': ['Discapacidad', 'Infancia, juventud y familia', 'Inmigración y refugio', 'Personas mayores', 'Reclusos y ex-reclusos', 'Sin hogar'],
    'Socio-sanitario': ['Salud', 'Adicciones y educación para la salud'],
    'Internacional de cooperación': ['Cooperación al desarrollo', 'Comercio justo']
  };
  function initDirectorio() {
    var d = $('[data-directorio]');
    if (!d) return;
    var f = $('[data-filtros]', d);
    var pills = $$('[data-tipo]', d).filter(function (b) { return b.tagName === 'BUTTON'; });
    var zonaCausa = $('[data-causa-zona]', d);
    var selCausa = $('#f-causa', d);
    var tarjetas = $$('[data-lista] > li', d);
    var recuento = $('[data-recuento]', d);
    var vacio = $('[data-vacio]', d);
    var pag = $('.paginacion', d);
    var tipo = 'Todos';

    function rellenarCausas() {
      var grupos = tipo === 'Todos' ? Object.keys(CAUSAS) : (CAUSAS[tipo] ? [tipo] : []);
      zonaCausa.hidden = grupos.length === 0;
      selCausa.innerHTML = '<option value="">Todas las causas</option>';
      grupos.forEach(function (g) {
        var cont = selCausa;
        if (tipo === 'Todos') { cont = document.createElement('optgroup'); cont.label = g; selCausa.appendChild(cont); }
        CAUSAS[g].forEach(function (c) { var o = document.createElement('option'); o.value = c; o.textContent = c; cont.appendChild(o); });
      });
    }
    function filtrar() {
      var q = norm(f.elements.q.value.trim());
      var donde = f.elements.donde.value;
      var soloOf = f.elements.ofertas.checked;
      var online = f.elements.online.checked;
      var causa = selCausa.value;
      var n = 0;
      tarjetas.forEach(function (t) {
        var a = t.dataset.ambito;
        var ok = (tipo === 'Todos' || t.dataset.tipo === tipo) &&
          (!causa || t.dataset.causa === causa) &&
          (!q || norm(t.textContent).indexOf(q) > -1) &&
          (!soloOf || +t.dataset.ofertas > 0) &&
          (!online || t.dataset.online === '1') &&
          (!donde || (donde === 'estatal' ? a === 'estatal' : donde.indexOf('fuera:') === 0 ? a === 'fuera' : a !== 'fuera'));
        t.hidden = !ok;
        if (ok) n++;
      });
      var hayFiltro = tipo !== 'Todos' || causa || q || donde || soloOf || online;
      recuento.innerHTML = hayFiltro
        ? 'Mostrando <strong>' + n + '</strong> ' + (n === 1 ? 'entidad' : 'entidades') + ' con estos filtros <span class="texto-2">(muestra del prototipo)</span>'
        : 'Mostrando <strong>1–9</strong> de <strong>790</strong> entidades';
      vacio.hidden = n > 0;
      pag.hidden = n === 0;
    }
    function elegirTipo(t) {
      tipo = t;
      pills.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.tipo === t)); });
      rellenarCausas();
      filtrar();
    }
    pills.forEach(function (b) { b.addEventListener('click', function () { elegirTipo(b.dataset.tipo); }); });
    f.addEventListener('input', filtrar);
    f.addEventListener('change', filtrar);
    f.addEventListener('submit', function (e) { e.preventDefault(); });
    selCausa.addEventListener('change', filtrar);
    // Valores que llegan desde la Home o el buscador de la cabecera
    if (params.get('q')) f.elements.q.value = params.get('q');
    var prov = params.get('provincia');
    if (prov === 'Online') f.elements.online.checked = true;
    else if (prov === 'Fuera de España') f.elements.donde.value = 'fuera:';
    else ponerSelect(f.elements.donde, prov);
    var t0 = params.get('tipo');
    elegirTipo(pills.some(function (b) { return b.dataset.tipo === t0; }) ? t0 : 'Todos');
  }

  /* ---------- Ofertas ---------- */
  function initOfertas() {
    var d = $('[data-listado-ofertas]');
    if (!d) return;
    var f = $('[data-filtros]', d);
    var tarjetas = $$('[data-lista] > li', d);
    var recuento = $('[data-recuento]', d);
    var vacio = $('[data-vacio]', d);
    var mod = 'Todas';
    function filtrar() {
      var q = norm(f.elements.q.value.trim());
      var tipo = f.elements.tipo.value;
      var prov = f.elements.provincia.value;
      var n = 0;
      tarjetas.forEach(function (t) {
        var ok = (!q || norm(t.textContent).indexOf(q) > -1) && (!tipo || t.dataset.tipo === tipo) &&
          (mod === 'Todas' || t.dataset.mod === mod) && (!prov || t.dataset.prov !== 'Online');
        t.hidden = !ok;
        if (ok) n++;
      });
      recuento.textContent = 'Se muestran ' + n + ' de ' + tarjetas.length + ' ofertas';
      vacio.hidden = n > 0;
    }
    grupoPills($$('[data-mod]', f).filter(function (b) { return b.tagName === 'BUTTON'; }), function (b) { mod = b.dataset.mod; filtrar(); });
    f.addEventListener('input', filtrar);
    f.addEventListener('change', filtrar);
    f.addEventListener('submit', function (e) { e.preventDefault(); });
    ponerSelect(f.elements.tipo, params.get('tipo'));
    var p = params.get('provincia');
    if (p === 'Online') { var b = $('[data-mod="Online"]', f); if (b) b.click(); }
    else ponerSelect(f.elements.provincia, p);
    filtrar();
  }

  /* ---------- Fórmate · billetes ---------- */
  var TEMAS = ['Voluntariado en general', 'Gestión de entidades', 'Social', 'Socio-sanitario', 'Educativo y ocio', 'Ambiental', 'Internacional de cooperación'];
  function initFormate() {
    var d = $('[data-formate]');
    if (!d) return;
    var billetes = $$('[data-lista] > li', d);
    var selTema = $('[data-tema]', d);
    var micro = $('[data-micro]', d);
    var lista = $('[data-pestanas]', d);
    var recuento = $('[data-recuento]', d);
    var vacio = $('[data-vacio]', d);
    var mas = $('[data-mas]', d);
    var clase = 'Todos';
    var todos = false;
    var LIMITE = 8;

    // Demostración: ?demo=permanentes convierte en «Autoformación permanente» los cursos que en el mockup son de catálogo,
    // para ver las pestañas (que solo aparecen si hay cursos de los dos tipos).
    if (params.get('demo') === 'permanentes') {
      billetes.forEach(function (b) {
        if (b.dataset.demoPerm !== '1') return;
        b.dataset.clase = 'permanente';
        $('[data-fechas]', b).innerHTML = '<div><dt>Válido</dt><dd>Siempre<small>A tu ritmo</small></dd></div>';
      });
    }
    var hayPerm = billetes.some(function (b) { return b.dataset.clase === 'permanente'; });
    var hayFechas = billetes.some(function (b) { return b.dataset.clase === 'fechas'; });
    lista.hidden = !(hayPerm && hayFechas);

    function porClase() { return billetes.filter(function (b) { return clase === 'Todos' || b.dataset.clase === clase; }); }
    function rellenarTemas() {
      var actual = selTema.value;
      var base = porClase();
      selTema.innerHTML = '<option value="">Todos los temas</option>';
      TEMAS.forEach(function (t) {
        var n = base.filter(function (b) { return b.dataset.tema === t; }).length;
        if (!n && t !== actual) return; // solo temas con cursos abiertos
        var o = document.createElement('option');
        o.value = t; o.textContent = t + ' (' + n + ')';
        selTema.appendChild(o);
      });
      selTema.value = actual;
      if (selTema.value !== actual) selTema.value = '';
    }
    function filtrar() {
      var tema = selTema.value;
      var visibles = porClase().filter(function (b) { return (!tema || b.dataset.tema === tema) && (!micro.checked || b.dataset.micro === '1'); });
      billetes.forEach(function (b) { b.hidden = true; });
      var mostrados = todos ? visibles : visibles.slice(0, LIMITE);
      mostrados.forEach(function (b) { b.hidden = false; });
      recuento.textContent = 'Se muestran ' + mostrados.length + ' de ' + plural(visibles.length, 'curso', 'cursos');
      vacio.hidden = visibles.length > 0;
      mas.hidden = todos || visibles.length <= LIMITE;
    }
    pestanas(lista, function (t) { clase = t.dataset.clase; todos = false; rellenarTemas(); filtrar(); });
    selTema.addEventListener('change', function () { todos = false; filtrar(); });
    micro.addEventListener('change', function () { todos = false; filtrar(); });
    mas.addEventListener('click', function () {
      var antes = billetes.filter(function (b) { return !b.hidden; }).length;
      todos = true;
      filtrar();
      var primero = billetes.filter(function (b) { return !b.hidden; })[antes];
      if (primero) $('h3 a', primero).focus();
    });
    rellenarTemas();
    ponerSelect(selTema, params.get('tema'));
    filtrar();
  }

  /* ---------- Para entidades · pestañas y formularios ---------- */
  function initEntidades() {
    var d = $('[data-entidades]');
    if (!d) return;
    var lista = $('[role="tablist"]', d);
    var activar = pestanas(lista, function (t) {
      $$('[role="tabpanel"]', d).forEach(function (p) { p.hidden = p.id !== t.getAttribute('aria-controls'); });
      if (history.replaceState) history.replaceState(null, '', '#' + t.dataset.tab);
    });
    function desdeHash() {
      var h = window.location.hash.slice(1);
      var t = $('[data-tab="' + h + '"]', d);
      if (t) { activar(t); lista.scrollIntoView({ block: 'start' }); }
      if (h === 'preguntas') { var p = $('#preguntas details'); if (p) p.open = true; }
    }
    window.addEventListener('hashchange', desdeHash);
    desdeHash();

    // Contadores de caracteres (mínimo y máximo)
    $$('[data-contador]', d).forEach(function (c) {
      var campo = document.getElementById(c.dataset.contador);
      var min = +campo.dataset.min, max = +campo.getAttribute('maxlength');
      function act() {
        var L = campo.value.length;
        c.textContent = L + ' / ' + max + ' caracteres · ' + (L < min ? 'faltan ' + (min - L) + ' para el mínimo' : 'longitud correcta');
        c.classList.toggle('contador--ok', L >= min);
      }
      campo.addEventListener('input', act);
      act();
    });

    // Grupos de casillas con máximo (tipos: 3, temas: 2)
    $$('fieldset[data-max]', d).forEach(function (fs) {
      var max = +fs.dataset.max;
      var cajas = $$('input[type="checkbox"]', fs);
      var estado = $('[data-estado]', fs);
      var orden = cajas.filter(function (c) { return c.checked; }).map(function (c) { return c.value; });
      function act() {
        var n = orden.length;
        cajas.forEach(function (c) { c.disabled = !c.checked && n >= max; });
        estado.textContent = n + ' de ' + max + ' marcados' + (n >= max ? ' · máximo alcanzado' : n === 0 ? ' · marca al menos 1' : '');
        estado.classList.toggle('estado--ok', n > 0);
        if (fs.dataset.grupo === 'temas') {
          cajas.forEach(function (c) { $('.opcion__tag', c.parentNode).hidden = !(n > 1 && orden[0] === c.value); });
        }
        if (fs.dataset.grupo === 'tipos') actCausas();
      }
      cajas.forEach(function (c) {
        c.addEventListener('change', function () {
          if (c.checked) orden.push(c.value); else orden = orden.filter(function (v) { return v !== c.value; });
          act();
        });
      });
      fs._act = act;
      act();
    });

    // Causas: solo las de los tipos marcados
    function actCausas() {
      var f = $('#form-entidad');
      var marcados = $$('input[name="tipos"]:checked', f).map(function (c) { return c.value; });
      var algun = false;
      $$('[data-causas-de]', f).forEach(function (g) {
        var on = marcados.indexOf(g.dataset.causasDe) > -1;
        g.hidden = !on;
        if (!on) $$('input', g).forEach(function (c) { c.checked = false; });
        algun = algun || on;
      });
      $('[data-causas]', f).hidden = !algun;
      $('[data-sin-causas]', f).hidden = algun || marcados.length === 0;
    }

    // Dónde actúa: toda España, provincias (chips) y continentes con país
    var fe = $('#form-entidad');
    var provs = ['Madrid', 'Toledo'];
    var chips = $('[data-chips]', fe);
    var toda = $('[data-toda]', fe);
    var estadoDonde = $('[data-donde-estado]', fe);
    function pintarChips() {
      chips.innerHTML = provs.map(function (p) {
        return '<li><button type="button" class="chip-quitar" data-quitar="' + p + '">' + p + ' <span aria-hidden="true">×</span><span class="sr">, quitar</span></button></li>';
      }).join('');
    }
    function actDonde() {
      var conts = $$('[data-cont]:checked', fe).map(function (c) { return c.value; });
      $('[data-provincias]', fe).hidden = toda.checked;
      $('[data-toda-nota]', fe).hidden = !toda.checked;
      $$('[data-pais-de]', fe).forEach(function (p) { p.hidden = conts.indexOf(p.dataset.paisDe) === -1; });
      var partes = [];
      if (toda.checked) partes.push('Toda España');
      else if (provs.length) partes.push(plural(provs.length, 'provincia', 'provincias'));
      if (conts.length) partes.push(conts.length + ' fuera de España');
      estadoDonde.textContent = partes.length ? partes.join(' + ') : 'Falta indicar dónde';
      estadoDonde.classList.toggle('estado--ok', partes.length > 0);
    }
    $('[data-add-prov]', fe).addEventListener('change', function (e) {
      var v = e.target.value;
      if (v && provs.indexOf(v) === -1) { provs.push(v); pintarChips(); actDonde(); }
      e.target.value = '';
    });
    chips.addEventListener('click', function (e) {
      var b = e.target.closest('[data-quitar]');
      if (!b) return;
      var i = provs.indexOf(b.dataset.quitar);
      provs.splice(i, 1);
      pintarChips(); actDonde();
      var resto = $$('.chip-quitar', chips);
      (resto[i] || resto[i - 1] || $('[data-add-prov]', fe)).focus();
      aviso('Provincia quitada: ' + b.dataset.quitar + '.');
    });
    toda.addEventListener('change', actDonde);
    $$('[data-cont]', fe).forEach(function (c) { c.addEventListener('change', actDonde); });
    actDonde();

    // Oferta: modalidad → dónde / país
    var fo = $('#form-oferta');
    var lugar = $('#o-lugar', fo);
    function actLugar() {
      var m = $('input[name="modalidad"]:checked', fo).value;
      var zona = $('[data-donde-oferta]', fo);
      zona.hidden = m === 'Online';
      lugar.required = m !== 'Online';
      var fuera = m !== 'Online' && lugar.value === 'fuera';
      $('[data-pais-oferta]', fo).hidden = !fuera;
      $('#o-pais', fo).required = fuera;
    }
    $$('input[name="modalidad"]', fo).forEach(function (r) { r.addEventListener('change', actLugar); });
    lugar.addEventListener('change', actLugar);
    actLugar();

    // Validación en el navegador (no se envía nada)
    function etiqueta(campo) {
      var l = campo.id && $('label[for="' + campo.id + '"]');
      return (l ? l.textContent : campo.name).replace(/\s*\*.*$/, '').replace(/\s*\(.*$/, '').trim();
    }
    function marcarError(campo, msg, errores, ancla) {
      campo.setAttribute('aria-invalid', 'true');
      var id = (campo.id || campo.name) + '-error';
      var p = document.createElement('p');
      p.className = 'error-campo'; p.id = id; p.textContent = msg;
      var cont = campo.closest('.fl, fieldset, .consentimiento');
      cont.appendChild(p);
      var desc = campo.getAttribute('aria-describedby');
      campo.setAttribute('aria-describedby', (desc ? desc + ' ' : '') + id);
      errores.push({ id: ancla || campo.id, msg: msg });
    }
    function limpiar(f) {
      $$('.error-campo', f).forEach(function (e) {
        $$('[aria-describedby~="' + e.id + '"]', f).forEach(function (c) {
          c.setAttribute('aria-describedby', c.getAttribute('aria-describedby').replace(' ' + e.id, '').replace(e.id, '').trim());
        });
        e.remove();
      });
      $$('[aria-invalid]', f).forEach(function (c) { c.removeAttribute('aria-invalid'); });
    }
    $$('[data-form]', d).forEach(function (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        limpiar(f);
        var errores = [];
        $$('input, select, textarea', f).forEach(function (c) {
          if (c.closest('[hidden]') || c.type === 'checkbox' || c.type === 'radio' || c.type === 'file') return;
          var v = c.value.trim();
          if (c.required && !v) marcarError(c, 'Rellena «' + etiqueta(c) + '».', errores);
          else if (v && c.type === 'email' && !c.validity.valid) marcarError(c, 'Escribe un email válido, por ejemplo nombre@entidad.org.', errores);
          else if (v && c.type === 'url' && !/^https?:\/\/[^\s.]+\.[^\s]+$/.test(v)) marcarError(c, 'Escribe una dirección web completa, que empiece por https://', errores);
          else if (v && c.dataset.min && c.value.length < +c.dataset.min) marcarError(c, '«' + etiqueta(c) + '» necesita al menos ' + c.dataset.min + ' caracteres (ahora tiene ' + c.value.length + ').', errores);
        });
        $$('fieldset[data-max]', f).forEach(function (fs) {
          if (!$('input:checked', fs)) {
            var p = $('input', fs);
            marcarError(p, 'Marca al menos una opción en «' + $('legend', fs).textContent.replace(' *', '') + '».', errores);
          }
        });
        if (f.id === 'form-entidad' && !toda.checked && !provs.length && !$('[data-cont]:checked', f)) {
          marcarError($('#e-prov', f), 'Indica dónde actúa la entidad: provincias, toda España o fuera de España.', errores);
        }
        var cons = $('input[name="consent"]', f);
        if (!cons.checked) marcarError(cons, 'Tienes que aceptar el aviso legal y la política de privacidad.', errores);

        var caja = $('[data-errores]', f);
        var ok = $('[data-ok]', f);
        if (errores.length) {
          ok.hidden = true;
          caja.innerHTML = '<h3>' + (errores.length === 1 ? 'Hay 1 campo por revisar' : 'Hay ' + errores.length + ' campos por revisar') + '</h3><ul>' +
            errores.map(function (er) { return '<li><a href="#' + er.id + '">' + er.msg + '</a></li>'; }).join('') + '</ul>';
          caja.hidden = false;
          caja.focus();
        } else {
          caja.hidden = true;
          ok.innerHTML = '<strong>Todo correcto.</strong> Esto es un prototipo: el formulario se ha validado en tu navegador, pero no se ha enviado nada.';
          ok.hidden = false;
          ok.focus();
        }
      });
      // Enlaces del resumen de errores: llevan el foco al campo
      $('[data-errores]', f).addEventListener('click', function (e) {
        var a = e.target.closest('a');
        if (!a) return;
        e.preventDefault();
        var c = document.getElementById(a.getAttribute('href').slice(1));
        if (c) { c.focus(); c.scrollIntoView({ block: 'center' }); }
      });
    });
  }

  /* ---------- Contacta · formulario (solo validación en el navegador) ---------- */
  function initContacto() {
    var f = $('[data-form-contacto]');
    if (!f) return;
    var campoEnt = $('[data-campo-entidad]', f);
    var inEnt = $('#ct-entidad', f);
    $$('input[name="motivo"]', f).forEach(function (r) {
      r.addEventListener('change', function () {
        var esEnt = r.value === 'entidad' && r.checked;
        campoEnt.hidden = !esEnt;
        inEnt.required = esEnt;
      });
    });
    function error(campo, msg, lista) {
      campo.setAttribute('aria-invalid', 'true');
      var p = document.createElement('p');
      p.className = 'error-campo'; p.id = (campo.id || campo.name) + '-error'; p.textContent = msg;
      (campo.closest('.fl, fieldset, .consentimiento')).appendChild(p);
      campo.setAttribute('aria-describedby', p.id);
      lista.push({ id: campo.id, msg: msg });
    }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      $$('.error-campo', f).forEach(function (x) { x.remove(); });
      $$('[aria-invalid]', f).forEach(function (x) { x.removeAttribute('aria-invalid'); x.removeAttribute('aria-describedby'); });
      var errores = [];
      var motivo = $('input[name="motivo"]:checked', f);
      var primero = $('input[name="motivo"]', f);
      if (!primero.id) primero.id = 'ct-motivo';
      if (!motivo) error(primero, 'Elige para qué nos escribes.', errores);
      if (!inEnt.hidden && !inEnt.value.trim()) error(inEnt, 'Escribe el nombre de tu entidad.', errores);
      var nombre = $('#ct-nombre', f), correo = $('#ct-correo', f), msg = $('#ct-mensaje', f), cons = $('#ct-consent', f);
      if (!nombre.value.trim()) error(nombre, 'Escribe tu nombre.', errores);
      if (!correo.value.trim()) error(correo, 'Escribe tu correo.', errores);
      else if (!correo.validity.valid) error(correo, 'Revisa el correo: falta la @ o el dominio.', errores);
      if (!msg.value.trim()) error(msg, 'Escribe tu mensaje.', errores);
      if (!cons.checked) error(cons, 'Tienes que aceptar la política de privacidad.', errores);
      var caja = $('[data-errores]', f), ok = $('[data-ok]', f);
      if (errores.length) {
        ok.hidden = true;
        caja.innerHTML = '<h3>' + (errores.length === 1 ? 'Hay 1 campo por revisar' : 'Hay ' + errores.length + ' campos por revisar') + '</h3><ul>' +
          errores.map(function (er) { return '<li><a href="#' + er.id + '">' + er.msg + '</a></li>'; }).join('') + '</ul>';
        caja.hidden = false; caja.focus();
      } else {
        caja.hidden = true;
        ok.innerHTML = '<strong>Todo correcto.</strong> Esto es un prototipo: el mensaje se ha validado en tu navegador, pero no se ha enviado nada.';
        ok.hidden = false; ok.focus();
      }
    });
    $('[data-errores]', f).addEventListener('click', function (e) {
      var a = e.target.closest('a'); if (!a) return;
      e.preventDefault();
      var c = document.getElementById(a.getAttribute('href').slice(1));
      if (c) { c.focus(); c.scrollIntoView({ block: 'center' }); }
    });
  }

  /* ---------- Actualidad ---------- */
  function initActualidad() {
    var d = $('[data-actualidad]');
    if (!d) return;
    var f = $('[data-filtros]', d);
    var rejilla = $('[data-rejilla]', d);
    var noticias = $('[data-noticias]', d);
    var biblio = $('[data-biblioteca]', d);
    var filas = $$('[data-lista] > li', d);
    var libros = $$('[data-libros] > li', d);
    var selTema = $('[data-tema]', d);
    var recuento = $('[data-recuento]', d);
    var vistaBtns = $$('[data-vista]', d);
    var vista = 'Todo';
    function rellenarTemas() {
      var actual = selTema.value;
      var pool = (vista === 'Biblioteca' ? [] : filas).concat(vista === 'Noticias' ? [] : libros);
      selTema.innerHTML = '<option value="">Todos los temas</option>';
      TEMAS.forEach(function (t) {
        var n = pool.filter(function (x) { return x.dataset.tema === t; }).length;
        if (!n && t !== actual) return;
        var o = document.createElement('option');
        o.value = t; o.textContent = t + ' (' + n + ')';
        selTema.appendChild(o);
      });
      selTema.value = actual;
      if (selTema.value !== actual) selTema.value = '';
    }
    function filtrar() {
      var tema = selTema.value;
      var q = norm(f.elements.q.value.trim());
      var ok = function (x) { return (!tema || x.dataset.tema === tema) && (!q || norm(x.textContent).indexOf(q) > -1); };
      var n = 0, nl = 0;
      filas.forEach(function (x) { x.hidden = !ok(x); if (!x.hidden) n++; });
      libros.forEach(function (x) { x.hidden = !ok(x); if (!x.hidden) nl++; });
      recuento.textContent = plural(n, 'entrada', 'entradas') + ' · las más recientes primero';
      $('[data-vacio]', d).hidden = n > 0;
      $('[data-libros-vacio]', d).hidden = nl > 0;
    }
    function ponerVista(v) {
      vista = v;
      vistaBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.vista === v)); });
      noticias.hidden = v === 'Biblioteca';
      biblio.hidden = v === 'Noticias';
      rejilla.classList.toggle('act-rejilla--todo', v === 'Todo');
      rejilla.classList.toggle('act-rejilla--biblio', v === 'Biblioteca');
      $('[data-ver-biblio]', d).hidden = v === 'Biblioteca';
      rellenarTemas();
      filtrar();
    }
    function irBiblioteca() {
      ponerVista('Biblioteca');
      var h = $('#biblioteca');
      h.focus();
      h.scrollIntoView({ block: 'start', behavior: reducido.matches ? 'auto' : 'smooth' });
    }
    vistaBtns.forEach(function (b) { b.addEventListener('click', function () { ponerVista(b.dataset.vista); }); });
    // Franja «📚 Biblioteca · 33 recursos →» (móvil) y botón «Ver los 33 recursos»: hacen lo mismo que el chip Biblioteca
    $('[data-ir-biblio]', d).addEventListener('click', function (e) { e.preventDefault(); irBiblioteca(); });
    $('[data-ver-biblio]', d).addEventListener('click', irBiblioteca);
    selTema.addEventListener('change', filtrar);
    f.elements.q.addEventListener('input', filtrar);
    f.addEventListener('submit', function (e) { e.preventDefault(); });
    ponerVista('Todo');
  }

  /* ---------- Ficha · compartir ---------- */
  function initCompartir() {
    var b = $('[data-compartir]');
    if (!b) return;
    b.addEventListener('click', function () {
      var datos = { title: document.title, url: window.location.href };
      if (navigator.share) { navigator.share(datos).catch(function () {}); return; }
      if (navigator.clipboard) {
        navigator.clipboard.writeText(datos.url).then(function () { aviso('Enlace copiado al portapapeles.'); }, function () { aviso('No se ha podido copiar el enlace.'); });
      } else aviso('Copia la dirección de la barra del navegador para compartir.');
    });
  }

  /* ---------- Home · cinta de cifras (pausable) ---------- */
  function initCinta() {
    var c = $('[data-cinta]');
    if (!c) return;
    var b = $('[data-pausa]', c);
    var txt = $('.sr', b);
    b.addEventListener('click', function () {
      var pausada = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(pausada));
      c.classList.toggle('cifras--pausada', pausada);
      txt.textContent = pausada ? 'Reanudar el movimiento de las cifras' : 'Pausar el movimiento de las cifras';
    });
  }

  /* ---------- Home · carrusel de noticias (mismo funcionamiento que el HUB) ---------- */
  function initRail() {
    var r = $('[data-rail]');
    if (!r) return;
    var lista = $('.rail__lista', r);
    var barra = $('[data-rail-barra]', r);
    var ant = $('[data-rail-ant]');
    var sig = $('[data-rail-sig]');
    var lerp = function (a, b, t) { return a + (b - a) * t; };
    function suave() { return reducido.matches ? 'auto' : 'smooth'; }
    function paso() {
      var t = $('.rail__item', lista);
      return t ? t.getBoundingClientRect().width + 24 : 400; // mismo paso que el HUB: tarjeta + 24 px
    }
    function act() {
      var max = lista.scrollWidth - lista.clientWidth;
      var x = lista.scrollLeft;
      ant.disabled = x <= 2;
      sig.disabled = x >= max - 2;
      // la barra mide el 20 % de la línea y la recorre entera (0 % → 400 %)
      barra.style.transform = 'translateX(' + ((max > 0 ? x / max : 0) * 400) + '%)';
    }
    ant.addEventListener('click', function () { lista.scrollBy({ left: -paso(), behavior: suave() }); });
    sig.addEventListener('click', function () { lista.scrollBy({ left: paso(), behavior: suave() }); });
    lista.addEventListener('scroll', function () { window.requestAnimationFrame(act); }, { passive: true });
    window.addEventListener('resize', act);
    act();

    // Arrastre con ratón (en pantallas táctiles ya lo hace el desplazamiento nativo)
    if (!conRaton.matches) return;
    var abajo = false, movido = false, x0 = 0, scroll0 = 0, xPrev = 0, tPrev = 0, vel = 0, finT = null;
    $$('img', lista).forEach(function (im) { im.draggable = false; });
    lista.addEventListener('dragstart', function (e) { e.preventDefault(); });
    function encajes() {
      var primero = lista.firstElementChild.offsetLeft;
      var max = lista.scrollWidth - lista.clientWidth;
      return Array.prototype.map.call(lista.children, function (c) { return Math.min(c.offsetLeft - primero, max); });
    }
    lista.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      e.preventDefault();
      clearTimeout(finT);
      abajo = true; movido = false; x0 = xPrev = e.clientX; scroll0 = lista.scrollLeft; tPrev = performance.now(); vel = 0;
      r.classList.add('rail--pulsado');
    });
    window.addEventListener('pointermove', function (e) {
      if (!abajo) return;
      var dx = e.clientX - x0, ahora = performance.now();
      if (!movido && Math.abs(dx) > 4) { movido = true; lista.classList.add('arrastrando'); }
      lista.scrollLeft = scroll0 - dx;
      var dt = ahora - tPrev;
      if (dt > 0) vel = lerp(vel, (xPrev - e.clientX) / dt, 0.4); // px/ms en el sentido del desplazamiento
      xPrev = e.clientX; tPrev = ahora;
    });
    function soltar() {
      if (!abajo) return;
      abajo = false;
      r.classList.remove('rail--pulsado');
      if (performance.now() - tPrev > 80) vel = 0; // se paró antes de soltar
      // inercia: se proyecta el movimiento y se encaja en la tarjeta más cercana a esa proyección
      var actual = lista.scrollLeft, proy = actual + vel * 260;
      var pts = encajes(), destino = pts[0];
      pts.forEach(function (p) { if (Math.abs(p - proy) < Math.abs(destino - proy)) destino = p; });
      // un tirón claro siempre avanza al menos una tarjeta en esa dirección
      var recorrido = actual - scroll0;
      if (Math.abs(recorrido) > 40 && Math.abs(destino - scroll0) < 2) {
        var dir = recorrido > 0 ? 1 : -1;
        var sigs = pts.filter(function (p) { return dir > 0 ? p > scroll0 + 2 : p < scroll0 - 2; });
        if (sigs.length) destino = dir > 0 ? sigs[0] : sigs[sigs.length - 1];
      }
      lista.scrollTo({ left: destino, behavior: suave() });
      finT = setTimeout(function () { lista.classList.remove('arrastrando'); }, 650);
    }
    window.addEventListener('pointerup', soltar);
    window.addEventListener('pointercancel', soltar);
    window.addEventListener('blur', soltar);
    // tras arrastrar, el clic al soltar no abre la tarjeta
    lista.addEventListener('click', function (e) { if (movido) { e.preventDefault(); e.stopPropagation(); movido = false; } }, true);

    // Cursor «Arrastra» que sigue al ratón (no con movimiento reducido)
    if (reducido.matches) return;
    var cursor = $('.rail__cursor', r);
    var punto = $('.rail__punto', r);
    var mx = 0, my = 0, cx = 0, cy = 0, activo = false;
    r.classList.add('rail--cursor');
    function bucle() {
      cx = lerp(cx, mx, 0.16); cy = lerp(cy, my, 0.16);
      cursor.style.setProperty('--pos-cursor', 'translate3d(' + cx + 'px,' + cy + 'px,0)');
      if (activo || Math.abs(cx - mx) > 0.5) window.requestAnimationFrame(bucle);
    }
    lista.addEventListener('mouseenter', function (e) {
      mx = cx = e.clientX; my = cy = e.clientY; activo = true;
      punto.style.setProperty('--pos-punto', 'translate3d(' + mx + 'px,' + my + 'px,0)');
      r.classList.add('rail--sobre');
      window.requestAnimationFrame(bucle);
    });
    lista.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      punto.style.setProperty('--pos-punto', 'translate3d(' + mx + 'px,' + my + 'px,0)');
    });
    lista.addEventListener('mouseleave', function () { activo = false; r.classList.remove('rail--sobre'); });
  }

  /* ---------- Arranque ---------- */
  function init() {
    initCabecera();
    initBoletin();
    initCortinas();
    initSubnav();
    initCarrusel();
    initDerechos();
    initDerechosMovil();
    initHistoriasMovil();
    initMetro();
    initMetroVertical();
    initDirectorio();
    initOfertas();
    initFormate();
    initEntidades();
    initActualidad();
    initContacto();
    initCompartir();
    initCinta();
    initRail();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
