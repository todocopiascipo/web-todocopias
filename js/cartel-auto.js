/* TODOCOPIAS — Armá tu cartel: vista previa y pedido por WhatsApp */
(function () {
  var form = document.getElementById('armador');
  if (!form) return;
  var campos = ['c-l1', 'c-l2', 'c-l3'].map(function (id) { return document.getElementById(id); });
  var textos = ['c-t1', 'c-t2', 'c-t3'].map(function (id) { return document.getElementById(id); });
  var wa = document.getElementById('c-wa');
  var ANCHO = 548;   /* ancho útil dentro del cartel */
  var BASE = 60;     /* tamaño máximo de letra de los datos */
  var ESTIRAR = 1.35; /* cuánto se pueden ensanchar las letras, como en los carteles de verdad */

  /* Las letras de cada línea ocupan todo el ancho que pueden, como en el cartel real */
  function ajustar(t) {
    t.removeAttribute('textLength');
    t.removeAttribute('lengthAdjust');
    t.setAttribute('font-size', BASE);
    if (!t.textContent) return;
    var w = t.getComputedTextLength();
    if (!w) return;
    if (w > ANCHO) {
      t.setAttribute('font-size', Math.floor(BASE * ANCHO / w));
    } else {
      t.setAttribute('textLength', Math.min(ANCHO, w * ESTIRAR));
      t.setAttribute('lengthAdjust', 'spacingAndGlyphs');
    }
  }

  function actualizar() {
    var lineas = [];
    campos.forEach(function (c, i) {
      var v = c.value.trim().toUpperCase();
      var t = textos[i];
      t.textContent = v || c.placeholder;
      t.setAttribute('opacity', v ? '1' : '.45');
      ajustar(t);
      if (v) lineas.push(v);
    });
    var msg = lineas.length
      ? 'Hola, quiero mi cartel de vinilo para vender el auto. Así lo armé:\nVENDO\n' + lineas.join('\n')
      : 'Hola, quiero un cartel de vinilo para vender mi auto';
    wa.href = 'https://wa.me/5492995973790?text=' + encodeURIComponent(msg);
  }

  form.addEventListener('input', actualizar);
  actualizar();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(actualizar);
})();
