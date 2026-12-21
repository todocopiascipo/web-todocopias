/* Señalética: búsqueda y filtro por categoría */
(function () {
  var cards = [].slice.call(document.querySelectorAll('.sen-card'));
  var chips = [].slice.call(document.querySelectorAll('.sen-chip'));
  var search = document.querySelector('.sen-search');
  var count = document.querySelector('.sen-count');
  var empty = document.querySelector('.sen-empty');
  if (!search) return;
  var cat = 'Todos';
  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function apply() {
    var q = norm(search.value.trim()), n = 0;
    cards.forEach(function (c) {
      var ok = (cat === 'Todos' || c.dataset.cat === cat) && (!q || norm(c.dataset.name + ' ' + c.dataset.cat).indexOf(q) > -1);
      c.hidden = !ok; if (ok) n++;
    });
    count.textContent = n + (n === 1 ? ' cartel' : ' carteles');
    empty.style.display = n ? 'none' : 'block';
  }
  chips.forEach(function (b) {
    b.addEventListener('click', function () {
      chips.forEach(function (x) { x.classList.remove('is-on'); x.setAttribute('aria-pressed', 'false'); });
      b.classList.add('is-on'); b.setAttribute('aria-pressed', 'true'); cat = b.dataset.cat; apply();
    });
  });
  search.addEventListener('input', apply);
  apply();
})();
