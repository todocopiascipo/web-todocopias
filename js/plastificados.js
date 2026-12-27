/* TODOCOPIAS — carrusel de íconos de plastificados.
   Se arma solo con las tarjetas .pl-card de la página: cada tarjeta es una idea. */
(function () {
  if (/[?&]revisar\b/.test(location.search)) document.documentElement.classList.add('revisar');

  var car = document.getElementById('icar');
  var cards = document.querySelectorAll('.pl-card');
  if (!car || cards.length < 3) return;

  var reducir = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  var stage = car.querySelector('.icar__stage');
  var cap = car.querySelector('.icar__cap');
  var tit = car.querySelector('.icar__title');
  var txt = car.querySelector('.icar__text');
  var wa = car.querySelector('.icar__wa');
  var waTxt = wa.querySelector('span');
  var playBtn = car.querySelector('[data-icar-play]');
  var n = cards.length, actual = 0, timer = null, pausaUsuario = false, encima = false;
  var items = [], previo = [], arrastro = false;
  var ESPERA = 2800;

  for (var i = 0; i < n; i++) {
    var c = cards[i];
    var it = document.createElement('div');
    it.className = 'icar__item';
    it.style.setProperty('--ac', c.getAttribute('data-ac') || '#dfeaf8');
    it.appendChild(c.querySelector('.pl-ic').cloneNode(true));
    it.addEventListener('click', (function (k) { return function () { if (arrastro) return; manual(); ir(k); }; })(i));
    stage.appendChild(it);
    items.push(it);
    previo.push(null);
  }

  function desplazamiento(k) {
    var o = k - actual;
    if (o > n / 2) o -= n;
    if (o < -n / 2) o += n;
    return o;
  }

  function pintar(primera) {
    for (var k = 0; k < n; k++) {
      var o = desplazamiento(k), it = items[k];
      var salto = previo[k] !== null && Math.abs(o - previo[k]) > 1;
      if (salto) it.style.transition = 'none';
      it.style.setProperty('--o', o);
      it.setAttribute('data-pos', Math.abs(o) <= 2 ? String(Math.abs(o)) : 'lejos');
      if (salto) { void it.offsetWidth; it.style.transition = ''; }
      previo[k] = o;
    }
    var c = cards[actual];
    tit.textContent = c.querySelector('h3').textContent;
    txt.textContent = c.querySelector('.card__text').textContent;
    var queEs = c.getAttribute('data-wa') || tit.textContent.toLowerCase();
    wa.href = 'https://wa.me/5492995973790?text=' + encodeURIComponent('Hola, quiero consultar por plastificar ' + queEs);
    waTxt.textContent = 'Consultar por ' + tit.textContent.toLowerCase();
    if (!primera) { cap.classList.remove('is-new'); void cap.offsetWidth; cap.classList.add('is-new'); }
  }

  function ir(k) { actual = ((k % n) + n) % n; pintar(false); }

  function corriendo() { return !pausaUsuario && !encima && !document.hidden; }
  function programar() {
    clearInterval(timer); timer = null;
    if (corriendo()) timer = setInterval(function () { ir(actual + 1); }, ESPERA);
  }
  function marcarPausa() {
    car.classList.toggle('is-paused', pausaUsuario);
    playBtn.setAttribute('aria-label', pausaUsuario ? 'Seguir pasando las ideas' : 'Pausar el carrusel');
    cap.setAttribute('aria-live', pausaUsuario ? 'polite' : 'off');
  }
  /* Si la persona toca algo, el carrusel se queda quieto */
  function manual() { pausaUsuario = true; marcarPausa(); programar(); }

  car.querySelector('[data-icar-prev]').addEventListener('click', function () { manual(); ir(actual - 1); });
  car.querySelector('[data-icar-next]').addEventListener('click', function () { manual(); ir(actual + 1); });
  playBtn.addEventListener('click', function () { pausaUsuario = !pausaUsuario; marcarPausa(); programar(); });

  car.addEventListener('mouseenter', function () { encima = true; programar(); });
  car.addEventListener('mouseleave', function () { encima = false; programar(); });
  car.addEventListener('focusin', function () { encima = true; programar(); });
  car.addEventListener('focusout', function (e) { if (!car.contains(e.relatedTarget)) { encima = false; programar(); } });
  document.addEventListener('visibilitychange', programar);
  car.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { manual(); ir(actual - 1); }
    else if (e.key === 'ArrowRight') { manual(); ir(actual + 1); }
  });

  /* Deslizar con el dedo */
  var x0 = null;
  stage.addEventListener('pointerdown', function (e) { x0 = e.clientX; arrastro = false; });
  stage.addEventListener('pointerup', function (e) {
    if (x0 === null) return;
    var dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) { arrastro = true; manual(); ir(actual + (dx < 0 ? 1 : -1)); }
  });

  if (reducir && reducir.matches) pausaUsuario = true; /* sin movimiento automático */
  car.hidden = false;
  pintar(true);
  marcarPausa();
  programar();
})();
