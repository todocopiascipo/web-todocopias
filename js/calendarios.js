/* TODOCOPIAS — Armá tu calendario. Para cambiar textos, editá las listas de abajo. */
(function () {
  'use strict';

  var WHATSAPP = '5492995973790';

  var MODELOS = {
    vertical:   { nombre: 'Calendario 2027 anillado vertical',   medida: '10,5 × 11 cm', pack: 4 },
    horizontal: { nombre: 'Calendario 2027 anillado horizontal', medida: '21 × 11 cm', pack: 4 },
    carpita:    { nombre: 'Calendario 2027 carpita simple año completo', medida: '21 × 10 cm', pack: 20 },
    colgar:     { nombre: 'Calendario 2027 mensual para colgar', medida: 'A5 (14,8 × 21 cm)', pack: 20 },
    iman:       { nombre: 'Calendario 2027 imán A7', medida: 'A7 (7,4 × 10,5 cm)', pack: 8 }
  };
  var IMAGENES = {
    fotos:    { texto: 'Mis fotos/mi marca',       ayuda: 'Nos mandás tus fotos o tu logo por WhatsApp.' },
    otro:     { texto: 'Otro', ayuda: 'Contanos qué querés en pocas palabras (hasta 100 caracteres).' }
  };

  var DISENOS = {
    logo: 'Armarlo con mi marca',
    otro: 'Otro'
  };

  var form = document.getElementById('armar-calendario');
  if (!form) return;

  function packs(n, x) {
    n = n > 0 ? n : 1;
    return n + (n === 1 ? ' pack' : ' packs') + ' (' + n * x + ' unidades)';
  }
  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // Campo "Otro": se muestra al elegirlo, con contador de 100 caracteres, y su texto va al mensaje
  function otro(paso, elegidoOtro) {
    var caja = document.getElementById('otro-' + paso);
    var txt = document.getElementById('otro-' + paso + '-texto');
    caja.hidden = !elegidoOtro;
    document.getElementById('otro-' + paso + '-cuenta').textContent = txt.value.length;
    var v = txt.value.trim();
    return v ? 'Otro: ' + v : 'Otro';
  }
  var sel = document.getElementById('modelo');
  function elegido(name) {
    if (name === 'modelo') return sel.value;
    return form.querySelector('input[name="' + name + '"]:checked').value;
  }
  // Debajo de la barra se ve solo el dibujito del modelo elegido (el mismo ícono de su bloque)
  function dibujo(modelo) {
    var b = document.querySelector('[data-elegir="' + modelo + '"]');
    var art = b && b.closest('.cal-item') && b.closest('.cal-item').querySelector('.cal-item__art');
    document.getElementById('modelo-dibujo').innerHTML = art ? art.innerHTML : '';
  }

  function render() {
    var m = MODELOS[elegido('modelo')];
    dibujo(elegido('modelo'));
    var colgar = elegido('modelo') === 'colgar';
    var img = IMAGENES[elegido('imagenes')];
    var n = parseInt(document.getElementById('cantidad').value, 10);
    var np = n > 0 ? n : 1;
    document.getElementById('cant-unidades').innerHTML = 'Son <b>' + (np * m.pack) + ' unidades</b> (' + np + (np === 1 ? ' pack' : ' packs') + ' de ' + m.pack + ').';
    var carpita = elegido('modelo') === 'carpita' || elegido('modelo') === 'iman';
    form.querySelectorAll('[data-para]').forEach(function (f) { f.hidden = (f.getAttribute('data-para') === 'carpita') !== carpita; });
    var imgTexto = elegido('imagenes') === 'otro' ? otro('imagenes', !carpita) : (otro('imagenes', false), img.texto);
    var disTexto = elegido('diseno') === 'otro' ? otro('diseno', carpita) : (otro('diseno', false), DISENOS[elegido('diseno')]);
    var datos = [['Medida', m.medida]].concat(carpita ? [
      ['Diseño', disTexto]
    ] : [
      ['Imágenes', imgTexto]
    ], [['Packs', packs(n, m.pack)]]);
    document.getElementById('cal-ayuda').textContent = img.ayuda;
    document.getElementById('res-nombre').textContent = m.nombre;
    document.getElementById('res-lista').innerHTML = datos.map(function (d) { return '<li><span>' + esc(d[0]) + '</span><b>' + esc(d[1]) + '</b></li>'; }).join('');
    var msg = 'Hola, quiero pedir presupuesto de:\n' + m.nombre + '\n' + datos.map(function (d) { return '- ' + d[0] + ': ' + d[1]; }).join('\n');
    document.getElementById('res-wa').href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg);
  }

  form.addEventListener('input', render);
  form.addEventListener('change', render);
  document.querySelectorAll('[data-elegir]').forEach(function (a) {
    a.addEventListener('click', function () {
      sel.value = a.getAttribute('data-elegir');
      render();
    });
  });
  render();
})();
