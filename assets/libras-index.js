/* Navegação do acervo de Libras; os links permanecem acessíveis sem JS. */
(() => {
  'use strict';
  const field = document.getElementById('libras-search');
  if (!field) return;
  const status = document.getElementById('libras-search-status');
  const entries = [...document.querySelectorAll('[data-libras-element]')];
  const normalize = (x) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  field.closest('label').hidden = false;
  status.hidden = false;
  function filter() {
    const query = normalize(field.value);
    let count = 0;
    for (const row of entries) {
      const [z, symbol, ...name] = normalize(row.dataset.librasElement).split(' ');
      const match = !query || (/^\d+$/.test(query) ? Number(query) === Number(z) :
        symbol === query || name.join(' ').includes(query));
      row.hidden = !match;
      if (match) count++;
    }
    status.textContent = count ? count + ' de 118 elementos' : 'Nenhum elemento encontrado.';
  }
  field.addEventListener('input', filter);
  filter();
})();
