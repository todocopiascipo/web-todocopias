/* TODOCOPIAS — Armá tu agenda o libreta.
   Para cambiar opciones, editá MODELOS (abajo). Todo lo demás se arma solo. */
(function () {
  'use strict';

  var WHATSAPP = '5492995973790';

  var INTERIORES = {
    lisa:         'Hojas lisas',
    rayada:       'Rayadas',
    cuadriculada: 'Cuadriculadas',
    punteada:     'Bullet',
    semana:       'Semana a la vista horizontal',
    semanav:      'Semana a la vista vertical con horarios',
    dia:          'Agenda día por página',
    perpetua:     'Agenda perpetua'
  };

  var DISENOS = {
    propio:  'Tengo el diseño',
    disenar: 'Quiero que me lo diseñen',
    imagen:  'Quiero poner una imagen (sin diseño)'
  };

  // Semana a la vista: 1.ª página lunes a miércoles, 2.ª jueves a domingo (sábado y domingo comparten el último lugar)
  function dia(letra, extra) { return '<span class="wk__day' + (extra || '') + '"><i>' + letra + '</i></span>'; }
  var SEMANA_HTML =
    '<span class="wk wk--1">' + dia('L') + dia('M') + dia('X') + '</span>' +
    '<span class="wk wk--2">' + dia('J') + dia('V') + '<span class="wk__finde">' + dia('S', ' wk__day--half') + dia('D', ' wk__day--half') + '</span></span>';

  // Semana vertical: los días en columnas y una columna de horarios a la izquierda
  var HORAS = '<span class="wk__hours">' + [8, 10, 12, 14, 16, 18, 20].map(function (h) { return '<em>' + h + '</em>'; }).join('') + '</span>';
  var SEMANAV_HTML =
    '<span class="wk wk--v wk--1">' + HORAS + dia('L') + dia('M') + dia('X') + '</span>' +
    '<span class="wk wk--v wk--2">' + HORAS + dia('J') + dia('V') + '<span class="wk__finde">' + dia('S', ' wk__day--half') + dia('D', ' wk__day--half') + '</span></span>';

  // Aclaración que va debajo del nombre del interior
  var NOTAS = { perpetua: 'Sin fechas' };

  var MEDIDAS = { A5: '14,8 × 21 cm', A6: '10,5 × 14,8 cm' };

  var PAPELES = {
    blanco: { nombre: 'Blanco', detalle: 'El clásico, bien luminoso', color: '#ffffff' },
    nat:    { nombre: 'NAT',    detalle: 'Tono natural, más suave a la vista', color: '#f3ead6' }
  };

  var MODELOS = {
    tapadura: {
      nombre: 'Tapa dura con anillado metálico',
      hojas: '100',
      tamanos: ['A5', 'A6'],
      tapas: ['Kraft', 'Full color'],
      interiores: {
        A5: ['lisa', 'rayada', 'cuadriculada', 'punteada', 'semana', 'semanav', 'dia', 'perpetua'],
        A6: ['lisa', 'rayada', 'cuadriculada', 'punteada']
      },
      papeles: ['blanco', 'nat']
    },
    plastificada: {
      nombre: 'Plastificada con anillado plástico',
      tamanoTexto: 'Tapa A5 (14,8 × 21 cm), hojas de 19 × 14,5 cm',
      hojas: '40',
      tamanos: ['A5'],
      tapas: ['Plastificada full color'],
      interiores: { A5: ['lisa'] },
      papeles: ['blanco', 'nat']
    },
    anotador: {
      nombre: 'Anotador abrochado',
      hojas: '20',
      tamanos: ['A5'],
      tapas: ['Impresa en ilustración'],
      interiores: { A5: ['lisa'] },
      papeles: ['blanco', 'nat']
    }
  };

  var form = document.getElementById('armar');
  if (!form) return;

  var $ = function (sel) { return form.querySelector(sel); };
  var state = { modelo: 'tapadura', tamano: 'A5', tapa: 'Kraft', interior: 'lisa', papel: 'blanco', diseno: 'propio', cantidad: 1 };

  function radio(name, value, label, checked, extraClass) {
    return '<label class="choice' + (extraClass || '') + '"><input type="radio" name="' + name + '" value="' + value + '"' + (checked ? ' checked' : '') + '><span>' + label + '</span></label>';
  }

  function fixState() {
    var m = MODELOS[state.modelo];
    if (m.tamanos.indexOf(state.tamano) < 0) state.tamano = m.tamanos[0];
    if (m.tapas.indexOf(state.tapa) < 0) state.tapa = m.tapas[0];
    var ints = m.interiores[state.tamano];
    if (ints.indexOf(state.interior) < 0) state.interior = ints[0];
    if (m.papeles.indexOf(state.papel) < 0) state.papel = m.papeles[0];
  }

  function render() {
    fixState();
    var m = MODELOS[state.modelo];

    $('#op-tamano').innerHTML = m.tamanos.map(function (t) { return radio('tamano', t, t + ' <small class="choice__cm">' + MEDIDAS[t] + '</small>', t === state.tamano); }).join('');
    $('#paso-tamano .step__hint').textContent = m.tamanos.length > 1 ? 'A5 es la mitad de una hoja A4. A6, la mitad de la A5 (tamaño bolsillo).' : (m.tamanoTexto ? 'Este modelo tiene ' + m.tamanoTexto.charAt(0).toLowerCase() + m.tamanoTexto.slice(1) : 'Este modelo se hace solo en ' + m.tamanos[0] + ' (' + MEDIDAS[m.tamanos[0]] + ')') + '.';

    $('#op-tapa').innerHTML = m.tapas.map(function (t) { return radio('tapa', t, t, t === state.tapa); }).join('');

    var papelColor = PAPELES[state.papel].color;
    $('#op-interior').innerHTML = m.interiores[state.tamano].map(function (i) {
      return '<label class="page-choice"><input type="radio" name="interior" value="' + i + '"' + (i === state.interior ? ' checked' : '') + '>' +
        '<span class="sheet sheet--' + i + '" style="--papel:' + papelColor + '" aria-hidden="true">' + (i === 'semana' ? SEMANA_HTML : i === 'semanav' ? SEMANAV_HTML : '') + '</span><b>' + INTERIORES[i] + '</b>' + (NOTAS[i] ? '<small class="sheet-note">' + NOTAS[i] + '</small>' : '') +
        (i === 'semana' || i === 'semanav' ? '<small class="sheet-hint">Pasá el mouse para ver la 2.ª página</small>' : '') + '</label>';
    }).join('');
    var ints = m.interiores[state.tamano];
    $('#paso-interior .step__hint').textContent = ints.length > 1 ? '' : 'Este modelo viene con hojas lisas.';

    $('#op-papel').innerHTML = m.papeles.map(function (p) {
      var d = PAPELES[p];
      return '<label class="paper-choice"><input type="radio" name="papel" value="' + p + '"' + (p === state.papel ? ' checked' : '') + '>' +
        '<i style="background:' + d.color + '" aria-hidden="true"></i><span><b>' + d.nombre + '</b><small>' + d.detalle + '</small></span></label>';
    }).join('');

    summary();
  }

  function summary() {
    var m = MODELOS[state.modelo];
    var datos = [
      ['Tamaño', m.tamanoTexto || state.tamano + ' (' + MEDIDAS[state.tamano] + ')'],
      ['Tapa', state.tapa],
      ['Interior', INTERIORES[state.interior]],
      ['Hojas', state.interior === 'dia' ? 'Una página por día' : /^(semana|semanav|perpetua)$/.test(state.interior) ? '+100' : m.hojas],
      ['Papel', PAPELES[state.papel].nombre],
      ['Diseño', DISENOS[state.diseno]],
      ['Cantidad', String(state.cantidad)]
    ];
    document.getElementById('res-nombre').textContent = m.nombre;
    document.getElementById('res-lista').innerHTML = datos.map(function (d) { return '<li><span>' + d[0] + '</span><b>' + d[1] + '</b></li>'; }).join('');

    var msg = 'Hola, quiero pedir presupuesto de:\n' + m.nombre + '\n' + datos.map(function (d) { return '- ' + d[0] + ': ' + d[1]; }).join('\n');
    document.getElementById('res-wa').href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg);
  }

  form.addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'cantidad') return;
    if (!t.name || !(t.name in state)) return;
    state[t.name] = t.value;
    // Elegir interior o diseño no cambia las opciones: no se redibuja, así la hoja que tiene el mouse encima no se corta
    if (t.name === 'interior' || t.name === 'diseno') summary(); else render();
  });
  $('#cantidad').addEventListener('input', function (e) {
    var n = parseInt(e.target.value, 10);
    state.cantidad = n > 0 ? n : 1;
    summary();
  });

  // Los botones "Armar esta" de cada tarjeta eligen el modelo y bajan al armador
  document.querySelectorAll('[data-elegir]').forEach(function (a) {
    a.addEventListener('click', function () {
      state.modelo = a.getAttribute('data-elegir');
      var r = form.querySelector('input[name="modelo"][value="' + state.modelo + '"]');
      if (r) r.checked = true;
      render();
    });
  });

  render();
})();
