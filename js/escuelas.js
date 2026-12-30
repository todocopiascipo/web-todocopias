/* TODOCOPIAS — sección Escuelas: lista de escuelas, cuadernillos y pedido por WhatsApp.
   Los datos se cargan desde el Portal de Escuelas (/portal/) y quedan en datos-escuelas/escuelas.json.
   Si ese archivo todavía no existe, se usan los de js/escuelas-datos.js. */
(function () {
  'use strict';

  var WHATSAPP = '5492995973790';
  var NIVELES = ['Inicial', 'Primario', 'Secundario', 'Comunicaciones', 'Otros'];
  var SIN_GRADOS = ['Comunicaciones', 'Otros'];   // niveles que se muestran sin subtítulo por grado
  var ESCUELAS = [];
  var listos = [];
  // Para otras páginas (cartel con QR): TC_ESC_LISTO(function (esc) { ... })
  window.TC_ESC_LISTO = function (fn) { if (listos) listos.push(fn); else fn(window.TC_ESC); };

  // Ciclo que se muestra: el activo; si no hay, el de ejemplo.
  function cicloDe(e) {
    var cs = e.ciclos || [];
    return cs.filter(function (c) { return c.estado === 'activo'; })[0] || cs.filter(function (c) { return c.estado === 'ejemplo'; })[0] || null;
  }
  function numGrado(g) { var m = String(g || '').match(/\d+/); return m ? +m[0] : 999; }

  // Formato del portal (lista simple de cuadernillos) → niveles > grados > cuadernillos
  function desdePortal(d) {
    return (d.escuelas || []).map(function (e) {
      return {
        id: e.id, nombre: e.nombre, estado: e.oculta ? 'oculta' : 'visible', logo: e.logo,
        ciclos: (e.ciclos || []).map(function (c) {
          var niv = {};
          (c.cuadernillos || []).forEach(function (q) {
            if (q.oculto) return;
            var n = q.nivel || 'Otros', g = SIN_GRADOS.indexOf(n) >= 0 ? '' : (q.grado || '');
            niv[n] = niv[n] || {};
            (niv[n][g] = niv[n][g] || []).push({ id: q.id, nombre: q.nombre, grado: q.grado, paginas: q.paginas, precio: q.precio, portada: q.portada });
          });
          var niveles = Object.keys(niv).sort(function (a, b) {
            var ia = NIVELES.indexOf(a), ib = NIVELES.indexOf(b);
            return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
          }).map(function (n) {
            return { nivel: n, grados: Object.keys(niv[n]).sort(function (a, b) { return numGrado(a) - numGrado(b) || a.localeCompare(b); })
              .map(function (g) { return { grado: g, cuadernillos: niv[n][g] }; }) };
          });
          return { anio: c.anio, estado: c.estado, cartel: c.cartel, niveles: niveles };
        })
      };
    });
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pesos(n) { return '$\u00a0' + Math.round(n).toLocaleString('es-AR'); }
  function iniciales(nombre) {
    return nombre.split(/\s+/).filter(function (p) { return p.length > 2 || /^[A-ZÁÉÍÓÚÑ]/.test(p); })
      .slice(-2).map(function (p) { return p.charAt(0).toUpperCase(); }).join('');
  }
  function logoHtml(e, clase) {
    return e.logo
      ? '<img class="' + clase + '" src="' + esc(e.logo) + '" alt="Logo de ' + esc(e.nombre) + '">'
      : '<span class="' + clase + ' es-mono" aria-hidden="true">' + esc(iniciales(e.nombre)) + '</span>';
  }

  /* ---------- escuelas.html: tarjetas de escuelas ---------- */
  function pintarLista(caja) {
    if (!ESCUELAS.length) { caja.innerHTML = '<p class="sub">Muy pronto vas a encontrar acá a las escuelas.</p>'; return; }
    caja.innerHTML = ESCUELAS.map(function (e) {
      var ci = cicloDe(e);
      return '<article class="card card--border card--link es-school">' +
        '<div class="es-school__logo">' + logoHtml(e, 'es-school__img') + '</div>' +
        '<div class="es-school__txt">' +
          (ci.estado === 'ejemplo' ? '<span class="es-badge">' + esc(ci.cartel || 'Ejemplo') + '</span>' : '') +
          '<h3 class="h3">' + esc(e.nombre) + '</h3>' +
          '<a class="link-cta" href="escuela.html?e=' + encodeURIComponent(e.id) + '">Ver cuadernillos →</a>' +
        '</div></article>';
    }).join('');
  }

  /* ---------- escuela.html: cuadernillos y pedido ---------- */
  function pintarEscuela(raiz) {
    var id = new URLSearchParams(location.search).get('e');
    var e = ESCUELAS.filter(function (x) { return x.id === id; })[0];
    if (!e) {
      document.title = 'Escuela no encontrada | TODOCOPIAS';
      raiz.innerHTML = '<div class="wrap section stack"><h1 class="h2">No encontramos esa escuela</h1>' +
        '<p class="sub">Puede que todavía no esté cargada. Mirá la lista o escribinos por WhatsApp.</p>' +
        '<div class="btns"><a class="btn btn--primary" href="escuelas.html">Ver escuelas</a></div></div>';
      return;
    }
    document.title = 'Cuadernillos de ' + e.nombre + ' | TODOCOPIAS';
    var ci = cicloDe(e);

    // Lista plana de cuadernillos para el pedido
    var items = {};
    var niveles = (ci.niveles || []).filter(function (n) {
      return (n.grados || []).some(function (g) { return (g.cuadernillos || []).length; });
    });
    niveles.forEach(function (n) {
      n.grados.forEach(function (g) {
        (g.cuadernillos || []).forEach(function (c) {
          items[c.id] = { id: c.id, nombre: c.nombre, grado: c.grado || g.grado, nivel: n.nivel, paginas: c.paginas, portada: c.portada, precio: c.precio || 0 };
        });
      });
    });

    var clave = 'tc-pedido-' + e.id + '-' + ci.anio;
    var pedido = {};
    try { pedido = JSON.parse(localStorage.getItem(clave)) || {}; } catch (err) { pedido = {}; }
    Object.keys(pedido).forEach(function (k) { if (!items[k] || !(pedido[k] > 0)) delete pedido[k]; });
    function guardar() { try { localStorage.setItem(clave, JSON.stringify(pedido)); } catch (err) { /* sin almacenamiento: sigue andando igual */ } }

    // Encabezado
    var hero = document.getElementById('es-hero');
    hero.innerHTML =
      '<div class="es-hero__logo">' + logoHtml(e, 'es-hero__img') + '</div>' +
      '<div class="es-hero__txt">' +
        (ci.estado === 'ejemplo' ? '<span class="es-badge es-badge--white">' + esc(ci.cartel || 'Ejemplo') + '</span>' : '') +
        '<h1 class="h1">' + esc(e.nombre) + '</h1>' +
        '<p class="lead">Elegí los cuadernillos, mandanos el pedido por WhatsApp y retiralo en el local.</p>' +
      '</div>';

    // Índice por grado y año (un botón por grado; si el nivel no tiene grados, va el nombre del nivel)
    var idx = document.getElementById('es-idx');
    var saltos = [];
    niveles.forEach(function (n, i) {
      var gs = n.grados.filter(function (g) { return (g.cuadernillos || []).length; });
      if (gs.some(function (g) { return g.grado; })) {
        gs.forEach(function (g, j) { saltos.push({ id: 'grado-' + i + '-' + j, txt: g.grado || n.nivel }); });
      } else { saltos.push({ id: 'nivel-' + i, txt: n.nivel }); }
    });
    if (saltos.length > 1) {
      idx.innerHTML = '<p class="es-idx__t">Ir a:</p><div class="es-idx__chips">' +
        saltos.map(function (x) { return '<a class="es-chip" href="#' + x.id + '">' + esc(x.txt) + '</a>'; }).join('') + '</div>';
    } else { idx.hidden = true; }

    // Cuadernillos
    var lista = document.getElementById('es-lista');
    lista.innerHTML = niveles.map(function (n, i) {
      return '<section class="es-nivel" id="nivel-' + i + '" aria-labelledby="t-nivel-' + i + '">' +
        '<h2 class="h2" id="t-nivel-' + i + '">' + esc(n.nivel) + '</h2>' +
        n.grados.filter(function (g) { return (g.cuadernillos || []).length; }).map(function (g, j) {
          return (g.grado ? '<h3 class="es-grado" id="grado-' + i + '-' + j + '">' + esc(g.grado) + '</h3>' : '') +
            '<div class="es-grid">' + g.cuadernillos.map(function (c) { return tarjeta(items[c.id]); }).join('') + '</div>';
        }).join('') +
      '</section>';
    }).join('');

    function tarjeta(it) {
      var tapa = it.portada
        ? '<img src="' + esc(it.portada) + '" alt="" loading="lazy">'
        : '<span class="es-tapa"><b>' + esc(it.nombre) + '</b><span>' + esc(it.grado) + '</span></span>';
      var meta = [it.grado, it.paginas ? it.paginas + ' páginas' : ''].filter(Boolean).join(' · ');
      return '<article class="es-cu" data-id="' + esc(it.id) + '">' +
        '<div class="es-cu__cover">' + tapa + '</div>' +
        '<div class="es-cu__body">' +
          '<h4 class="es-cu__name">' + esc(it.nombre) + '</h4>' +
          '<p class="es-cu__meta">' + esc(meta) + '</p>' +
          '<p class="es-cu__price">' + pesos(it.precio) + '</p>' +
          '<div class="es-qty" role="group" aria-label="Cantidad de ' + esc(it.nombre + ' ' + it.grado) + '">' +
            '<button type="button" class="es-qty__btn" data-menos aria-label="Uno menos">−</button>' +
            '<output class="es-qty__n" aria-live="polite">0</output>' +
            '<button type="button" class="es-qty__btn" data-mas aria-label="Uno más">+</button>' +
          '</div>' +
        '</div></article>';
    }

    // Pedido
    var resumen = document.getElementById('es-resumen');
    var total = document.getElementById('es-total');
    var barra = document.getElementById('es-barra');
    var barraTxt = document.getElementById('es-barra-txt');
    var form = document.getElementById('es-form');
    var nombre = document.getElementById('es-nombre');
    var aviso = document.getElementById('es-aviso');
    var vaciar = document.getElementById('es-vaciar');

    function cambiar(id, d) {
      var n = Math.max(0, Math.min(99, (pedido[id] || 0) + d));
      if (n) pedido[id] = n; else delete pedido[id];
      guardar(); pintar();
    }

    function pintar() {
      var ids = Object.keys(items).filter(function (k) { return pedido[k]; });
      var cant = 0, suma = 0;
      ids.forEach(function (k) { cant += pedido[k]; suma += pedido[k] * items[k].precio; });

      var cards = lista.querySelectorAll('.es-cu');
      for (var i = 0; i < cards.length; i++) {
        var q = pedido[cards[i].getAttribute('data-id')] || 0;
        cards[i].querySelector('.es-qty__n').textContent = q;
        cards[i].classList.toggle('is-on', q > 0);
        cards[i].querySelector('[data-menos]').disabled = !q;
      }

      resumen.innerHTML = ids.length
        ? ids.map(function (k) {
            var it = items[k];
            return '<li class="es-linea" data-id="' + esc(k) + '">' +
              '<span class="es-linea__txt"><b>' + esc(it.nombre) + '</b><span>' + esc(it.grado) + ' · ' + pesos(it.precio) + ' c/u</span></span>' +
              '<span class="es-qty es-qty--sm">' +
                '<button type="button" class="es-qty__btn" data-menos aria-label="Uno menos de ' + esc(it.nombre) + '">−</button>' +
                '<output class="es-qty__n">' + pedido[k] + '</output>' +
                '<button type="button" class="es-qty__btn" data-mas aria-label="Uno más de ' + esc(it.nombre) + '">+</button>' +
              '</span>' +
              '<span class="es-linea__sub">' + pesos(pedido[k] * it.precio) + '</span></li>';
          }).join('')
        : '<li class="es-vacio">Todavía no elegiste ningún cuadernillo.</li>';
      total.textContent = pesos(suma);
      vaciar.hidden = !ids.length;

      barra.hidden = !cant;
      document.body.classList.toggle('es-con-barra', cant > 0);
      barraTxt.innerHTML = '<b>' + cant + (cant === 1 ? ' cuadernillo' : ' cuadernillos') + '</b> · ' + pesos(suma);
    }

    function click(ev) {
      var b = ev.target.closest('[data-mas],[data-menos]');
      if (!b) return;
      var cont = b.closest('[data-id]');
      cambiar(cont.getAttribute('data-id'), b.hasAttribute('data-mas') ? 1 : -1);
    }
    lista.addEventListener('click', click);
    resumen.addEventListener('click', click);
    vaciar.addEventListener('click', function () { pedido = {}; guardar(); pintar(); });

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var ids = Object.keys(items).filter(function (k) { return pedido[k]; });
      var quien = nombre.value.trim().replace(/\s+/g, ' ');
      aviso.textContent = '';
      if (!ids.length) { aviso.textContent = 'Elegí al menos un cuadernillo.'; return; }
      if (!quien) { aviso.textContent = 'Escribí el nombre y apellido de quien lo retira.'; nombre.focus(); return; }
      var suma = 0;
      var lineas = ids.map(function (k) {
        var it = items[k], sub = pedido[k] * it.precio; suma += sub;
        return '• ' + pedido[k] + ' × ' + it.nombre + ' (' + it.grado + ') = ' + pesos(sub).replace('\u00a0', ' ');
      });
      var texto = 'Hola, quiero encargar cuadernillos de ' + e.nombre +
        (ci.estado === 'ejemplo' ? ' (' + (ci.cartel || 'Ejemplo') + ')' : ' (ciclo ' + ci.anio + ')') + ':\n\n' +
        lineas.join('\n') + '\n\nTotal: ' + pesos(suma).replace('\u00a0', ' ') +
        '\nRetira: ' + quien;
      location.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(texto);
    });

    pintar();
  }

  function iniciar(lista) {
    ESCUELAS = lista.filter(function (e) { return e.estado === 'visible' && cicloDe(e); });
    window.TC_ESC = { escuelas: ESCUELAS, cicloDe: cicloDe };
    var caja = document.getElementById('es-escuelas');
    if (caja) pintarLista(caja);
    var raiz = document.getElementById('es-raiz');
    if (raiz) pintarEscuela(raiz);
    var cola = listos; listos = null;
    cola.forEach(function (fn) { fn(window.TC_ESC); });
  }

  fetch('datos-escuelas/escuelas.json?t=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) { return desdePortal(d); }, function () { return window.TC_ESCUELAS || []; })
    .then(iniciar);
})();
