/* Ficha interativa: camadas, unidades, comparação, compartilhamento e composição A4. */
(() => {
  'use strict';
  const ownScript = document.currentScript;
  const currentNode = document.getElementById('element-data');
  const model = window.CordelElementModel;
  if (!currentNode || !model) return;
  let current;
  try {
    current = JSON.parse(currentNode.textContent);
  } catch {
    return;
  }
  const $ = (id) => document.getElementById(id);
  const units = { temperature: 'C', energy: 'eV' };
  let all = null;
  const showEnhanced = () =>
    document.querySelectorAll('[data-enhance]').forEach((node) => {
      node.hidden = false;
    });

  function selectShell(n) {
    const shell = current.shells.find((s) => s.n === n);
    if (!shell) return;
    document
      .querySelectorAll('[data-shell]')
      .forEach((button) =>
        button.setAttribute('aria-pressed', String(Number(button.dataset.shell) === n)),
      );
    $('shell-detail').textContent =
      `Camada ${shell.label} · n = ${shell.n}: ${shell.count} elétron${shell.count === 1 ? '' : 's'}. Subníveis ocupados: ${shell.sublevels}.`;
  }
  document
    .querySelectorAll('[data-shell]')
    .forEach((button) =>
      button.addEventListener('click', () => selectShell(Number(button.dataset.shell))),
    );
  selectShell(current.shells[0].n);

  function updateValues() {
    document.querySelectorAll('[data-property]').forEach((node) => {
      node.textContent = model.display(current, node.dataset.property, units);
    });
    updateComparison();
  }
  $('temperature-unit').addEventListener('change', (event) => {
    units.temperature = event.target.value;
    updateValues();
  });
  $('energy-unit').addEventListener('change', (event) => {
    units.energy = event.target.value;
    updateValues();
  });

  function updateComparison() {
    if (!all) return;
    const other = all.find((item) => item.z === Number($('compare-element').value));
    if (!other) return;
    const property = $('compare-property').value;
    const result = model.compare(current, other, property);
    [current, other].forEach((item, index) => {
      const suffix = index ? 'b' : 'a';
      $('comparison-name-' + suffix).textContent = `${item.symbol} · ${item.name}`;
      let value = model.display(item, property, units);
      if (property === 'radius' && model.isNumber(item.radius))
        value += item.radiusType === 'vdW' ? ' · van der Waals' : ' · covalente';
      $('comparison-value-' + suffix).textContent = value;
      const bar = $('comparison-bar-' + suffix);
      bar.style.width = result.bars[index] + '%';
      bar.parentElement.hidden = !result.comparable;
    });
    $('comparison-note').textContent = result.note;
    $('comparison-link').href = `../${other.slug}/`;
    $('comparison-link').textContent = `Abrir o folheto de ${other.name} →`;
  }
  $('compare-element').addEventListener('change', updateComparison);
  $('compare-property').addEventListener('change', updateComparison);
  $('comparison-fallback').textContent = 'Preparando os dados para comparação…';
  fetch(new URL('elementos-fichas.json', ownScript.src))
    .then((response) => {
      if (!response.ok) throw new Error('Data unavailable');
      return response.json();
    })
    .then((data) => {
      if (
        !Array.isArray(data) ||
        data.length !== 118 ||
        !data.every((x) => Number.isInteger(x.z) && typeof x.slug === 'string')
      )
        throw new Error('Invalid data');
      all = data;
      $('comparison-fallback').hidden = true;
      $('comparison-controls').hidden = false;
      updateComparison();
    })
    .catch(() => {
      $('comparison-fallback').textContent =
        'A comparação não pôde carregar. Os dados deste folheto continuam disponíveis; tente reabrir a página após preparar o acesso offline.';
    });

  $('copy-element').addEventListener('click', async () => {
    const url = new URL(location.href);
    url.hash = '';
    url.search = '';
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      // Some browsers leave clipboard permission requests pending indefinitely.
      // Keep the existing manual-copy path reachable when that happens.
      let clipboardTimer;
      try {
        await Promise.race([
          navigator.clipboard.writeText(url.href),
          new Promise((_, reject) => {
            clipboardTimer = setTimeout(() => reject(new Error('Clipboard timeout')), 3000);
          }),
        ]);
      } finally {
        clearTimeout(clipboardTimer);
      }
      $('share-fallback').hidden = true;
      $('share-status').textContent = 'Link do folheto copiado.';
    } catch {
      $('share-fallback').hidden = false;
      $('element-url').value = url.href;
      $('element-url').focus();
      $('element-url').select();
      $('share-status').textContent =
        'O navegador não permitiu copiar automaticamente. O endereço está selecionado abaixo.';
    }
  });
  // O folheto de papel é uma peça editorial independente da página web.
  // Não expandimos capítulos ou diálogos: só a folha A4 é enviada à impressão.
  const escapeText = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (ch) =>
        ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;',
        })[ch],
    );
  function excerpt(text, limit) {
    const clean = String(text || '')
      .replace(/\s+/g, ' ')
      .trim();
    const sentences = clean.match(/[^.!?]+[.!?](?=\s|$)/g) || [];
    let selected = '';
    for (const sentence of sentences) {
      const candidate = (selected + ' ' + sentence.trim()).trim();
      if (candidate.length > limit) break;
      selected = candidate;
      if (selected.length > limit * 0.58) break;
    }
    if (selected) return selected;
    if (clean.length <= limit) return clean;
    return clean.slice(0, limit - 1).replace(/\s+\S*$/, '') + '…';
  }
  function dataDisplay(key) {
    const node = document.querySelector('[data-property="' + key + '"]');
    const value = node?.textContent?.trim();
    return value && value !== 'Não disponível nesta base' ? value : 'Não informado';
  }
  function makePrintSheet() {
    const art = document.querySelector('.ep-cover .ep-art');
    const story = document.querySelector('#cotidiano .ep-context')?.textContent || '';
    const origin = document.querySelector('#obtencao .ep-context')?.textContent || '';
    const phrase = document.querySelector('.ep-cover figcaption p')?.textContent || '';
    const illustration = art?.getAttribute('alt') || 'Ilustração do elemento';
    const cat = String(current.category || '');
    const family = current.series
      ? current.z <= 71
        ? 'Série dos lantanídeos'
        : 'Série dos actinídeos'
      : 'Grupo ' + String(current.group);
    const position = family + ' · período ' + current.period;
    const shade = /^#[\da-f]{6}$/i.test(current.color) ? current.color : '#146b61';
    const details = [
      ['Raio atômico', dataDisplay('radius')],
      ['Eletronegatividade', dataDisplay('en')],
      ['Primeira ionização', dataDisplay('ei')],
      ['Fusão', dataDisplay('fusion')],
      ['Ebulição / sublimação', dataDisplay('boiling')],
    ];
    const props = details
      .map(
        ([label, value]) =>
          '<div class="ep-print-property"><dt>' +
          escapeText(label) +
          '</dt><dd>' +
          escapeText(value) +
          '</dd></div>',
      )
      .join('');
    const sheet = document.createElement('article');
    // Cada um dos 118 elementos pertence a uma das quatro famílias visuais.
    // A arte principal permanece intacta; os dois quadros de apoio reservam
    // espaço para ilustrações que serão validadas individualmente depois.
    const directions = {
      'Gasoso': { className: 'ep-print-gas', label: 'VENTOS E TRAÇOS' },
      'Sólido': { className: 'ep-print-solid', label: 'FORMAS EM QUADRINHOS' },
      'Líquido': { className: 'ep-print-liquid', label: 'LINHAS QUE FLUEM' },
      'Não determinado': { className: 'ep-print-unknown', label: 'FRONTEIRAS DO CONHECIMENTO' },
    };
    const stateDirection = directions[current.state];
    if (!stateDirection) throw new Error('Estado sem contrato editorial: ' + current.state);
    const artIndex = String(current.z).padStart(3, '0');
    sheet.className = 'ep-print-sheet ep-print-prototype ' + stateDirection.className;
    sheet.dataset.printPhase = 'estrutura-sem-cenas';
    sheet.dataset.element = artIndex;
    sheet.setAttribute('aria-label', 'Folheto de cordel para impressão: ' + current.name);
    sheet.style.setProperty('--print-element-color', shade);
    sheet.innerHTML = `
      <div class="ep-print-masthead">
        <div class="ep-print-brand">
          <img src="../../assets/logo-symbol.webp" alt="" width="52" height="52">
          <span><strong>Cordel dos Elementos</strong><small>Química, arte e cotidiano</small></span>
        </div>
        <p class="ep-print-issue">COLEÇÃO PERIÓDICA <b>Nº ${String(current.z).padStart(3, '0')} / 118</b></p>
      </div>
      <div class="ep-print-ribbon"><span>CIÊNCIA EM QUADRINHOS</span><i aria-hidden="true">✦</i><span>${stateDirection.label}</span></div>
      <div class="ep-print-feature">
        <figure class="ep-print-art-panel">
          <div class="ep-print-art-label"><b>${escapeText(current.symbol)}</b><span>Z = ${current.z}</span></div>
          <span class="ep-print-scene-motif" aria-hidden="true"></span>
          <img class="ep-print-main-art" src="${escapeText(art?.getAttribute('src') || '')}" alt="${escapeText(illustration)}">
          <span class="ep-print-scene-sparks" aria-hidden="true"><i></i><i></i><i></i></span>
          <figcaption>${escapeText(illustration)}</figcaption>
        </figure>
        <div class="ep-print-feature-copy">
          <span class="ep-print-comic-tag"><i aria-hidden="true">✷</i> UM FATO QUÍMICO</span>
          <h1>${escapeText(current.name)}</h1>
          <p class="ep-print-category">${escapeText(cat)}</p>
          <blockquote class="ep-print-bubble">${escapeText(phrase)}</blockquote>
          <div class="ep-print-state"><span>ESTADO FÍSICO</span><strong>${escapeText(current.state)}</strong><small>Substância simples · 25 °C / 1 atm</small></div>
        </div>
      </div>
      <section class="ep-print-facts" aria-label="Identidade e propriedades químicas">
        <h2><span aria-hidden="true">✦</span> IDENTIDADE QUÍMICA <small>Dados para investigar</small></h2>
        <div class="ep-print-fact-row">
          <div><small>Massa apresentada</small><strong>${escapeText(current.mass)}</strong></div>
          <div><small>Posição periódica</small><strong>${escapeText(position)}</strong></div>
          <div><small>Átomo neutro</small><strong>${current.z} próton${current.z === 1 ? '' : 's'} · ${current.z} elétron${current.z === 1 ? '' : 's'}</strong></div>
        </div>
        <div class="ep-print-config"><span>CONFIGURAÇÃO ELETRÔNICA${current.predictedConfig ? ' · PREVISÃO TEÓRICA' : ''}</span><strong>${escapeText(current.config)}</strong></div>
        <dl class="ep-print-property-grid">${props}</dl>
      </section>
      <div class="ep-print-stories">
        <section class="ep-print-story">
          <h2><span aria-hidden="true">01</span> ${current.state === 'Não determinado' ? 'EM INVESTIGAÇÃO' : 'NO COTIDIANO'}</h2>
          <p>${escapeText(excerpt(story, 235))}</p>
          <div class="ep-print-story-art" data-scene="${artIndex}-01" aria-hidden="true"></div>
        </section>
        <section class="ep-print-story">
          <h2><span aria-hidden="true">02</span> DA ORIGEM À OBTENÇÃO</h2>
          <p>${escapeText(excerpt(origin, 235))}</p>
          <div class="ep-print-story-art" data-scene="${artIndex}-02" aria-hidden="true"></div>
        </section>
      </div>
      <footer class="ep-print-footer">
        <p><strong>Fontes e leitura:</strong> CIAAW, IUPAC, NIST e referências científicas detalhadas na ficha digital. Valores sem incerteza informada não são medidas exatas. O estado indicado refere-se à substância simples.</p>
        <div class="ep-print-signature"><span>IFBA · Campus Vitória da Conquista</span><span>Folheto ${String(current.z).padStart(3, '0')}</span></div>
      </footer>`;
    // PILOTO 001 — Hidrogênio: somente as duas artes integrais previamente aprovadas.
    // Os textos HTML permanecem acessíveis, mas não são duplicados no folheto.
    if (current.z === 1 && document.body.dataset.folhetoPiloto === 'hidrogenio') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: o hidrogênio participa da composição da água e de inúmeras substâncias orgânicas.',
        'Da origem à obtenção: reforma a vapor do metano ou eletrólise da água; hidrogênio verde por eletrólise com energia renovável.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src =
          '../../assets/folhetos/cenas/001-0' +
          (i + 1) +
          '.webp?fit=' +
          (i === 1 ? 'full-border-h001-v2-right-intact' : 'full-border-h001-v1');
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth > 0) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    // PILOTO 002 — Hélio: duas artes aprovadas completas, sem títulos HTML duplicados.
    if (current.z === 2 && document.body.dataset.folhetoPiloto === 'helio') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: o hélio é menos denso que o ar e tem baixa reatividade química.',
        'Da origem à obtenção: o hélio é separado de algumas reservas de gás natural e purificado industrialmente.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src =
          '../../assets/folhetos/cenas/002-0' + (i + 1) + '.webp?fit=he002-bordas-integrais-v1';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth > 0) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    // PILOTO 004 — Berílio: quadros 01 e 02 aprovados; arte original integral e texto sem duplicação.
    if (current.z === 4 && document.body.dataset.folhetoPiloto === 'berilio') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: em ligas com cobre, o berílio aumenta a resistência de molas e contatos elétricos.',
        'Da origem à obtenção: minerais como o berilo fornecem berílio, obtido por concentração e tratamento químico industrial.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src =
          '../../assets/folhetos/cenas/004-0' + (i + 1) + '.webp?fit=b004-arte-aprovada-v1';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth > 0) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    // PILOTO 006 — Carbono: quadros 01 e 02 aprovados; arte original integral e texto sem duplicação.
    if (current.z === 6 && document.body.dataset.folhetoPiloto === 'carbono') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: o carbono está presente em materiais como grafite, diamante, plásticos e combustíveis, além de fazer parte dos seres vivos.',
        'Da origem à obtenção: o carbono ocorre em diferentes formas naturais e está presente em minerais, combustíveis fósseis e na biomassa.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src =
          '../../assets/folhetos/cenas/006-0' + (i + 1) + '.webp?fit=c006-arte-aprovada-v1';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth > 0) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    // PILOTO 007 — Nitrogênio: quadros 01 e 02 aprovados; arte original integral e texto sem duplicação.
    if (current.z === 7 && document.body.dataset.folhetoPiloto === 'nitrogenio') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: o nitrogênio participa do ar e de fertilizantes, é utilizado em embalagens de alimentos e, na forma líquida, em aplicações de resfriamento.',
        'Da origem à obtenção: o nitrogênio gasoso é separado do ar por liquefação e destilação fracionada industriais.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src =
          '../../assets/folhetos/cenas/007-0' + (i + 1) + '.webp?fit=n007-arte-aprovada-v1';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth > 0) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    // PILOTO 008 — Oxigênio: quadros 01 e 02 aprovados; arte original integral e texto sem duplicação.
    if (current.z === 8 && document.body.dataset.folhetoPiloto === 'oxigenio') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: o oxigênio molecular participa da respiração de muitos seres vivos e é utilizado na assistência médica; compostos de oxigênio aparecem na água e em outros materiais.',
        'Da origem à obtenção: o gás oxigênio pode ser separado industrialmente do ar por liquefação e destilação fracionada.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src =
          '../../assets/folhetos/cenas/008-0' + (i + 1) + '.webp?fit=o008-arte-aprovada-v1';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth > 0) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    // PILOTO 009 — Flúor: quadros 01 e 02 aprovados; arte original integral e texto sem duplicação.
    if (current.z === 9 && document.body.dataset.folhetoPiloto === 'fluor') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: produtos como cremes dentais e enxaguantes podem conter íons fluoreto, distintos do gás flúor, contribuindo para a prevenção de cáries.',
        'Da origem à obtenção: a fluorita, mineral de fórmula CaF₂, é matéria-prima de processos industriais para obter compostos de flúor, como o fluoreto de hidrogênio.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src =
          '../../assets/folhetos/cenas/009-0' + (i + 1) + '.webp?fit=f009-arte-aprovada-v2';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth > 0) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    // PILOTO 010 — Neônio: quadros 01 e 02 aprovados; arte original integral e texto sem duplicação.
    if (current.z === 10 && document.body.dataset.folhetoPiloto === 'neonio') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: o neônio em tubos de descarga luminosa emite luz vermelho-alaranjada quando excitado eletricamente.',
        'Da origem à obtenção: o gás neônio é recuperado industrialmente de frações do ar liquefeito, por separação criogênica e purificação.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src =
          '../../assets/folhetos/cenas/010-0' + (i + 1) + '.webp?fit=ne010-arte-aprovada-v1';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth > 0) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    // PILOTO 011 — Sódio: quadros 01 e 02 aprovados; arte original integral e texto sem duplicação.
    if (current.z === 11 && document.body.dataset.folhetoPiloto === 'sodio') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: o sal de cozinha contém sódio na forma de íons Na+ no cloreto de sódio, NaCl; não se trata de sódio metálico.',
        'Da origem à obtenção: o sódio metálico é produzido industrialmente pela eletrólise de cloreto de sódio fundido, com formação separada de cloro gasoso.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src =
          '../../assets/folhetos/cenas/011-0' + (i + 1) + '.webp?fit=na011-arte-aprovada-v1';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth > 0) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    // PILOTO 012 — Magnésio: quadros 01 e 02 aprovados; arte original integral e texto sem duplicação.
    if (current.z === 12 && document.body.dataset.folhetoPiloto === 'magnesio') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: o magnésio participa de compostos presentes em alimentos, antiácidos e suplementos, e também integra ligas metálicas leves utilizadas em alguns produtos.',
        'Da origem à obtenção: o magnésio metálico pode ser obtido de minerais como magnesita e dolomita ou de sais de água do mar, por rotas industriais de redução ou eletrólise.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src =
          '../../assets/folhetos/cenas/012-0' + (i + 1) + '.webp?fit=mg012-arte-aprovada-v1';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth > 0) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    // PILOTO 013 — Alumínio: quadros 01 e 02 aprovados; arte original integral e texto sem duplicação.
    if (current.z === 13 && document.body.dataset.folhetoPiloto === 'aluminio') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: o alumínio é empregado em latas, papel-alumínio, embalagens, utensílios, estruturas, construção e veículos, por sua leveza e resistência à corrosão.',
        'Da origem à obtenção: a bauxita é processada para obter alumina, Al2O3, e a produção do alumínio metálico usa eletrólise ígnea pelo processo Hall-Héroult.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src =
          '../../assets/folhetos/cenas/013-0' + (i + 1) + '.webp?fit=al013-arte-aprovada-v1';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth > 0) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }

    // PACOTE 031–035 — preparação segura: só ativa quadros após carregar
    // as duas artes integrais já incorporadas ao repositório.
    if (current.z === 33 || (current.z >= 36 && current.z <= 118)) {
      const slots = [...sheet.querySelectorAll('.ep-print-story-art')];
      if (slots.length === 2) {
        const staged = [null, null];
        slots.forEach((slot, i) => {
          const figure = document.createElement('img');
          figure.className = 'ep-print-approved-art';
          figure.alt = '';
          figure.loading = 'eager';
          figure.decoding = 'sync';
          figure.addEventListener(
            'load',
            () => {
              if (figure.naturalWidth !== 1104 || figure.naturalHeight !== 810) return;
              staged[i] = figure;
              if (staged.every(Boolean)) {
                slots.forEach((target, j) => {
                  target.replaceChildren(staged[j]);
                  target.closest('.ep-print-story').dataset.sceneReady = 'true';
                });
                sheet.classList.add('ep-print-approved-series');
                sheet.dataset.printPhase = 'piloto-quadros-integrais';
              }
            },
            { once: true },
          );
          figure.addEventListener(
            'error',
            () => {
              slot.closest('.ep-print-story').dataset.sceneError = 'true';
            },
            { once: true },
          );
          figure.src =
            '../../assets/folhetos/cenas/' +
            String(current.z).padStart(3, '0') +
            '-0' +
            (i + 1) +
            '.webp?fit=approved-036-118-v1';
        });
      }
    }
    const queuedApprovals = {
      31: {
        slug: 'galio',
        captions: [
          'No cotidiano: compostos de gálio, como GaN e GaAs, são empregados em LEDs, lasers e componentes eletrônicos.',
          'Da origem à obtenção: gálio recuperado como subproduto do processamento de bauxita e de minérios de zinco, seguido de purificação.',
        ],
      },
      32: {
        slug: 'germanio',
        captions: [
          'No cotidiano: germânio e seus compostos em óptica infravermelha, semicondutores e fibras ópticas.',
          'Da origem à obtenção: germânio recuperado de correntes de processamento de minérios de zinco e de outros materiais, seguido de purificação.',
        ],
      },
      34: {
        slug: 'selenio',
        captions: [
          'No cotidiano: selênio presente em materiais tecnológicos e como micronutriente; distinguir selênio e seus compostos.',
          'Da origem à obtenção: recuperação de selênio a partir de lamas anódicas do refino eletrolítico de cobre.',
        ],
      },
      35: {
        slug: 'bromo',
        captions: [
          'No cotidiano: brometo de prata em materiais fotográficos tradicionais, diferente do bromo molecular.',
          'Da origem à obtenção: bromo obtido de brometos presentes em salmouras por oxidação, separação e purificação.',
        ],
      },
    };
    const approval = queuedApprovals[current.z];
    if (approval && document.body.dataset.folhetoPiloto === approval.slug) {
      const slots = [...sheet.querySelectorAll('.ep-print-story-art')];
      if (slots.length === 2) {
        const staged = [null, null];
        approval.captions.forEach((caption, i) => {
          const figure = document.createElement('img');
          figure.className = 'ep-print-approved-art';
          figure.alt = '';
          figure.loading = 'eager';
          figure.decoding = 'sync';
          figure.addEventListener(
            'load',
            () => {
              if (figure.naturalWidth !== 1104 || figure.naturalHeight !== 810) return;
              staged[i] = figure;
              if (staged.every(Boolean)) {
                slots.forEach((slot, j) => {
                  slot.replaceChildren(staged[j]);
                  const panel = slot.closest('.ep-print-story');
                  panel.setAttribute('aria-label', approval.captions[j]);
                  panel.dataset.sceneReady = 'true';
                });
                sheet.dataset.printPhase = 'piloto-quadros-integrais';
              }
            },
            { once: true },
          );
          figure.src =
            '../../assets/folhetos/cenas/' +
            String(current.z).padStart(3, '0') +
            '-0' +
            (i + 1) +
            '.webp?fit=approved-031-035';
        });
      }
    }
    // PILOTO 030 — Zinco: quadros 01 e 02 aprovados, arte integral.
    if (current.z === 30 && document.body.dataset.folhetoPiloto === 'zinco') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: o zinco protege o aço da corrosão por galvanização, integra ligas como o latão, participa de pilhas e está presente em compostos usados em cosméticos; também é um nutriente essencial.',
        'Da origem à obtenção: esfalerita, smithsonita e hemimorfita são fontes minerais de zinco; após mineração e beneficiamento, processos de extração e refino produzem zinco metálico, também recuperável por reciclagem.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src =
          '../../assets/folhetos/cenas/030-0' + (i + 1) + '.webp?fit=zn030-quadros-integrais-v2';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth === 1104 && figure.naturalHeight === 810) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    // PILOTO 029 — Cobre: quadros 01 e 02 aprovados, arte integral.
    if (current.z === 29 && document.body.dataset.folhetoPiloto === 'cobre') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: o cobre é utilizado em fios e cabos elétricos, componentes eletrônicos, tubulações, ligas metálicas e utensílios.',
        'Da origem à obtenção: minérios de cobre, como calcopirita, malaquita e cuprita, são extraídos e beneficiados, passando por processos de separação, fundição e refino; o cobre também pode ser reciclado.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src =
          '../../assets/folhetos/cenas/029-0' + (i + 1) + '.webp?fit=cu029-quadros-integrais-v2';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth === 1104 && figure.naturalHeight === 810) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    // PILOTO 028 — Níquel: artes aprovadas com Moldura A orgânica.
    if (current.z === 28 && document.body.dataset.folhetoPiloto === 'niquel') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: níquel presente em aços inoxidáveis e outras ligas metálicas, em revestimentos contra corrosão, moedas, determinados tipos de baterias e utensílios.',
        'Da origem à obtenção: níquel extraído de minérios sulfetados e lateríticos, com beneficiamento e processamento metalúrgico ou hidrometalúrgico para obtenção do metal.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src =
          '../../assets/folhetos/cenas/028-0' + (i + 1) + '.webp?fit=ni028-moldura-discreta-v1';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth > 0) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    // PILOTO 027 — Cobalto: artes aprovadas com Moldura A orgânica.
    if (current.z === 27 && document.body.dataset.folhetoPiloto === 'cobalto') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: compostos de cobalto em determinadas baterias recarregáveis e pigmentos; cobalto também participa de superligas e outras aplicações industriais.',
        'Da origem à obtenção: recuperação do cobalto de minérios associados ao níquel e cobre, seguida de beneficiamento e refino para obter cobalto metálico ou sais.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src =
          '../../assets/folhetos/cenas/027-0' + (i + 1) + '.webp?fit=co027-moldura-discreta-v1';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth > 0) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    // PILOTO 026 — Ferro: artes aprovadas com Moldura A orgânica.
    if (current.z === 26 && document.body.dataset.folhetoPiloto === 'ferro') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: ferro e aços em infraestrutura, pontes, trilhos, construções, ferramentas, veículos, utensílios e eletrodomésticos.',
        'Da origem à obtenção: minérios de ferro como hematita e magnetita são extraídos e beneficiados; o alto-forno produz ferro-gusa, refinado para obter aço.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src =
          '../../assets/folhetos/cenas/026-0' + (i + 1) + '.webp?fit=fe026-moldura-discreta-v1';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth > 0) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    // PILOTO 025 — Manganês: artes aprovadas com Moldura A orgânica.
    if (current.z === 25 && document.body.dataset.folhetoPiloto === 'manganes') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: o manganês participa da fabricação de ligas de aço; o dióxido de manganês é usado em pilhas e alguns compostos de manganês em fertilizantes.',
        'Da origem à obtenção: minérios de manganês, como a pirolusita, são extraídos, beneficiados e processados para produzir manganês metálico ou ligas como ferromanganês.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src =
          '../../assets/folhetos/cenas/025-0' + (i + 1) + '.webp?fit=mn025-sem-nome-dimensoes-v3';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth > 0) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    // PILOTO 024 — Cromo: artes aprovadas com Moldura A orgânica.
    if (current.z === 24 && document.body.dataset.folhetoPiloto === 'cromo') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: o cromo é utilizado em revestimentos e ligas, incluindo aço inoxidável, conferindo resistência à corrosão a diversas peças e utensílios.',
        'Da origem à obtenção: a cromita é extraída e beneficiada; o processamento metalúrgico pode produzir ferrocromo, utilizado na fabricação de aços inoxidáveis.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src =
          '../../assets/folhetos/cenas/024-0' + (i + 1) + '.webp?fit=cr024-sem-nome-dimensoes-v3';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth > 0) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    // PILOTO 023 — Vanádio: artes aprovadas com Moldura A orgânica.
    if (current.z === 23 && document.body.dataset.folhetoPiloto === 'vanadio') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: o vanádio é usado em ligas metálicas, especialmente aços para ferramentas, molas e peças que exigem maior resistência.',
        'Da origem à obtenção: o vanádio pode ser recuperado de minérios e de escórias siderúrgicas e processado para obtenção de ferrovanádio utilizado na produção de aços.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src = '../../assets/folhetos/cenas/023-0' + (i + 1) + '.webp?fit=v023-moldura-a-v1';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth > 0) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    // PILOTO 022 — Titânio: artes aprovadas com Moldura A orgânica.
    if (current.z === 22 && document.body.dataset.folhetoPiloto === 'titanio') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: titânio metálico em implantes e componentes resistentes à corrosão; dióxido de titânio TiO2 em pigmentos brancos.',
        'Da origem à obtenção: ilmenita e rutilo são extraídos, beneficiados e processados para produzir dióxido de titânio TiO2 destinado a pigmentos.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src = '../../assets/folhetos/cenas/022-0' + (i + 1) + '.webp?fit=ti022-moldura-a-v1';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth > 0) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    // PILOTO 021 — Escândio: quadros aprovados com Moldura A — Xilogravura orgânica.
    if (current.z === 21 && document.body.dataset.folhetoPiloto === 'escandio') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: pequenas adições de escândio a ligas de alumínio podem produzir componentes leves e resistentes em bicicletas e equipamentos especializados.',
        'Da origem à obtenção: o escândio pode ser recuperado como subproduto mineral; purifica-se até obter óxido Sc2O3 e, por redução posterior, escândio metálico.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src = '../../assets/folhetos/cenas/021-0' + (i + 1) + '.webp?fit=sc021-moldura-a-v1';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth > 0) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    // PILOTO 020 — Cálcio: quadros aprovados, molduras integrais, sem margens adicionais.
    if (current.z === 20 && document.body.dataset.folhetoPiloto === 'calcio') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: o cálcio, presente em alimentos como laticínios, verduras e feijões, participa da formação de ossos e dentes e de funções neuromusculares.',
        'Da origem à obtenção: compostos de cálcio presentes em calcário, mármore e dolomita são extraídos e processados para produzir cal, cimento e corretivos do solo.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src =
          '../../assets/folhetos/cenas/020-0' + (i + 1) + '.webp?fit=ca020-aprovado-integral-v1';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth > 0) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    // PILOTO 019 — Potássio: quadros 01 e 02 aprovados, integrais e sem margens extras.
    if (current.z === 19 && document.body.dataset.folhetoPiloto === 'potassio') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: o potássio aparece como íons K+ nos seres vivos e em alimentos; compostos potássicos são utilizados em fertilizantes.',
        'Da origem à obtenção: minerais como silvita e carnalita fornecem sais de potássio, obtidos por mineração e processamento industrial para uso em fertilizantes.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src =
          '../../assets/folhetos/cenas/019-0' + (i + 1) + '.webp?fit=k019-quadro-integral-v1';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth > 0) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    // PILOTO 018 — Argônio: quadros 01 e 02 aprovados, arte integral sem margem extra.
    if (current.z === 18 && document.body.dataset.folhetoPiloto === 'argonio') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: o argônio, gás nobre pouco reativo, é utilizado como gás de proteção na soldagem e também em algumas lâmpadas e janelas de vidro duplo.',
        'Da origem à obtenção: presente em cerca de 0,93% do ar atmosférico, o argônio é obtido industrialmente por separação criogênica do ar.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src = '../../assets/folhetos/cenas/018-0' + (i + 1) + '.webp?fit=ar018-integral-v1';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth > 0) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    // PILOTO 017 — Cloro: quadros 01 e 02 aprovados em artes independentes.
    if (current.z === 17 && document.body.dataset.folhetoPiloto === 'cloro') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: o tratamento de água e produtos como água sanitária utilizam compostos de cloro para reduzir microrganismos; produtos domésticos não contêm gás cloro livre.',
        'Da origem à obtenção: a eletrólise de uma solução aquosa de cloreto de sódio produz cloro, hidrogênio e hidróxido de sódio em processo industrial.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src =
          '../../assets/folhetos/cenas/017-0' +
          (i + 1) +
          '.webp?fit=cl017-preenchimento-integral-v2';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth > 0) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    // PILOTO 016 — Enxofre: quadros 01 e 02 aprovados em vinhetas integrais.
    if (current.z === 16 && document.body.dataset.folhetoPiloto === 'enxofre') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: o enxofre é empregado na vulcanização da borracha, melhorando resistência e elasticidade, e na produção industrial de ácido sulfúrico.',
        'Da origem à obtenção: o sulfeto de hidrogênio presente no processamento de petróleo e gás natural é convertido em enxofre elementar pelo processo Claus.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src = '../../assets/folhetos/cenas/016-0' + (i + 1) + '.webp?fit=s016-aprovado-v1';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth > 0) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    // PILOTO 015 — Fósforo: quadros aprovados separadamente, arte original integral.
    if (current.z === 15 && document.body.dataset.folhetoPiloto === 'fosforo') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: fósforo vermelho na faixa de atrito de caixas de fósforos de segurança; compostos fosfatados em fertilizantes e organismos vivos.',
        'Da origem à obtenção: rochas fosfatadas como apatita são processadas para produzir ácido fosfórico e fosfatos utilizados em fertilizantes e outros materiais.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src = '../../assets/folhetos/cenas/015-0' + (i + 1) + '.webp?fit=p015-aprovado-v1';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth > 0) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    // PILOTO 014 — Silício: quadros 01 e 02 aprovados; arte original integral e texto sem duplicação.
    if (current.z === 14 && document.body.dataset.folhetoPiloto === 'silicio') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: o silício purificado é utilizado em microchips e células solares; vidros e cerâmicas podem conter compostos como sílica e silicatos, que não são silício elementar.',
        'Da origem à obtenção: a sílica, SiO2, presente no quartzo, é reduzida com carbono em forno elétrico para produzir silício metalúrgico, que pode ser posteriormente purificado para aplicações eletrônicas.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src = '../../assets/folhetos/cenas/014-0' + (i + 1) + '.svg?fit=si014-sem-fundo-v3';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth > 0) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    // PILOTO 005 — Boro: quadros 01 e 02 aprovados; arte original integral e texto sem duplicação.
    if (current.z === 5 && document.body.dataset.folhetoPiloto === 'boro') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: compostos de boro são usados em vidros especiais e o boro-10 tem aplicações em absorção de nêutrons.',
        'Da origem à obtenção: boratos de depósitos evaporíticos, com posterior processamento para obtenção de boro elementar.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src =
          '../../assets/folhetos/cenas/005-0' + (i + 1) + '.webp?fit=b005-arte-aprovada-v1';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth > 0) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    // PILOTO 003 — Lítio: os dois quadrinhos são artes editoriais completas.
    // Não sobrepor numerador, título ou legenda HTML; preservá-los apenas em
    // texto acessível. Nenhuma outra ficha é modificada por esta experiência.
    if (current.z === 3 && document.body.dataset.folhetoPiloto === 'litio') {
      sheet.dataset.printPhase = 'piloto-quadros-integrais';
      const captions = [
        'No cotidiano: o lítio é usado em baterias recarregáveis de celulares, notebooks, ferramentas elétricas e veículos elétricos.',
        'Da origem à obtenção: é obtido principalmente de minerais presentes em salmouras e rochas, como o espodumênio, em minas a céu aberto e em depósitos de salmouras.',
      ];
      for (const [i, slot] of [...sheet.querySelectorAll('.ep-print-story-art')].entries()) {
        const panel = slot.closest('.ep-print-story');
        panel.setAttribute('aria-label', captions[i]);
        const figure = document.createElement('img');
        figure.className = 'ep-print-approved-art';
        figure.alt = '';
        figure.loading = 'eager';
        figure.decoding = 'sync';
        figure.src = '../../assets/folhetos/cenas/003-0' + (i + 1) + '.webp?fit=full-border-v2';
        figure.addEventListener(
          'load',
          () => {
            if (figure.naturalWidth > 0) {
              slot.replaceChildren(figure);
              panel.dataset.sceneReady = 'true';
            }
          },
          { once: true },
        );
        figure.addEventListener(
          'error',
          () => {
            panel.dataset.sceneError = 'true';
          },
          { once: true },
        );
      }
    }
    document.body.append(sheet);
    return sheet;
  }
  const printSheet = makePrintSheet();
  // A folha é produzida ao carregar a ficha, inclusive para Ctrl+P e PDF.
  // Não se alteram os estados de leitura, os detalhes ou as unidades da tela.
  $('print-element').addEventListener('click', () => {
    if (!printSheet.isConnected) document.body.append(printSheet);
    window.print();
  });

  if ('IntersectionObserver' in window) {
    const sectionLinks = [...document.querySelectorAll('.ep-chapters a[href^="#"]')];
    const visible = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => visible.set(entry.target.id, entry));
        const first = [...visible.values()]
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (first)
          sectionLinks.forEach((link) => {
            if (link.getAttribute('href') === '#' + first.target.id)
              link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
          });
      },
      { rootMargin: '-8% 0px -55% 0px', threshold: 0 },
    );
    document.querySelectorAll('.ep-section').forEach((section) => observer.observe(section));
  }
  updateValues();
  showEnhanced();
})();




