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
  // Optional media pack is accessible from the home menu in browser and installed PWA.
  const block = document.getElementById('libras-offline');
  const button = document.getElementById('libras-offline-download');
  const info = document.getElementById('libras-offline-status');
  if (!block || !button || !info || !('serviceWorker' in navigator)) return;
  block.hidden = false;
  button.disabled = true;
  info.textContent = 'Preparando acesso offline…';
  async function request(type) {
    const registration = await navigator.serviceWorker.ready;
    const worker = registration.active;
    if (!worker) throw new Error('PWA indisponível');
    return new Promise((resolve, reject) => {
      const channel = new MessageChannel();
      let timer;
      const dispose = () => { clearTimeout(timer); channel.port1.close(); };
      const timeout = () => { clearTimeout(timer); timer = setTimeout(() => { dispose(); reject(new Error('Tempo excedido')); }, 90000); };
      timeout();
      channel.port1.onmessage = ({ data }) => {
        timeout();
        if (data.state === 'error') { dispose(); reject(new Error('Falha no cache')); return; }
        if (data.state === 'progress') {
          info.textContent = 'Salvando Libras: ' + data.done + ' de ' + data.total + ' recursos.';
          return;
        }
        dispose(); resolve(data);
      };
      worker.postMessage({ type }, [channel.port2]);
    });
  }
  function show(data) {
    const complete = data.done === data.total && data.total === 472;
    info.textContent = complete ? 'Acervo de Libras pronto para uso offline.' : data.done + ' de ' + data.total + ' recursos disponíveis offline.';
    button.textContent = complete ? 'Libras offline ✓' : 'Baixar Libras offline (≈76 MB)';
    button.disabled = complete;
    if (!complete && !navigator.onLine) {
      info.textContent += ' Conecte-se para completar o download.';
      button.disabled = true;
    }
  }
  let refreshVersion = 0, downloading = false;
  async function refresh() {
    if (downloading) return;
    const version = ++refreshVersion;
    try {
      const data = await request('LIBRAS_OFFLINE_STATUS');
      if (version === refreshVersion && !downloading) show(data);
    } catch {
      // An older active worker may not yet speak this protocol during an update.
      if (version !== refreshVersion || downloading) return;
      info.textContent = 'O acesso offline de Libras ainda não está preparado.';
      button.disabled = !navigator.onLine;
    }
  }
  button.onclick = async () => {
    if (downloading) return;
    downloading = true;
    refreshVersion++;
    button.disabled = true;
    try { show(await request('LIBRAS_OFFLINE_DOWNLOAD')); }
    catch { info.textContent = 'Download interrompido. Tente novamente quando estiver conectado.'; button.disabled = !navigator.onLine; }
    finally { downloading = false; }
  };
  window.addEventListener('online', refresh);
  window.addEventListener('offline', refresh);
  navigator.serviceWorker.addEventListener('controllerchange', refresh);
  refresh();
})();
