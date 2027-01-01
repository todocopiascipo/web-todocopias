/* TODOCOPIAS — Portal de Escuelas (para el local).
   Carga escuelas, ciclos por año y cuadernillos. Todo se guarda en el servidor (api.php)
   y la web pública lo lee al instante desde /datos-escuelas/escuelas.json. */
(function () {
  'use strict';

  var API = 'api.php';
  var NIVELES = ['Inicial', 'Primario', 'Secundario', 'Comunicaciones', 'Otros'];
  var GRADOS = {
    Inicial: ['Sala de 3', 'Sala de 4', 'Sala de 5'],
    Primario: ['1er grado', '2do grado', '3er grado', '4to grado', '5to grado', '6to grado', '7mo grado'],
    Secundario: ['1er año', '2do año', '3er año', '4to año', '5to año', '6to año'],
    Comunicaciones: ['Inicial', 'Primario', 'Secundario'],
    Otros: []
  };
  var ESTADOS = [
    { v: 'activo', t: 'Activo', d: 'Se ve en la web y toma pedidos.' },
    { v: 'ejemplo', t: 'Ejemplo', d: 'Se ve en la web con un cartel de ejemplo.' },
    { v: 'preparacion', t: 'En preparación', d: 'No se ve. Para ir cargando el año que viene.' },
    { v: 'archivado', t: 'Archivado', d: 'No se ve. Queda guardado para consultar.' }
  ];
  var PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';

  var D = null;          // datos
  var rev = 0;
  var token = null;
  var vista = { esc: null, ciclo: null };
  var guardando = false, pendiente = false;

  var $ = function (id) { return document.getElementById(id); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pesos(n) { return '$\u00a0' + Math.round(n || 0).toLocaleString('es-AR'); }
  function src(ruta) { return ruta ? '../' + ruta : ''; }
  function nuevoId(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function slug(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'escuela';
  }
  function iniciales(n) {
    return String(n).split(/\s+/).filter(function (p) { return p.length > 2; }).slice(-2)
      .map(function (p) { return p.charAt(0).toUpperCase(); }).join('') || '?';
  }
  function logoHtml(e, extra) {
    return e.logo
      ? '<span class="pt-logo ' + (extra || '') + '"><img src="' + esc(src(e.logo)) + '" alt=""></span>'
      : '<span class="pt-logo pt-logo--mono ' + (extra || '') + '" aria-hidden="true">' + esc(iniciales(e.nombre)) + '</span>';
  }
  function cicloVisible(e) {
    return e.ciclos.filter(function (c) { return c.estado === 'activo'; })[0] ||
      e.ciclos.filter(function (c) { return c.estado === 'ejemplo'; })[0] || null;
  }
  function estadoTxt(v) { return (ESTADOS.filter(function (x) { return x.v === v; })[0] || {}).t || v; }
  function tag(estado) {
    var cl = estado === 'activo' ? ' pt-tag--activo' : estado === 'ejemplo' ? ' pt-tag--ejemplo' : '';
    return '<span class="pt-tag' + cl + '">' + esc(estadoTxt(estado)) + '</span>';
  }
  function numGrado(g) { var m = String(g || '').match(/\d+/); return m ? +m[0] : 999; }
  function escuela(id) { return D.escuelas.filter(function (e) { return e.id === id; })[0]; }

  /* ---------- servidor ---------- */
  function api(accion, cuerpo) {
    var op = { method: cuerpo ? 'POST' : 'GET', credentials: 'same-origin', headers: {} };
    if (cuerpo) { op.headers['Content-Type'] = 'application/json'; op.headers['X-Token'] = token || ''; op.body = JSON.stringify(cuerpo); }
    return fetch(API + '?a=' + accion, op).then(function (r) {
      return r.json().catch(function () { return { ok: false, error: 'El servidor no respondió bien.' }; }).then(function (j) {
        if (r.status === 401 && accion !== 'entrar') { mostrarEntrar('Tu sesión terminó. Volvé a entrar.'); }
        if (!j.ok) { var err = new Error(j.error || 'Error'); err.codigo = r.status; throw err; }
        return j;
      });
    }, function () { throw new Error('No hay conexión con el servidor.'); });
  }

  function estado(txt, err) {
    var el = $('estado');
    el.textContent = txt;
    el.classList.toggle('is-err', !!err);
  }

  function guardar() {
    if (guardando) { pendiente = true; return; }
    guardando = true; pendiente = false;
    estado('Guardando…');
    api('guardar', { rev: rev, datos: D }).then(function (j) {
      rev = j.rev; guardando = false;
      if (pendiente) guardar(); else estado('Guardado ✓ ya se ve en la web');
    }, function (err) {
      guardando = false;
      estado(err.message, true);
      if (err.codigo === 409) alert(err.message);
    });
  }

  /* ---------- ingreso ---------- */
  function mostrarEntrar(msg) {
    $('v-app').hidden = true; $('v-entrar').hidden = false;
    $('e-entrar').textContent = msg || '';
    $('i-clave').value = ''; $('i-clave').focus();
  }
  $('f-entrar').addEventListener('submit', function (ev) {
    ev.preventDefault();
    $('e-entrar').textContent = '';
    var b = ev.target.querySelector('button'); b.disabled = true;
    api('entrar', { clave: $('i-clave').value }).then(function (j) { token = j.token; return cargar(); })
      .catch(function (err) { $('e-entrar').textContent = err.message; })
      .then(function () { b.disabled = false; });
  });
  $('b-salir').addEventListener('click', function () { api('salir', {}).catch(function () {}).then(function () { token = null; mostrarEntrar(); }); });

  function cargar() {
    return api('datos').then(function (j) {
      if (j.datos) { D = j.datos; rev = j.rev; arrancar(); return; }
      // Primera vez: se toman los datos de ejemplo que ya tenía la web.
      return cargarScript('../js/escuelas-datos.js?v=' + Date.now()).then(function () {
        D = { escuelas: desdeViejo(window.TC_ESCUELAS || []) }; rev = 0;
        arrancar(); guardar();
      });
    });
  }
  function arrancar() {
    $('v-entrar').hidden = true; $('v-app').hidden = false;
    D.escuelas = D.escuelas || [];
    estado('');
    pintar();
  }

  function cargarScript(url) {
    return new Promise(function (ok, mal) {
      var s = document.createElement('script'); s.src = url; s.onload = ok; s.onerror = function () { mal(new Error('No se pudo cargar ' + url)); };
      document.head.appendChild(s);
    });
  }
  // Convierte el formato anterior (niveles > grados > cuadernillos) al del portal (lista simple).
  function desdeViejo(lista) {
    return lista.map(function (e) {
      return {
        id: e.id, nombre: e.nombre, oculta: e.estado !== 'visible', logo: e.logo || '',
        ciclos: (e.ciclos || []).map(function (c) {
          var cus = [];
          (c.niveles || []).forEach(function (n) {
            (n.grados || []).forEach(function (g) {
              (g.cuadernillos || []).forEach(function (q) {
                cus.push({ id: q.id, nivel: n.nivel, grado: q.grado || g.grado || '', nombre: q.nombre, paginas: q.paginas || null, precio: q.precio || 0, portada: q.portada || '', oculto: false });
              });
            });
          });
          return { id: 'c' + slug(c.anio), anio: c.anio, estado: c.estado, cartel: c.cartel || '', cuadernillos: cus };
        })
      };
    });
  }

  /* ---------- pantallas ---------- */
  function pintar() {
    var e = vista.esc && escuela(vista.esc);
    if (e) pintarEscuela(e); else { vista.esc = null; pintarInicio(); }
  }
  $('a-inicio').addEventListener('click', function (ev) { ev.preventDefault(); vista.esc = null; pintar(); });

  function pintarInicio() {
    var main = $('main');
    main.innerHTML =
      '<div class="pt-head"><h1>Escuelas</h1><button type="button" class="pt-btn pt-btn--pri" id="b-nueva">+ Nueva escuela</button></div>' +
      (D.escuelas.length
        ? '<div class="pt-escuelas">' + D.escuelas.map(function (e) {
            var cv = cicloVisible(e);
            var t = e.oculta ? '<span class="pt-tag pt-tag--oculta">Oculta</span>'
              : cv ? tag(cv.estado).replace('</span>', ' · ' + esc(cv.anio) + '</span>') : '<span class="pt-tag">No se ve en la web</span>';
            return '<button type="button" class="pt-esc" data-esc="' + esc(e.id) + '">' + logoHtml(e) +
              '<span class="pt-esc__txt"><b>' + esc(e.nombre) + '</b>' + t + '</span></button>';
          }).join('') + '</div>'
        : '<p class="pt-vacio">Todavía no hay escuelas. Tocá "Nueva escuela" para empezar.</p>');
    $('b-nueva').addEventListener('click', function () { abrirEscuela(null); });
    main.querySelectorAll('[data-esc]').forEach(function (b) {
      b.addEventListener('click', function () { vista.esc = b.getAttribute('data-esc'); vista.ciclo = null; pintar(); window.scrollTo(0, 0); });
    });
  }

  function pintarEscuela(e) {
    var ci = e.ciclos.filter(function (c) { return c.id === vista.ciclo; })[0] || cicloVisible(e) || e.ciclos[e.ciclos.length - 1] || null;
    vista.ciclo = ci ? ci.id : null;
    var cv = cicloVisible(e);
    var main = $('main');
    var html =
      '<button type="button" class="pt-link pt-volver" id="b-volver">← Todas las escuelas</button>' +
      '<section class="pt-card pt-eschead">' + logoHtml(e, 'pt-logo--lg') +
        '<div class="pt-eschead__txt"><h1>' + esc(e.nombre) + '</h1>' +
          '<div class="pt-eschead__links">' +
            '<button type="button" class="pt-link" id="b-editar-esc">Cambiar nombre o logo</button>' +
            '<a class="pt-link" href="../escuela.html?e=' + encodeURIComponent(e.id) + '" target="_blank" rel="noopener">Ver la página ↗</a>' +
            '<a class="pt-link" href="../cartel-escuela.html?e=' + encodeURIComponent(e.id) + '" target="_blank" rel="noopener">Cartel con QR ↗</a>' +
          '</div></div>' +
        '<label class="pt-switch"><input type="checkbox" id="i-visible"' + (e.oculta ? '' : ' checked') + '> <span>' + (e.oculta ? 'Oculta en la web' : 'Se ve en la web') + '</span></label>' +
      '</section>' +
      (!e.oculta && !cv ? '<p class="pt-aviso">Esta escuela todavía no se ve en la web: poné un ciclo en "Activo" o "Ejemplo".</p>' : '') +
      '<section class="pt-card"><div class="pt-tabs" role="tablist">' +
        e.ciclos.map(function (c) {
          return '<button type="button" class="pt-tab" role="tab" data-ciclo="' + esc(c.id) + '" aria-selected="' + (ci && c.id === ci.id) + '">' +
            esc(c.anio) + ' ' + tag(c.estado) + '</button>';
        }).join('') +
        '<button type="button" class="pt-link" id="b-nuevo-ciclo">+ Nuevo ciclo</button>' +
      '</div>';
    if (ci) {
      html += '<div style="margin-top:18px"><p class="pt-field__lbl" style="margin:0 0 10px">Estado del ciclo ' + esc(ci.anio) + '</p>' +
        '<div class="pt-estados">' + ESTADOS.map(function (s) {
          return '<label class="pt-est"><input type="radio" name="estado" value="' + s.v + '"' + (ci.estado === s.v ? ' checked' : '') + '><b>' + s.t + '</b><span>' + s.d + '</span></label>';
        }).join('') + '</div>' +
        (ci.estado === 'ejemplo' ? '<div class="pt-cartel"><label class="pt-field"><span>Texto del cartel de ejemplo</span><input id="i-cartel" maxlength="60" value="' + esc(ci.cartel || '') + '" placeholder="Ejemplo: cuadernillos ' + esc(ci.anio) + '"></label></div>' : '') +
        '</div>';
    } else {
      html += '<p class="pt-muted" style="margin-top:16px">Creá el primer ciclo (por ejemplo, 2027) para cargar los cuadernillos.</p>';
    }
    html += '</section>';
    if (ci) {
      var vis = ci.cuadernillos.filter(function (q) { return !q.oculto; }).length;
      html += '<div class="pt-head"><h2 style="font-size:22px">Cuadernillos ' + esc(ci.anio) + ' <span class="pt-muted" style="font-size:15px;font-weight:600">(' + vis + ' a la venta' +
        (ci.cuadernillos.length > vis ? ', ' + (ci.cuadernillos.length - vis) + ' ocultos' : '') + ')</span></h2>' +
        '<button type="button" class="pt-btn pt-btn--pri" id="b-nuevo-cu">+ Agregar cuadernillo</button></div>' +
        listaCuadernillos(ci);
    }
    main.innerHTML = html;

    $('b-volver').addEventListener('click', function () { vista.esc = null; pintar(); });
    $('b-editar-esc').addEventListener('click', function () { abrirEscuela(e); });
    $('i-visible').addEventListener('change', function () { e.oculta = !this.checked; guardar(); pintar(); });
    $('b-nuevo-ciclo').addEventListener('click', function () { abrirCiclo(e, ci); });
    main.querySelectorAll('[data-ciclo]').forEach(function (b) {
      b.addEventListener('click', function () { vista.ciclo = b.getAttribute('data-ciclo'); pintar(); });
    });
    if (!ci) return;
    main.querySelectorAll('input[name="estado"]').forEach(function (r) {
      r.addEventListener('change', function () { cambiarEstado(e, ci, r.value); });
    });
    if ($('i-cartel')) $('i-cartel').addEventListener('change', function () { ci.cartel = this.value.trim(); guardar(); });
    $('b-nuevo-cu').addEventListener('click', function () { abrirCu(e, ci, null); });
    main.querySelectorAll('[data-editar]').forEach(function (b) {
      b.addEventListener('click', function () { abrirCu(e, ci, cuDe(ci, b.getAttribute('data-editar'))); });
    });
    main.querySelectorAll('[data-ocultar]').forEach(function (b) {
      b.addEventListener('click', function () { var q = cuDe(ci, b.getAttribute('data-ocultar')); q.oculto = !q.oculto; guardar(); pintar(); });
    });
  }
  function cuDe(ci, id) { return ci.cuadernillos.filter(function (q) { return q.id === id; })[0]; }

  function cambiarEstado(e, ci, nuevo) {
    var publicos = ['activo', 'ejemplo'];
    if (publicos.indexOf(nuevo) >= 0) {
      var otros = e.ciclos.filter(function (c) { return c !== ci && publicos.indexOf(c.estado) >= 0; });
      if (otros.length) {
        var txt = otros.map(function (c) { return c.anio; }).join(' y ');
        if (!confirm('El ciclo ' + txt + ' está a la vista en la web. Para mostrar ' + ci.anio + ', el ' + txt + ' pasa a "Archivado" (queda guardado). ¿Seguimos?')) { pintar(); return; }
        otros.forEach(function (c) { c.estado = 'archivado'; });
      }
    }
    ci.estado = nuevo;
    if (nuevo === 'ejemplo' && !ci.cartel) ci.cartel = 'Ejemplo: cuadernillos ' + ci.anio;
    guardar(); pintar();
  }

  // Agrupa por nivel y grado, igual que la web pública.
  function agrupar(cus) {
    var niveles = {};
    cus.forEach(function (q) {
      var n = q.nivel || 'Otros';
      (niveles[n] = niveles[n] || {});
      var g = q.grado || '';
      (niveles[n][g] = niveles[n][g] || []).push(q);
    });
    var orden = Object.keys(niveles).sort(function (a, b) {
      var ia = NIVELES.indexOf(a), ib = NIVELES.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    return orden.map(function (n) {
      var gs = Object.keys(niveles[n]).sort(function (a, b) { return numGrado(a) - numGrado(b) || a.localeCompare(b); });
      return { nivel: n, grados: gs.map(function (g) { return { grado: g, cus: niveles[n][g] }; }) };
    });
  }
  function listaCuadernillos(ci) {
    if (!ci.cuadernillos.length) return '<p class="pt-vacio">Este ciclo no tiene cuadernillos todavía. Tocá "Agregar cuadernillo".</p>';
    return agrupar(ci.cuadernillos).map(function (n) {
      return '<section class="pt-nivel"><h3>' + esc(n.nivel) + '</h3>' + n.grados.map(function (g) {
        return (g.grado ? '<p class="pt-grado">' + esc(g.grado) + '</p>' : '') + g.cus.map(function (q) {
          return '<article class="pt-cu' + (q.oculto ? ' is-oculto' : '') + '">' +
            '<span class="pt-cu__tapa">' + (q.portada ? '<img src="' + esc(src(q.portada)) + '" alt="" loading="lazy">' : '<em>Sin portada</em>') + '</span>' +
            '<span class="pt-cu__txt"><b>' + esc(q.nombre) + '</b><span>' + esc([q.grado, q.paginas ? q.paginas + ' páginas' : '', q.oculto ? 'Oculto: no se ve en la web' : ''].filter(Boolean).join(' · ')) + '</span></span>' +
            '<span class="pt-cu__precio">' + pesos(q.precio) + '</span>' +
            '<span class="pt-cu__btns"><button type="button" class="pt-btn pt-btn--sm" data-editar="' + esc(q.id) + '">Editar</button>' +
            '<button type="button" class="pt-btn pt-btn--sm" data-ocultar="' + esc(q.id) + '">' + (q.oculto ? 'Mostrar' : 'Ocultar') + '</button></span>' +
          '</article>';
        }).join('');
      }).join('') + '</section>';
    }).join('');
  }

  /* ---------- diálogos ---------- */
  document.querySelectorAll('[data-cerrar]').forEach(function (b) {
    b.addEventListener('click', function () { b.closest('dialog').close(); });
  });

  // Escuela
  var escEdit = null, escLogo = '', escLogoNuevo = null;
  function abrirEscuela(e) {
    escEdit = e; escLogoNuevo = null; escLogo = e ? e.logo : '';
    $('t-escuela').textContent = e ? 'Cambiar nombre o logo' : 'Nueva escuela';
    $('i-esc-nombre').value = e ? e.nombre : '';
    $('n-esc-id').textContent = e ? 'Dirección de su página: todocopias.com/escuela.html?e=' + e.id + ' (no cambia, así el QR sigue andando).' : '';
    $('e-escuela').textContent = '';
    $('i-esc-logo').value = '';
    pintarLogoPrev();
    $('d-escuela').showModal();
  }
  function pintarLogoPrev() {
    var s = escLogoNuevo || (escLogo ? src(escLogo) : '');
    $('p-esc-logo').innerHTML = s ? '<img src="' + esc(s) + '" alt="">' : '<em class="pt-muted pt-small">Sin logo</em>';
    $('b-esc-sinlogo').hidden = !s;
  }
  $('i-esc-logo').addEventListener('change', function () {
    var f = this.files[0]; if (!f) return;
    $('e-escuela').textContent = '';
    imagenDeArchivo(f).then(function (img) { escLogoNuevo = reducir(img, 500, 500, true); pintarLogoPrev(); })
      .catch(function () { $('e-escuela').textContent = 'No se pudo leer esa imagen.'; });
  });
  $('b-esc-sinlogo').addEventListener('click', function () { escLogo = ''; escLogoNuevo = null; pintarLogoPrev(); });
  $('f-escuela').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var nombre = $('i-esc-nombre').value.trim().replace(/\s+/g, ' ');
    if (!nombre) { $('e-escuela').textContent = 'Escribí el nombre.'; return; }
    var e = escEdit;
    if (!e) {
      var base = slug(nombre), id = base, i = 2;
      while (escuela(id)) id = base + '-' + i++;
      e = { id: id, nombre: nombre, oculta: false, logo: '', ciclos: [] };
    }
    var boton = ev.target.querySelector('[type=submit]'); boton.disabled = true;
    var subida = escLogoNuevo ? subir(e.id, escLogoNuevo) : Promise.resolve(escLogo);
    subida.then(function (ruta) {
      e.nombre = nombre; e.logo = ruta || '';
      if (!escEdit) { D.escuelas.push(e); vista.esc = e.id; vista.ciclo = null; }
      $('d-escuela').close(); guardar(); pintar();
    }, function (err) { $('e-escuela').textContent = err.message; }).then(function () { boton.disabled = false; });
  });

  // Ciclo
  var cicloEsc = null, cicloBase = null;
  function abrirCiclo(e, ci) {
    cicloEsc = e; cicloBase = ci;
    var anios = e.ciclos.map(function (c) { return parseInt(c.anio, 10) || 0; });
    $('i-ciclo-anio').value = anios.length ? Math.max.apply(null, anios) + 1 : new Date().getFullYear() + 1;
    $('w-ciclo-copiar').hidden = !ci || !ci.cuadernillos.length;
    $('i-ciclo-copiar').checked = false;
    if (ci) $('n-ciclo-copiar').textContent = ci.anio;
    $('e-ciclo').textContent = '';
    $('d-ciclo').showModal();
  }
  $('f-ciclo').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var anio = $('i-ciclo-anio').value.trim();
    if (!anio) { $('e-ciclo').textContent = 'Escribí el año.'; return; }
    if (cicloEsc.ciclos.some(function (c) { return c.anio === anio; })) { $('e-ciclo').textContent = 'Ya hay un ciclo ' + anio + '.'; return; }
    var c = { id: nuevoId('c'), anio: anio, estado: 'preparacion', cartel: '', cuadernillos: [] };
    if (cicloBase && $('i-ciclo-copiar').checked) {
      c.cuadernillos = cicloBase.cuadernillos.map(function (q) {
        return { id: nuevoId('q'), nivel: q.nivel, grado: q.grado, nombre: q.nombre, paginas: q.paginas, precio: q.precio, portada: '', oculto: q.oculto };
      });
    }
    cicloEsc.ciclos.push(c); vista.ciclo = c.id;
    $('d-ciclo').close(); guardar(); pintar();
  });

  // Cuadernillo
  var cuCtx = null, cuTapa = '', cuTapaNueva = null, pdf = null, pdfPag = 1;
  function abrirCu(e, ci, q) {
    cuCtx = { e: e, ci: ci, q: q };
    cuTapa = q ? q.portada : ''; cuTapaNueva = null; pdf = null;
    $('t-cu').textContent = q ? 'Editar cuadernillo' : 'Agregar cuadernillo (' + ci.anio + ')';
    var ultimo = !q && ci.cuadernillos[ci.cuadernillos.length - 1];
    $('i-cu-nivel').value = q ? (NIVELES.indexOf(q.nivel) >= 0 ? q.nivel : 'Otros') : (ultimo ? ultimo.nivel : 'Primario');
    $('i-cu-grado').value = q ? q.grado : (ultimo ? ultimo.grado : '');
    $('i-cu-nombre').value = q ? q.nombre : '';
    $('i-cu-precio').value = q ? q.precio : '';
    $('i-cu-paginas').value = q && q.paginas ? q.paginas : '';
    $('i-cu-archivo').value = '';
    $('e-cu').textContent = '';
    llenarGrados();
    pintarTapa();
    $('d-cu').showModal();
  }
  function llenarGrados() {
    $('l-grados').innerHTML = (GRADOS[$('i-cu-nivel').value] || []).map(function (g) { return '<option value="' + esc(g) + '">'; }).join('');
  }
  $('i-cu-nivel').addEventListener('change', llenarGrados);
  function pintarTapa() {
    var caja = $('p-cu-tapa');
    $('w-pdf').hidden = !pdf; $('n-pdf-ayuda').hidden = !pdf;
    if (pdf) return; // el PDF se dibuja en su canvas
    var s = cuTapaNueva || (cuTapa ? src(cuTapa) : '');
    caja.innerHTML = s ? '<img src="' + esc(s) + '" alt="Portada">' : '<em>Sin portada.<br>Subí una foto o el PDF del cuadernillo.</em>';
    $('b-cu-sintapa').hidden = !s;
  }
  $('b-cu-sintapa').addEventListener('click', function () { cuTapa = ''; cuTapaNueva = null; pdf = null; pintarTapa(); });
  $('i-cu-archivo').addEventListener('change', function () {
    var f = this.files[0]; if (!f) return;
    $('e-cu').textContent = '';
    if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) { abrirPdf(f); return; }
    pdf = null;
    imagenDeArchivo(f).then(function (img) { cuTapaNueva = reducir(img, 720, 1020, false); pintarTapa(); })
      .catch(function () { $('e-cu').textContent = 'No se pudo leer esa imagen.'; });
  });

  function abrirPdf(f) {
    $('p-cu-tapa').innerHTML = '<em>Abriendo el PDF…</em>';
    var lib = window.pdfjsLib ? Promise.resolve() : cargarScript(PDFJS + 'pdf.min.js');
    lib.then(function () {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js';
      return f.arrayBuffer();
    }).then(function (buf) {
      return window.pdfjsLib.getDocument({ data: buf }).promise;
    }).then(function (doc) {
      pdf = doc; pdfPag = 1; $('b-cu-sintapa').hidden = false;
      if (!$('i-cu-paginas').value) $('i-cu-paginas').value = doc.numPages;
      pintarTapa(); dibujarPagina();
    }).catch(function () {
      pdf = null; pintarTapa();
      $('e-cu').textContent = 'No se pudo abrir ese PDF. Probá con una foto de la portada.';
    });
  }
  function dibujarPagina() {
    if (!pdf) return;
    var n = pdfPag;
    $('n-pdf').textContent = 'Página ' + n + ' de ' + pdf.numPages;
    $('b-pdf-ant').disabled = n <= 1; $('b-pdf-sig').disabled = n >= pdf.numPages;
    pdf.getPage(n).then(function (p) {
      var v1 = p.getViewport({ scale: 1 });
      var esc_ = Math.min(720 / v1.width, 1020 / v1.height);
      var v = p.getViewport({ scale: esc_ });
      var c = document.createElement('canvas');
      c.width = Math.round(v.width); c.height = Math.round(v.height);
      var ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
      return p.render({ canvasContext: ctx, viewport: v }).promise.then(function () {
        if (n !== pdfPag || !pdf) return;
        cuTapaNueva = c.toDataURL('image/jpeg', 0.85);
        $('p-cu-tapa').innerHTML = ''; $('p-cu-tapa').appendChild(c);
      });
    });
  }
  $('b-pdf-ant').addEventListener('click', function () { if (pdfPag > 1) { pdfPag--; dibujarPagina(); } });
  $('b-pdf-sig').addEventListener('click', function () { if (pdf && pdfPag < pdf.numPages) { pdfPag++; dibujarPagina(); } });

  $('f-cu').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var nombre = $('i-cu-nombre').value.trim().replace(/\s+/g, ' ');
    var precio = parseInt(String($('i-cu-precio').value).replace(/[^\d]/g, ''), 10);
    var pags = parseInt(String($('i-cu-paginas').value).replace(/[^\d]/g, ''), 10);
    if (!nombre) { $('e-cu').textContent = 'Escribí el título.'; return; }
    if (!(precio > 0)) { $('e-cu').textContent = 'Escribí el precio final, solo números (ej.: 12600).'; return; }
    var c = cuCtx, boton = $('b-cu-ok'); boton.disabled = true;
    var subida = cuTapaNueva ? subir(c.e.id, cuTapaNueva) : Promise.resolve(cuTapa);
    subida.then(function (ruta) {
      var q = c.q || { id: nuevoId('q'), oculto: false };
      q.nivel = $('i-cu-nivel').value; q.grado = $('i-cu-grado').value.trim().replace(/\s+/g, ' ');
      q.nombre = nombre; q.precio = precio; q.paginas = pags > 0 ? pags : null; q.portada = ruta || '';
      if (!c.q) c.ci.cuadernillos.push(q);
      pdf = null;
      $('d-cu').close(); guardar(); pintar();
    }, function (err) { $('e-cu').textContent = err.message; }).then(function () { boton.disabled = false; });
  });
  $('d-cu').addEventListener('close', function () { pdf = null; });

  // Contraseña
  $('b-clave').addEventListener('click', function () {
    $('i-clave-act').value = ''; $('i-clave-nue').value = ''; $('e-clave').textContent = '';
    $('d-clave').showModal();
  });
  $('f-clave').addEventListener('submit', function (ev) {
    ev.preventDefault();
    api('clave', { actual: $('i-clave-act').value, nueva: $('i-clave-nue').value }).then(function () {
      $('d-clave').close(); estado('Contraseña cambiada ✓');
    }, function (err) { $('e-clave').textContent = err.message; });
  });

  /* ---------- imágenes ---------- */
  function imagenDeArchivo(f) {
    return new Promise(function (ok, mal) {
      var url = URL.createObjectURL(f), img = new Image();
      img.onload = function () { ok(img); setTimeout(function () { URL.revokeObjectURL(url); }, 1000); };
      img.onerror = function () { URL.revokeObjectURL(url); mal(new Error('imagen')); };
      img.src = url;
    });
  }
  // Achica la imagen en el navegador antes de subirla (las portadas quedan livianas).
  function reducir(img, maxW, maxH, png) {
    var k = Math.min(1, maxW / img.naturalWidth, maxH / img.naturalHeight);
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
    var ctx = c.getContext('2d');
    if (!png) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); }
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return png ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.85);
  }
  function subir(escId, dataUrl) {
    estado('Subiendo imagen…');
    return api('subir', { escuela: escId, imagen: dataUrl }).then(function (j) { return j.ruta; });
  }

  /* ---------- inicio ---------- */
  api('sesion').then(function (j) {
    if (j.dentro) { token = j.token; return cargar(); }
    mostrarEntrar();
  }).catch(function (err) { mostrarEntrar(err.message); });
})();