/* Seção 05: percursos editoriais de obtenção. Os esquemas são conceituais;
 * conservam a descrição original e distinguem substâncias, compostos,
 * produtos intermediários, separação física e pesquisa nuclear. */
(() => {
  'use strict';
  const node = document.querySelector('#element-data');
  const section = document.querySelector('#obtencao');
  const original = section?.querySelector(':scope > .ep-context');
  if (!node || !section || !original || section.querySelector('.origin-editorial')) return;
  let element;
  try { element = JSON.parse(node.textContent); } catch { return; }
  // ORIGIN_ROUTES_START
  const allRoutes = {
    "1": [["methane","Metano","+ vapor de água","Reforma a vapor","Rota industrial","diatomic","","H₂","CH₄ + H₂O → CO + 3H₂"],["water","Água","H₂O","Eletrólise","Energia elétrica","diatomic","","H₂","2H₂O → 2H₂ + O₂"]],
    "2": [["gas","Gás natural","mistura gasosa","Separação e purificação","Separação física","atom","","He","Hélio acumulado em reservatórios subterrâneos"]],
    "3": [["brine","Salmoura","sais de lítio","Concentração e precipitação","Separação de sais","compound","Compostos de lítio","","Salmoura → concentrado → sais de lítio"],["mineral","Espodumênio","LiAlSi₂O₆","Lixiviação","Extração química","compound","Compostos de lítio","","Minério → concentrado → compostos"]],
    "4": [["minerals","Berilo","mineral de Be","Separação e redução","Processamento mineral","metal","","Be","Mineral → compostos de berílio → metal"]],
    "5": [["minerals","Bórax e kernita","boratos","Redução","Transformação química","solid","","B","Boratos → óxido de boro → boro"]],
    "6": [["carbon","Grafite e diamante","C natural","Extração e seleção","Processamento mineral","carbon","Carbono natural","C","Grafite e diamante são formas distintas do carbono"],["solid","Materiais carbonáceos","","Produção industrial","Rotas variadas","carbon","Materiais de carbono","C","Negro de fumo, grafite e diamante sintético"]],
    "7": [["air","Ar atmosférico","mistura gasosa","Destilação fracionada","Separação física","diatomic","","N₂","Ar → liquefação → separação do nitrogênio"]],
    "8": [["air","Ar atmosférico","mistura gasosa","Destilação fracionada","Separação física","diatomic","","O₂","Ar → liquefação → separação do oxigênio"],["water","Água","H₂O","Eletrólise","Energia elétrica","diatomic","","O₂","2H₂O → 2H₂ + O₂"]],
    "9": [["compound","Fluoreto de hidrogênio","HF","Eletrólise","Rota industrial","diatomic","","F₂","Flúor produzido por transformação eletroquímica"]],
    "10": [["air","Ar atmosférico","mistura gasosa","Destilação e purificação","Separação física","atom","","Ne","Ar líquido → mistura enriquecida → neônio"]],
    "11": [["compound","Cloreto de sódio","NaCl","Eletrólise","Sal fundido","metal","","Na","2NaCl → 2Na + Cl₂"]],
    "12": [["compound","Cloreto de magnésio","MgCl₂","Eletrólise","Sal fundido","metal","","Mg","MgCl₂ → Mg + Cl₂"],["mineral","Óxido de magnésio","MgO","Redução","Rota térmica","metal","","Mg","Redução de compostos de magnésio"]],
    "13": [["mineral","Bauxita","minério de Al","Processo Bayer","Obtenção de alumina","compound","Alumina","Al₂O₃","Bauxita → alumina"],["compound","Alumina","Al₂O₃","Hall–Héroult","Eletrólise","metal","","Al","Alumina dissolvida em criolita → alumínio"]],
    "14": [["mineral","Sílica","SiO₂","Redução","Rota térmica","solid","","Si","Sílica → silício metalúrgico"],["compound","Compostos de silício","","Purificação","Refino","solid","Silício ultrapuro","Si","Produção para aplicações eletrônicas"]],
    "15": [["mineral","Fosfato de cálcio","Ca₃(PO₄)₂","Redução","Forno elétrico","solid","Fósforo","P₄","Fosfatos → fósforo molecular"]],
    "16": [["mineral","Enxofre nativo","S","Extração","Fusão e recuperação","solid","","S","Enxofre presente em depósitos naturais"],["gas","Petróleo e gás","compostos de enxofre","Dessulfurização","Processo Claus","solid","","S","Recuperação do enxofre de correntes industriais"]],
    "17": [["brine","Salmoura","NaCl em água","Eletrólise","Cloro-álcali","diatomic","","Cl₂","2NaCl + 2H₂O → Cl₂ + H₂ + 2NaOH"]],
    "18": [["air","Ar atmosférico","mistura gasosa","Destilação fracionada","Separação física","atom","","Ar","Ar líquido → separação e purificação"]],
    "19": [["compound","Cloreto de potássio","KCl","Redução e destilação","Rota térmica","metal","","K","Composto de potássio → metal separado"]],
    "20": [["compound","Cloreto de cálcio","CaCl₂","Eletrólise","Sal fundido","metal","","Ca","CaCl₂ → Ca + Cl₂"]],
    "21": [["residue","Resíduos de refino","terras raras e titânio","Separação e redução","Recuperação química","metal","","Sc","Recuperação de compostos → escândio metálico"]],
    "22": [["mineral","Rutilo","TiO₂","Processo Kroll","Cloração e redução","metal","","Ti","Rutilo → cloreto de titânio → titânio"]],
    "23": [["residue","Escória vanadífera","compostos de V","Redução","Recuperação química","metal","","V","Concentrado de vanádio → metal"]],
    "24": [["mineral","Cromita","FeCr₂O₄","Redução","Processamento mineral","metal","","Cr","Cromita → cromo; purificação conforme o uso"]],
    "25": [["mineral","Pirolusita","MnO₂","Redução","Transformação química","metal","","Mn","Minério → manganês metálico"],["compound","Sulfato de manganês","MnSO₄","Eletrólise","Rota eletroquímica","metal","","Mn","Manganês eletrolítico de alta pureza"]],
    "26": [["mineral","Hematita ou magnetita","Fe₂O₃ / Fe₃O₄","Redução","Alto-forno","metal","Ferro-gusa","liga rica em Fe","Minério → ferro-gusa → aço"]],
    "27": [["residue","Concentrados de Cu e Ni","compostos de Co","Extração seletiva","Recuperação química","compound","Compostos de cobalto","","Refino de outros metais → recuperação de Co"]],
    "28": [["mineral","Lateritas","minérios de Ni","Lixiviação","Extração química","compound","Compostos de níquel","","Minérios oxidados → solução enriquecida"],["mineral","Sulfetos","pentlandita","Fusão e refino","Processamento mineral","metal","","Ni","Concentrado de sulfetos → níquel refinado"]],
    "29": [["mineral","Calcopirita","CuFeS₂","Fusão e refino","Processamento mineral","metal","","Cu","Concentração → fundição → refino eletrolítico"],["mineral","Minérios oxidados","compostos de Cu","Lixiviação e eletrólise","Rota hidrometalúrgica","metal","","Cu","Solução enriquecida → cobre recuperado"]],
    "30": [["mineral","Esfalerita","ZnS","Tostação e eletrólise","Rota industrial","metal","","Zn","ZnS → ZnO → compostos em solução → Zn"]],
    "31": [["residue","Licor do processo Bayer","contém Ga","Extração e eletrólise","Recuperação química","metal","","Ga","Subproduto do processamento da bauxita"]],
    "32": [["residue","Resíduos do zinco e carvão","compostos de Ge","Purificação e redução","Recuperação química","solid","","Ge","Resíduos → óxido de germânio → germânio"]],
    "33": [["residue","Sulfetos arsenicais","compostos de As","Recuperação e redução","Transformação química","solid","","As","Sulfetos → óxido de arsênio → arsênio"]],
    "34": [["residue","Lama anódica","refino do cobre","Separação e redução","Recuperação química","solid","","Se","Resíduo do refino → selênio"]],
    "35": [["brine","Salmouras","íons brometo","Oxidação e separação","Transformação química","liquid","","Br₂","2Br⁻ + Cl₂ → Br₂ + 2Cl⁻"]],
    "36": [["air","Ar atmosférico","mistura gasosa","Destilação e purificação","Separação física","atom","","Kr","Ar líquido → fração de gases raros → criptônio"]],
    "37": [["mineral","Lepidolita e polucita","compostos de Rb","Separação e redução","Recuperação química","metal","","Rb","Subproduto do processamento de Li e Cs"]],
    "38": [["mineral","Celestita","SrSO₄","Conversão e redução","Processamento mineral","metal","","Sr","Sulfato → compostos de estrôncio → metal"]],
    "39": [["minerals","Concentrado de terras raras","bastnasita e xenotímio","Extração e redução","Separação química","metal","","Y","Concentrado → composto de ítrio → metal"]],
    "40": [["mineral","Zircão","ZrSiO₄","Processo Kroll","Cloração e redução","metal","","Zr","Mineral → cloreto de zircônio → metal"]],
    "41": [["mineral","Pirocloro","minério de Nb","Concentração e redução","Processamento mineral","metal","Ferronióbio","liga Fe–Nb","Principal produto comercial do nióbio"]],
    "42": [["mineral","Molibdenita","MoS₂","Tostação e redução","Transformação química","metal","","Mo","MoS₂ → MoO₃ → Mo"]],
    "43": [["research","Materiais de pesquisa","","Transformações nucleares","Pesquisa e medicina","isotope","Isótopos de tecnécio","Tc","Separação em instalações especializadas"]],
    "44": [["residue","Concentrado de platinoides","contém Ru","Separação e redução","Refino químico","metal","","Ru","Subproduto do refino dos metais do grupo da platina"]],
    "45": [["residue","Resíduos de refino","contêm Rh","Extração e redução","Refino químico","metal","","Rh","Resíduo → composto de ródio → metal"]],
    "46": [["residue","Concentrados de Pt e Ni","contêm Pd","Separação seletiva","Refino químico","compound","Compostos de paládio","","Recuperação do paládio durante o refino"]],
    "47": [["residue","Lama anódica","refino do cobre","Recuperação e refino","Separação química","metal","","Ag","Prata recuperada como subproduto"]],
    "48": [["residue","Pó de tostação do zinco","compostos de Cd","Recuperação e eletrólise","Refino químico","metal","","Cd","Subproduto do refino do zinco"]],
    "49": [["residue","Resíduos do zinco","compostos de In","Extração e eletrólise","Recuperação química","metal","","In","Resíduo → composto de índio → metal"]],
    "50": [["mineral","Cassiterita","SnO₂","Redução e refino","Rota térmica","metal","","Sn","Cassiterita → estanho fundido → estanho refinado"]],
    "51": [["mineral","Estibina","Sb₂S₃","Tostação e redução","Transformação química","solid","","Sb","Sulfeto → óxido → antimônio"]],
    "52": [["residue","Lama anódica","refino do cobre","Extração e redução","Recuperação química","solid","","Te","Resíduo → dióxido de telúrio → telúrio"]],
    "53": [["brine","Salmouras e depósitos","compostos de iodo","Oxidação e recuperação","Transformação química","diatomic","","I₂","Concentrados de iodo → iodo"]],
    "54": [["air","Ar atmosférico","mistura gasosa","Destilação e purificação","Separação física","atom","","Xe","Ar líquido → fração de gases raros → xenônio"]],
    "55": [["mineral","Polucita","mineral de Cs","Separação e redução","Processamento mineral","metal","","Cs","Mineral → cloreto de césio → metal"]],
    "56": [["mineral","Barita","BaSO₄","Conversão e eletrólise","Transformação química","metal","","Ba","Barita → compostos de bário → metal"]],
    "57": [["minerals","Bastnasita e monazita","terras raras","Separação e eletrólise","Extração química","metal","","La","Concentrado → compostos de lantânio → metal"]],
    "58": [["mineral","Bastnasita","terras raras","Separação seletiva","Oxidação e precipitação","compound","Compostos de cério","","Separação dos compostos de Ce das outras terras raras"]],
    "59": [["minerals","Concentrado de terras raras","contém Pr","Extração e redução","Separação química","metal","","Pr","Concentrado → fluoreto de praseodímio → metal"]],
    "60": [["minerals","Bastnasita e monazita","terras raras","Extração e eletrólise","Separação química","metal","","Nd","Concentrado → compostos de neodímio → metal"]],
    "61": [["research","Materiais de pesquisa","","Transformações nucleares","Pesquisa nuclear","isotope","Isótopos de promécio","Pm","Produção e isolamento em instalações especializadas"]],
    "62": [["minerals","Bastnasita e monazita","terras raras","Extração e redução","Separação química","metal","","Sm","Concentrado → compostos de samário → metal"]],
    "63": [["compound","Mistura de terras raras","compostos de Eu","Redução e precipitação","Separação seletiva","compound","Compostos de európio","EuSO₄","Aproveitamento do estado de oxidação +2"]],
    "64": [["minerals","Concentrado de terras raras","compostos de Gd","Extração e redução","Separação química","metal","","Gd","Concentrado → fluoreto de gadolínio → metal"]],
    "65": [["minerals","Bastnasita e xenotímio","terras raras pesadas","Extração seletiva","Separação química","compound","Compostos de térbio","","Purificação da fração rica em Tb"]],
    "66": [["minerals","Xenotímio e bastnasita","terras raras pesadas","Extração em cascata","Separação química","compound","Compostos de disprósio","","Separação das terras raras quimicamente semelhantes"]],
    "67": [["compound","Concentrado de terras raras","contém Ho","Extração e redução","Separação química","metal","","Ho","Concentrado → fluoreto de hólmio → metal"]],
    "68": [["minerals","Xenotímio","terras raras pesadas","Extração e redução","Separação química","metal","","Er","Concentrado → compostos de érbio → metal"]],
    "69": [["minerals","Xenotímio e euxenita","terras raras pesadas","Extração e redução","Separação química","metal","","Tm","Concentrado → fluoreto de túlio → metal"]],
    "70": [["compound","Concentrado de terras raras","contém Yb","Extração e redução","Separação química","metal","","Yb","Concentrado → fluoreto de itérbio → metal"]],
    "71": [["minerals","Xenotímio","terras raras pesadas","Extração e redução","Separação química","metal","","Lu","Concentrado → fluoreto de lutécio → metal"]],
    "72": [["mineral","Minerais de zircônio","contêm Hf","Separação e redução","Refino químico","metal","","Hf","Separação do zircônio → composto de háfnio → metal"]],
    "73": [["mineral","Columbita-tantalita","coltan","Extração e redução","Processamento mineral","metal","","Ta","Separação do nióbio → composto de tântalo → metal"]],
    "74": [["mineral","Scheelita e volframita","CaWO₄ / (Fe,Mn)WO₄","Conversão e redução","Transformação química","metal","","W","Minério → WO₃ → tungstênio"]],
    "75": [["residue","Molibdenita processada","compostos de Re","Recuperação seletiva","Transformação química","compound","Perrenato de amônio","NH₄ReO₄","Subproduto da tostação da molibdenita"]],
    "76": [["residue","Concentrado de platinoides","contém Os","Separação e redução","Refino químico","metal","","Os","Concentrado → composto de ósmio → metal"]],
    "77": [["residue","Concentrado de platinoides","contém Ir","Separação e redução","Refino químico","metal","","Ir","Concentrado → composto de irídio → metal"]],
    "78": [["minerals","Concentrado de platinoides","contém Pt","Dissolução e precipitação","Refino químico","compound","Compostos de platina","","Separação seletiva dos metais associados"]],
    "79": [["mineral","Ouro nativo","Au","Extração e recuperação","Processamento mineral","metal","","Au","Minério → ouro recuperado e refinado"]],
    "80": [["mineral","Cinábrio","HgS","Tostação e condensação","Transformação química","liquid","","Hg","HgS + O₂ → Hg + SO₂"]],
    "81": [["residue","Poeiras de tostação","compostos de Tl","Separação e redução","Recuperação química","metal","","Tl","Subproduto do processamento de sulfetos"]],
    "82": [["mineral","Galena","PbS","Tostação e redução","Processamento mineral","metal","","Pb","PbS → PbO → Pb"]],
    "83": [["residue","Resíduos de chumbo e cobre","compostos de Bi","Recuperação e redução","Refino químico","metal","","Bi","Subproduto do refino → bismuto metálico"]],
    "84": [["decay","Cadeias radioativas","ocorrência natural","Decaimento","Transformação nuclear","isotope","Isótopos de polônio","Po","Ocorrência em traços; pesquisa em instalações especializadas"]],
    "85": [["research","Instalações de pesquisa","","Produção e identificação","Pesquisa nuclear","isotope","Átomos de astato","At","Presença natural transitória; quantidades extremamente pequenas"]],
    "86": [["decay","Minerais e rochas","cadeias radioativas","Decaimento","Transformação nuclear","atom","","Rn","Gás que pode migrar do solo para o ar"]],
    "87": [["decay","Cadeias radioativas","traços naturais","Decaimento","Transformação nuclear","isotope","Átomos de frâncio","Fr","Isótopos de curta duração"]],
    "88": [["decay","Minerais de urânio","cadeias radioativas","Decaimento e separação","Contexto especializado","isotope","Isótopos de rádio","Ra","Ocorrência em pequenas quantidades"]],
    "89": [["decay","Minerais de urânio","traços naturais","Ocorrência e separação","Contexto especializado","isotope","Isótopos de actínio","Ac","Também estudado em instalações de pesquisa"]],
    "90": [["mineral","Monazita","mineral com Th","Separação química","Processamento mineral","compound","Compostos de tório","","Concentrado → compostos de tório"]],
    "91": [["decay","Minerais de urânio","traços naturais","Separação","Contexto especializado","isotope","Isótopos de protactínio","Pa","Ocorrência em quantidades muito pequenas"]],
    "92": [["mineral","Uraninita","mineral com U","Processamento mineral","Concentração química","compound","Compostos de urânio","","Concentrado mineral; etapas posteriores dependem da aplicação"]],
    "93": [["research","Pesquisa nuclear","","Transformações nucleares","Contexto especializado","isotope","Isótopos de netúnio","Np","Produção e estudo em instalações especializadas"]],
    "94": [["research","Pesquisa nuclear","","Transformações nucleares","Contexto especializado","isotope","Isótopos de plutônio","Pu","Produção e estudo em instalações especializadas"]],
    "95": [["research","Pesquisa nuclear","","Transformações nucleares","Contexto especializado","isotope","Isótopos de amerício","Am","Formação e estudo em instalações especializadas"]],
    "96": [["research","Pesquisa nuclear","","Transformações nucleares","Contexto especializado","isotope","Isótopos de cúrio","Cm","Pesquisa com quantidades limitadas"]],
    "97": [["research","Pesquisa nuclear","","Transformações nucleares","Contexto especializado","isotope","Isótopos de berquélio","Bk","Pesquisa com quantidades limitadas"]],
    "98": [["research","Pesquisa nuclear","","Transformações nucleares","Contexto especializado","isotope","Isótopos de califórnio","Cf","Pesquisa com quantidades limitadas"]],
    "99": [["research","Pesquisa nuclear","","Transformações nucleares","Contexto especializado","isotope","Isótopos de einstênio","Es","Pesquisa com quantidades limitadas"]],
    "100": [["research","Pesquisa nuclear","","Transformações nucleares","Contexto especializado","isotope","Isótopos de férmio","Fm","Pesquisa com quantidades limitadas"]],
    "101": [["research","Pesquisa em aceleradores","","Síntese e identificação","Pesquisa nuclear","isotope","Átomos de mendelévio","Md","Identificação por sinais de decaimento"]],
    "102": [["research","Pesquisa em aceleradores","","Síntese e identificação","Pesquisa nuclear","isotope","Átomos de nobélio","No","Identificação por sinais de decaimento"]],
    "103": [["research","Pesquisa em aceleradores","","Síntese e identificação","Pesquisa nuclear","isotope","Átomos de laurêncio","Lr","Identificação por sinais de decaimento"]],
    "104": [["research","Pesquisa em aceleradores","","Síntese e identificação","Pesquisa nuclear","isotope","Átomos de rutherfórdio","Rf","Identificação por sinais de decaimento"]],
    "105": [["research","Pesquisa em aceleradores","","Síntese e identificação","Pesquisa nuclear","isotope","Átomos de dúbnio","Db","Identificação por sinais de decaimento"]],
    "106": [["research","Pesquisa em aceleradores","","Síntese e identificação","Pesquisa nuclear","isotope","Átomos de seabórgio","Sg","Identificação por sinais de decaimento"]],
    "107": [["research","Pesquisa em aceleradores","","Síntese e identificação","Pesquisa nuclear","isotope","Átomos de bóhrio","Bh","Identificação por sinais de decaimento"]],
    "108": [["research","Pesquisa em aceleradores","","Síntese e identificação","Pesquisa nuclear","isotope","Átomos de hássio","Hs","Identificação por sinais de decaimento"]],
    "109": [["research","Pesquisa em aceleradores","","Síntese e identificação","Pesquisa nuclear","isotope","Átomos de meitnério","Mt","Identificação por sinais de decaimento"]],
    "110": [["research","Pesquisa em aceleradores","","Síntese e identificação","Pesquisa nuclear","isotope","Átomos de darmstádtio","Ds","Identificação por sinais de decaimento"]],
    "111": [["research","Pesquisa em aceleradores","","Síntese e identificação","Pesquisa nuclear","isotope","Átomos de roentgênio","Rg","Identificação por sinais de decaimento"]],
    "112": [["research","Pesquisa em aceleradores","","Síntese e identificação","Pesquisa nuclear","isotope","Átomos de copernício","Cn","Identificação por sinais de decaimento"]],
    "113": [["research","Pesquisa em aceleradores","","Síntese e identificação","Pesquisa nuclear","isotope","Átomos de nihônio","Nh","Identificação por sinais de decaimento"]],
    "114": [["research","Pesquisa em aceleradores","","Síntese e identificação","Pesquisa nuclear","isotope","Átomos de fleróvio","Fl","Identificação por sinais de decaimento"]],
    "115": [["research","Pesquisa em aceleradores","","Síntese e identificação","Pesquisa nuclear","isotope","Átomos de moscóvio","Mc","Identificação por sinais de decaimento"]],
    "116": [["research","Pesquisa em aceleradores","","Síntese e identificação","Pesquisa nuclear","isotope","Átomos de livermório","Lv","Identificação por sinais de decaimento"]],
    "117": [["research","Pesquisa em aceleradores","","Síntese e identificação","Pesquisa nuclear","isotope","Átomos de tenessino","Ts","Identificação por sinais de decaimento"]],
    "118": [["research","Pesquisa em aceleradores","","Síntese e identificação","Pesquisa nuclear","isotope","Átomos de oganessônio","Og","Identificação por sinais de decaimento"]]
  };
  // ORIGIN_ROUTES_END
  const routes = allRoutes[element.z];
  if (!routes?.length) return;

  const ink = 'var(--ink)';
  const cream = '#f8ebce';
  const dark = '#26343c';
  const label = (str, x, y, size = 12, color = dark) =>
    '<text x="' + x + '" y="' + y + '" fill="' + color +
    '" font-family="Georgia,serif" text-anchor="middle" font-size="' + size +
    '" font-weight="700">' + escape(str) + '</text>';
  const escape = (v) => String(v ?? '').replace(/[&<>"']/g, c =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  const svg = (content) => '<svg viewBox="0 0 130 90" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">' + content + '</svg>';
  const path = (d, fill = 'none', stroke = ink, sw = 2) =>
    '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw +
    '" stroke-linejoin="round" stroke-linecap="round"/>';
  const circle = (x,y,r,fill,stroke = ink,sw=2) =>
    '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill +
    '" stroke="' + stroke + '" stroke-width="' + sw + '"/>';
  const seed = s => [...s].reduce((a,c) => (Math.imul(a,31) + c.charCodeAt(0)) >>> 0, 99);
  const colors = [
    ['#deb57c','#ab754b','#f1d9a9'],
    ['#a9b5ac','#687e76','#d9e1cc'],
    ['#9aa9bd','#60758e','#d0dce2'],
    ['#cf987a','#895b50','#efccb0'],
    ['#d6c580','#96955d','#f2e5af'],
    ['#a1aaa4','#636f70','#d4d8cc'],
  ];
  const palette = s => {
    if (/bauxita|hematita|cinábrio/i.test(s)) return ['#b88768','#844a43','#e0b1a0'];
    if (/calcopirita|pirita/i.test(s)) return ['#c7ad65','#897340','#f2d894'];
    if (/galena|molibdenita|magnetita/i.test(s)) return ['#88959e','#566570','#c4cdd0'];
    if (/ouro/i.test(s)) return ['#d2a24f','#a27532','#f2d690'];
    if (/cobre/i.test(s)) return ['#c88864','#91553e','#e7b49a'];
    if (/enxofre/i.test(s)) return ['#e2c75d','#ac973d','#f2e6a1'];
    if (/bromo/i.test(s)) return ['#a66046','#713d30','#d39668'];
    if (/mercúrio/i.test(s)) return ['#9daeb6','#637780','#e1eaeb'];
    return colors[seed(s)%colors.length];
  };
  function rock(s, multiple = false) {
    const [light,shadow,highlight]=palette(s);
    const variant=seed(s)%3;
    const a=variant===1 ?
      path('M14 64 23 37 49 18 81 24 111 43 114 68 86 79 40 76Z',light)+
      path('M23 37 53 47 49 18 81 24 111 43Z',highlight)+path('M53 47 40 76 14 64 23 37Z',shadow)+
      path('M53 47 86 79 114 68 111 43Z',light)+path('M53 47 86 79 M71 47l11-8 M30 60l12-6','none',ink,1.1) :
      variant===2 ?
      path('M14 70 30 34 45 18 67 30 89 18 110 44 117 67 96 80 39 78Z',light)+
      path('M30 34 51 48 45 18 67 30 89 18 80 49Z',highlight)+path('M30 34 51 48 39 78 14 70Z',shadow)+
      path('M51 48 80 49 96 80 39 78Z',light)+path('M80 49 89 18 110 44 117 67 96 80Z',shadow)+
      path('M51 48 39 78 M65 58l12-4 M23 65l13-6','none',ink,1.1) :
      path('M17 65 32 28 63 16 91 29 113 64 92 77 44 80Z',light) +
      path('M32 28 53 53 44 80 17 65Z',shadow) + path('M63 16 53 53 91 29Z',highlight) +
      path('M53 53 92 77 113 64 91 29Z',light) +
      path('M53 53 44 80 M53 53 113 64 M27 59l13-7 M69 36l14-7', 'none', ink,1.1);
    return multiple ? '<g transform="translate(-1 9) scale(.67)">'+a+'</g><g transform="translate(52 21) scale(.66)">'+a+'</g>' : a;
  }
  function icon(type, title, formula) {
    const [light,shadow,highlight]=palette(title);
    const tag= (x=65,y=55,size=16) => label(formula || element.symbol,x,y,size);
    let art;
    switch(type) {
      case 'water':
        return '<img src="../../assets/colecao/arte-001.webp" alt="" width="130" height="90" decoding="async">';
      case 'methane':
        art=path('M65 43 28 13 M65 43 104 13 M65 43 28 77 M65 43 104 77','none',ink,2.4)+
          circle(65,44,17,'#d59155')+circle(28,13,11,cream)+circle(104,13,11,cream)+circle(28,77,11,cream)+circle(104,77,11,cream)+
          label('C',65,49,15)+[ [28,17],[104,17],[28,81],[104,81] ].map(([x,y])=>label('H',x,y,10)).join('');
        break;
      case 'diatomic': {
        const sym=element.symbol, doubleBond = sym==='O', tripleBond = sym==='N';
        art=path(doubleBond?'M39 40H89 M39 49H89':tripleBond?'M39 36H89 M39 45H89 M39 54H89':'M39 45H89','none',ink,3.4)+
          circle(40,45,21,cream)+circle(88,45,21,cream)+label(sym,40,51,17)+label(sym,88,51,17)+
          path('M29 32q5-6 12-6 M77 32q5-6 12-6','none','#bba47d',2);
        break;
      }
      case 'atom':
        art=circle(65,45,30,cream)+circle(65,45,36,'none',ink,1)+tag(65,53,22)+path('M40 31q7-10 16-11','none','#bba47d',2);
        break;
      case 'isotope':
        art=circle(65,45,26,cream)+circle(65,45,35,'none',ink,1.2)+
          path('M65 4V13 M65 77V86 M24 45H33 M97 45H106','none',ink,1.3)+
          label(element.symbol,65,45,21)+label('Z = '+element.z,65,59,10);
        break;
      case 'mineral': art=rock(title); break;
      case 'minerals': art=rock(title,true); break;
      case 'metal':
        art=path('M22 60 38 26 100 26 114 60 91 77 13 77Z',light)+
          path('M22 60 91 60 114 60 91 77 13 77Z',shadow)+path('M38 26 100 26 91 60 22 60Z',highlight)+
          path('M100 26 114 60 91 60Z',shadow)+
          path('M36 49l5-13 M42 51l6-15 M25 66h56','none',ink,1)+label(title==='Ferro-gusa'?'Fe–C':formula && formula.length<=8 ? formula : element.symbol,66,49,17);
        break;
      case 'solid':
        art=path('M22 68 31 31 65 16 98 31 109 68 66 79Z',light)+path('M31 31 66 46 65 16Z',highlight)+
          path('M66 46 98 31 109 68 66 79Z',shadow)+path('M31 31 66 46 66 79 22 68Z',light)+
          label(element.symbol,60,61,19);
        break;
      case 'carbon':
        art=path('M9 63 47 51 65 59 31 73Z','#7f8580')+path('M9 54 47 42 65 50 31 64Z','#a5aca4')+
          path('M9 44 47 32 65 40 31 54Z','#626a68')+
          path('M70 32 85 14 107 14 124 32 97 69Z','#afd3e4')+
          path('M70 32H124 M85 14 88 32 97 69 107 32 107 14 M88 32H107','none',ink,1.3);
        break;
      case 'compound':
        art=path('M26 71 23 41 44 23 64 33 87 15 109 40 103 72 65 78Z',light)+
          path('M44 23 45 49 26 71 23 41Z',shadow)+path('M64 33 65 78 45 49Z',highlight)+path('M87 15 85 47 109 40Z',highlight)+
          path('M85 47 103 72 65 78 64 33Z',light);
        if (formula && formula.length <= 11) art+=path('M20 56H110V76H20Z',cream,ink,1)+label(formula,65,70,formula.length>7?10:13);
        break;
      case 'air':
      case 'gas':
        art=path('M13 32 Q30 18 51 32 T94 32 Q112 28 119 17 M6 48 Q30 35 55 48 T107 48 M20 64 Q39 53 65 64 T118 64','none',ink,2.2)+
          path('M14 36 Q40 25 64 37 M24 68 Q43 59 64 68','none',light,3)+
          circle(28,15,4,highlight,ink,1)+circle(93,76,3,highlight,ink,1);
        break;
      case 'brine':
      case 'liquid':
        art=path('M22 21H108L95 77H35Z','var(--surface)',ink,2.4)+
          path('M27 46Q43 37 65 46T103 46L95 77H35Z',type==='liquid'? light:'#acd0df')+
          path('M34 56q16 8 26 0 M77 64q8-4 16 0','none',ink,1)+
          path('M22 21q43 5 86 0','none',ink,1.4);
        if(type==='brine') art+=path('M46 37 51 27 58 37 51 43Z M72 57 78 47 85 57 78 64Z M55 72 62 64 67 72Z',cream,ink,1.2);
        break;
      case 'residue':
        art=path('M22 25H108L99 76H31Z',highlight)+path('M19 25Q64 12 111 25L103 34H28Z',light)+
          path('M35 45l14-9 13 11-10 11Z M70 43l16-8 13 16-12 10Z M48 65l13-6 12 11H39Z',shadow,ink,1.3)+
          path('M33 75H98','none',ink,2.5);
        break;
      case 'decay':
        art=rock(title) + '<g transform="translate(40 -5) scale(.68)">' +
          circle(65,45,16,cream)+path('M65 22V10 M65 68V80 M42 45H30 M88 45H100 M48 28 39 19 M82 62 91 71 M82 28 91 19 M48 62 39 71','none',ink,2)+'</g>';
        break;
      case 'research':
        art='<ellipse cx="65" cy="44" rx="48" ry="27" fill="none" stroke="'+ink+'" stroke-width="2.2"/>'+
          '<ellipse cx="65" cy="44" rx="39" ry="19" fill="none" stroke="'+ink+'" stroke-width="1" stroke-dasharray="4 4"/>'+
          circle(22,38,6,cream)+circle(109,50,6,light)+
          path('M60 38 64 27 68 38 79 43 68 47 64 58 60 47 49 43Z',highlight,ink,1.3)+
          path('M30 76H100 M39 80H91','none',ink,1.1);
        break;
      default: art=rock(title);
    }
    return svg(art);
  }
  const arrow = '<svg viewBox="0 0 160 28" fill="none" aria-hidden="true" focusable="false"><path d="M5 14 Q72 12 150 14 M139 5 L151 14 139 23" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 18 Q65 16 143 18" stroke="currentColor" stroke-width=".55" opacity=".4"/></svg>';
  const step = (type,name,detail) =>
    '<div class="origin-step">' + icon(type,name,detail) + '<strong>' + escape(name) + '</strong>' +
    (detail?'<small>' + escape(detail) + '</small>':'') + '</div>';
  const equation = (caption,productFormula) => {
    if (!caption) return '';
    const escaped = escape(caption);
    const isEquation = caption.split(' → ').length === 2 && /[₀-₉⁺⁻]/.test(caption) && !/[a-zà-ú]{3,}/i.test(caption);
    if (!isEquation || !productFormula || !caption.includes(productFormula)) {
      return '<div class="origin-reaction' + (isEquation?' origin-equation':'') + '">' + escaped + '</div>';
    }
    const [left,right] = caption.split(' → ');
    if (!right) return '<div class="origin-reaction">' + escaped + '</div>';
    const products=right.split(' + ').map(p => p.endsWith(productFormula) ?
      '<b>'+escape(p)+'</b>' : escape(p)).join(' + ');
    return '<div class="origin-reaction origin-equation">'+escape(left)+' <span aria-hidden="true">→</span> <span class="sr-only">produz</span> '+products+'</div>';
  };
  const nuclear = routes.every(r => ['research','decay'].includes(r[0]));
  const figure = document.createElement('div');
  figure.className = 'origin-editorial';
  figure.dataset.originZ = String(element.z);
  const heading = element.z === 1 ? 'Dois caminhos para o hidrogênio' :
    nuclear ? 'Origem e pesquisa' : routes.length > 1 ? 'Caminhos de obtenção' : 'Caminho de obtenção';
  const columns = nuclear?['Origem','Processo','Resultado']:['Matéria-prima','Processo','Produto'];
  const intro = element.z===1?'<p class="origin-deck">O metano e a água são matérias-primas para sua produção.</p>':'';
  figure.innerHTML = '<h3 class="origin-intro">' + heading + '</h3>' + intro +
    '<div class="origin-legend" aria-hidden="true">' + columns.map(s=>'<span>'+s+'</span>').join('') + '</div>' +
    routes.map(([sourceType,source,sourceDetail,process,processKind,productType,product,productDetail,caption]) =>
      '<figure class="origin-journey">' +
      step(sourceType,source,sourceDetail) +
      '<div class="origin-process"><strong>'+escape(process)+'</strong>'+arrow+'<small>'+escape(processKind)+'</small></div>' +
      step(productType,product||element.name,productDetail||'') +
      '</figure>' + equation(caption,productDetail)).join('') +
    (element.z===1?'<p class="origin-endnote">Quando a eletrólise utiliza energia de fontes renováveis, pode produzir o chamado hidrogênio verde.</p>':'') +
    (element.z>=101?'<p class="origin-endnote">Elemento sintético, identificado pelo estudo dos átomos produzidos e de seus decaimentos. Não há extração mineral ou produção comercial comum.</p>':'');
  // Keep the original text intact, including access without JavaScript and print.
  const details = document.createElement('details');
  details.className = 'ep-explainer origin-details';
  const summary = document.createElement('summary');
  summary.textContent = 'Mais sobre a obtenção';
  original.before(figure,details);
  details.append(summary,original);
})();
