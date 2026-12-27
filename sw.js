const CACHE = "cordel-varal-v96-datilologia-transparente";
// Keep the media pack across unrelated app-shell updates. Bump only when Libras media changes.
const LIBRAS_MEDIA_CACHE = "cordel-libras-media-v1";
const ROOT = new URL("./", self.location.href).href;
// Critical UI files must be revalidated online, not served indefinitely from
// an older app-shell cache. Offline fallback keeps the PWA usable.
const LIVE_ASSETS = new Set([
  "assets/libras.css",
  "assets/libras-index.js",
  "assets/style.css",
  "assets/cordel-collection.css",
  "assets/element-page.css",
  "assets/app.js",
  "assets/accessibility.js",
  "assets/experience.js",
  "assets/home.js",
  "assets/cordel-collection.js",
  "assets/element-page.js",
  "assets/folhetos/cenas/001-01.webp",
  "assets/folhetos/cenas/001-02.webp",
  "assets/folhetos/cenas/002-01.webp",
  "assets/folhetos/cenas/002-02.webp",
  "assets/folhetos/cenas/003-01.webp",
  "assets/folhetos/cenas/003-02.webp",
  "assets/folhetos/cenas/004-01.webp",
  "assets/folhetos/cenas/004-02.webp",
  "assets/folhetos/cenas/005-01.webp",
  "assets/folhetos/cenas/005-02.webp",
  "assets/folhetos/cenas/006-01.webp",
  "assets/folhetos/cenas/006-02.webp",
  "assets/folhetos/cenas/007-01.webp",
  "assets/folhetos/cenas/007-02.webp",
  "assets/folhetos/cenas/008-01.webp",
  "assets/folhetos/cenas/008-02.webp",
  "assets/folhetos/cenas/009-01.webp",
  "assets/folhetos/cenas/009-02.webp",
  "assets/folhetos/cenas/010-01.webp",
  "assets/folhetos/cenas/010-02.webp",
  "assets/folhetos/cenas/011-01.webp",
  "assets/folhetos/cenas/011-02.webp",
  "assets/folhetos/cenas/012-01.webp",
  "assets/folhetos/cenas/012-02.webp",
  "assets/folhetos/cenas/013-01.webp",
  "assets/folhetos/cenas/013-02.webp",
  "assets/folhetos/cenas/014-01.webp",
  "assets/folhetos/cenas/014-02.webp",
  "assets/folhetos/cenas/015-01.webp",
  "assets/folhetos/cenas/015-02.webp",
  "assets/folhetos/cenas/016-01.webp",
  "assets/folhetos/cenas/016-02.webp",
  "assets/folhetos/cenas/017-01.webp",
  "assets/folhetos/cenas/017-02.webp",
  "assets/folhetos/cenas/018-01.webp",
  "assets/folhetos/cenas/018-02.webp",
  "assets/folhetos/cenas/019-01.webp",
  "assets/folhetos/cenas/019-02.webp",
  "assets/folhetos/cenas/020-01.webp",
  "assets/folhetos/cenas/020-02.webp",
  "assets/folhetos/cenas/021-01.webp",
  "assets/folhetos/cenas/021-02.webp",
  "assets/folhetos/cenas/022-01.webp",
  "assets/folhetos/cenas/022-02.webp",
  "assets/folhetos/cenas/023-01.webp",
  "assets/folhetos/cenas/023-02.webp",
  "assets/folhetos/cenas/024-01.webp",
  "assets/folhetos/cenas/024-02.webp",
  "assets/folhetos/cenas/025-01.webp",
  "assets/folhetos/cenas/025-02.webp",
  "assets/folhetos/cenas/026-01.webp",
  "assets/folhetos/cenas/026-02.webp",
  "assets/folhetos/cenas/027-01.webp",
  "assets/folhetos/cenas/027-02.webp",
  "assets/folhetos/cenas/028-01.webp",
  "assets/folhetos/cenas/028-02.webp",
  "assets/folhetos/cenas/029-01.webp",
  "assets/folhetos/cenas/029-02.webp",
  "assets/folhetos/cenas/030-01.webp",
  "assets/folhetos/cenas/030-02.webp",
  "assets/folhetos/cenas/014-01.svg",
  "assets/folhetos/cenas/014-02.svg",
  "assets/element-model.js",
  "assets/book-intro.js",
  "assets/book-intro.css"
]);
const FILES = [
  "assets/libras.css",
  "assets/libras-index.js",
  "assets/libras/referencias-ufsm.json",
  "assets/colecao/libras/manifesto.json",
  "assets/libras/datilologia/A.webp",
  "assets/libras/datilologia/B.webp",
  "assets/libras/datilologia/C.webp",
  "assets/libras/datilologia/D.webp",
  "assets/libras/datilologia/E.webp",
  "assets/libras/datilologia/F.webp",
  "assets/libras/datilologia/G.webp",
  "assets/libras/datilologia/H.webp",
  "assets/libras/datilologia/I.webp",
  "assets/libras/datilologia/K.webp",
  "assets/libras/datilologia/L.webp",
  "assets/libras/datilologia/M.webp",
  "assets/libras/datilologia/N.webp",
  "assets/libras/datilologia/O.webp",
  "assets/libras/datilologia/P.webp",
  "assets/libras/datilologia/R.webp",
  "assets/libras/datilologia/S.webp",
  "assets/libras/datilologia/T.webp",
  "assets/libras/datilologia/U.webp",
  "assets/libras/datilologia/V.webp",
  "assets/libras/datilologia/W.webp",
  "assets/libras/datilologia/X.webp",
  "assets/libras/datilologia/Y.webp",
  "assets/libras/datilologia/Z.webp",

  "assets/element-page.css",
  "assets/element-page.js",
  "assets/folhetos/cenas/001-01.webp",
  "assets/folhetos/cenas/001-02.webp",
  "assets/folhetos/cenas/002-01.webp",
  "assets/folhetos/cenas/002-02.webp",
  "assets/folhetos/cenas/003-01.webp",
  "assets/folhetos/cenas/003-02.webp",
  "assets/folhetos/cenas/004-01.webp",
  "assets/folhetos/cenas/004-02.webp",
  "assets/folhetos/cenas/005-01.webp",
  "assets/folhetos/cenas/005-02.webp",
  "assets/folhetos/cenas/006-01.webp",
  "assets/folhetos/cenas/006-02.webp",
  "assets/folhetos/cenas/007-01.webp",
  "assets/folhetos/cenas/007-02.webp",
  "assets/folhetos/cenas/008-01.webp",
  "assets/folhetos/cenas/008-02.webp",
  "assets/folhetos/cenas/009-01.webp",
  "assets/folhetos/cenas/009-02.webp",
  "assets/folhetos/cenas/010-01.webp",
  "assets/folhetos/cenas/010-02.webp",
  "assets/folhetos/cenas/011-01.webp",
  "assets/folhetos/cenas/011-02.webp",
  "assets/folhetos/cenas/012-01.webp",
  "assets/folhetos/cenas/012-02.webp",
  "assets/folhetos/cenas/013-01.webp",
  "assets/folhetos/cenas/013-02.webp",
  "assets/folhetos/cenas/014-01.webp",
  "assets/folhetos/cenas/014-02.webp",
  "assets/folhetos/cenas/015-01.webp",
  "assets/folhetos/cenas/015-02.webp",
  "assets/folhetos/cenas/016-01.webp",
  "assets/folhetos/cenas/016-02.webp",
  "assets/folhetos/cenas/017-01.webp",
  "assets/folhetos/cenas/017-02.webp",
  "assets/folhetos/cenas/018-01.webp",
  "assets/folhetos/cenas/018-02.webp",
  "assets/folhetos/cenas/019-01.webp",
  "assets/folhetos/cenas/019-02.webp",
  "assets/folhetos/cenas/020-01.webp",
  "assets/folhetos/cenas/020-02.webp",
  "assets/folhetos/cenas/021-01.webp",
  "assets/folhetos/cenas/021-02.webp",
  "assets/folhetos/cenas/022-01.webp",
  "assets/folhetos/cenas/022-02.webp",
  "assets/folhetos/cenas/023-01.webp",
  "assets/folhetos/cenas/023-02.webp",
  "assets/folhetos/cenas/024-01.webp",
  "assets/folhetos/cenas/024-02.webp",
  "assets/folhetos/cenas/025-01.webp",
  "assets/folhetos/cenas/025-02.webp",
  "assets/folhetos/cenas/026-01.webp",
  "assets/folhetos/cenas/026-02.webp",
  "assets/folhetos/cenas/027-01.webp",
  "assets/folhetos/cenas/027-02.webp",
  "assets/folhetos/cenas/028-01.webp",
  "assets/folhetos/cenas/028-02.webp",
  "assets/folhetos/cenas/029-01.webp",
  "assets/folhetos/cenas/029-02.webp",
  "assets/folhetos/cenas/030-01.webp",
  "assets/folhetos/cenas/030-02.webp",
  "assets/folhetos/cenas/014-01.svg",
  "assets/folhetos/cenas/014-02.svg",
  "assets/element-model.js",
  "assets/elementos-fichas.json",
  "assets/book-intro.css",
  "assets/intro/cordel-abertura-v07-livro-aberto.mp4",
  "assets/intro/cordel-abertura-v07-poster.webp",
  "assets/cordel-collection.css",
  "assets/cordel-collection.js",
  "assets/colecao/arte-001.webp",
  "assets/colecao/estado_gasoso_nao_metais.webp",
  "assets/colecao/arte-002.webp",
  "assets/colecao/estado_gasoso_grupo18.webp",
  "assets/colecao/arte-003.webp",
  "assets/colecao/estado_solido_alcalinos.webp",
  "assets/colecao/arte-004.webp",
  "assets/colecao/estado_solido_alcalinoterrosos.webp",
  "assets/colecao/arte-005.webp",
  "assets/colecao/estado_solido_semimetais.webp",
  "assets/colecao/arte-006.webp",
  "assets/colecao/estado_solido_nao_metais.webp",
  "assets/colecao/arte-007.webp",
  "assets/colecao/arte-008.webp",
  "assets/colecao/arte-009.webp",
  "assets/colecao/estado_gasoso_halogenios.webp",
  "assets/colecao/arte-010.webp",
  "assets/colecao/arte-011.webp",
  "assets/colecao/arte-012.webp",
  "assets/colecao/arte-013.webp",
  "assets/colecao/estado_solido_outros_metais.webp",
  "assets/colecao/arte-014.webp",
  "assets/colecao/arte-015.webp",
  "assets/colecao/arte-016.webp",
  "assets/colecao/arte-017.webp",
  "assets/colecao/arte-018.webp",
  "assets/colecao/arte-019.webp",
  "assets/colecao/arte-020.webp",
  "assets/colecao/arte-021.webp",
  "assets/colecao/estado_solido_transicao.webp",
  "assets/colecao/arte-022.webp",
  "assets/colecao/arte-023.webp",
  "assets/colecao/arte-024.webp",
  "assets/colecao/arte-025.webp",
  "assets/colecao/arte-026.webp",
  "assets/colecao/arte-027.webp",
  "assets/colecao/arte-028.webp",
  "assets/colecao/arte-029.webp",
  "assets/colecao/arte-030.webp",
  "assets/colecao/arte-031.webp",
  "assets/colecao/arte-032.webp",
  "assets/colecao/arte-033.webp",
  "assets/colecao/arte-034.webp",
  "assets/colecao/arte-035.webp",
  "assets/colecao/estado_liquido_halogenios.webp",
  "assets/colecao/arte-036.webp",
  "assets/colecao/arte-037.webp",
  "assets/colecao/arte-038.webp",
  "assets/colecao/arte-039.webp",
  "assets/colecao/arte-040.webp",
  "assets/colecao/arte-041.webp",
  "assets/colecao/arte-042.webp",
  "assets/colecao/arte-043.webp",
  "assets/colecao/arte-044.webp",
  "assets/colecao/arte-045.webp",
  "assets/colecao/arte-046.webp",
  "assets/colecao/arte-047.webp",
  "assets/colecao/arte-048.webp",
  "assets/colecao/arte-049.webp",
  "assets/colecao/arte-050.webp",
  "assets/colecao/arte-051.webp",
  "assets/colecao/arte-052.webp",
  "assets/colecao/arte-053.webp",
  "assets/colecao/estado_solido_halogenios.webp",
  "assets/colecao/arte-054.webp",
  "assets/colecao/arte-055.webp",
  "assets/colecao/arte-056.webp",
  "assets/colecao/arte-057.webp",
  "assets/colecao/estado_solido_lantanideos.webp",
  "assets/colecao/arte-058.webp",
  "assets/colecao/arte-059.webp",
  "assets/colecao/arte-060.webp",
  "assets/colecao/arte-061.webp",
  "assets/colecao/arte-062.webp",
  "assets/colecao/arte-063.webp",
  "assets/colecao/arte-064.webp",
  "assets/colecao/arte-065.webp",
  "assets/colecao/arte-066.webp",
  "assets/colecao/arte-067.webp",
  "assets/colecao/arte-068.webp",
  "assets/colecao/arte-069.webp",
  "assets/colecao/arte-070.webp",
  "assets/colecao/arte-071.webp",
  "assets/colecao/arte-072.webp",
  "assets/colecao/arte-073.webp",
  "assets/colecao/arte-074.webp",
  "assets/colecao/arte-075.webp",
  "assets/colecao/arte-076.webp",
  "assets/colecao/arte-077.webp",
  "assets/colecao/arte-078.webp",
  "assets/colecao/arte-079.webp",
  "assets/colecao/arte-080.webp",
  "assets/colecao/estado_liquido_outros_metais.webp",
  "assets/colecao/arte-081.webp",
  "assets/colecao/arte-082.webp",
  "assets/colecao/arte-083.webp",
  "assets/colecao/arte-084.webp",
  "assets/colecao/arte-085.webp",
  "assets/colecao/estado_nao_determinado_halogenios.webp",
  "assets/colecao/arte-086.webp",
  "assets/colecao/arte-087.webp",
  "assets/colecao/estado_nao_determinado_alcalinos.webp",
  "assets/colecao/arte-088.webp",
  "assets/colecao/arte-089.webp",
  "assets/colecao/estado_solido_actinideos.webp",
  "assets/colecao/arte-090.webp",
  "assets/colecao/arte-091.webp",
  "assets/colecao/arte-092.webp",
  "assets/colecao/arte-093.webp",
  "assets/colecao/arte-094.webp",
  "assets/colecao/arte-095.webp",
  "assets/colecao/arte-096.webp",
  "assets/colecao/arte-097.webp",
  "assets/colecao/arte-098.webp",
  "assets/colecao/arte-099.webp",
  "assets/colecao/arte-100.webp",
  "assets/colecao/estado_nao_determinado_actinideos.webp",
  "assets/colecao/arte-101.webp",
  "assets/colecao/arte-102.webp",
  "assets/colecao/arte-103.webp",
  "assets/colecao/arte-104.webp",
  "assets/colecao/estado_nao_determinado_transicao.webp",
  "assets/colecao/arte-105.webp",
  "assets/colecao/arte-106.webp",
  "assets/colecao/arte-107.webp",
  "assets/colecao/arte-108.webp",
  "assets/colecao/arte-109.webp",
  "assets/colecao/arte-110.webp",
  "assets/colecao/arte-111.webp",
  "assets/colecao/arte-112.webp",
  "assets/colecao/estado_nao_determinado_outros_metais.webp",
  "assets/colecao/arte-113.webp",
  "assets/colecao/arte-114.webp",
  "assets/colecao/arte-115.webp",
  "assets/colecao/arte-116.webp",
  "assets/colecao/arte-117.webp",
  "assets/colecao/arte-118.webp",
  "assets/colecao/estado_nao_determinado_grupo18.webp",
  "assets/fonts/DejaVuSans-Bold.woff",
  "assets/fonts/DejaVuSans.woff",
  "assets/fonts/DejaVuSerif-Bold.woff",
  "./",
  "index.html",
  "404.html",
  "assets/style.css",
  "assets/app.js",
  "assets/accessibility.js",
  "assets/experience.js",
  "assets/home.js",
  "assets/book-intro.js",
  "assets/logo.svg",
  "assets/icon-192.png",
  "assets/icon-512.png",
  "assets/logo-full.webp",
  "assets/logo-symbol.webp",
  "manifest.webmanifest",
  "elementos/copernicio/",
  "elementos/californio/",
  "elementos/seaborgio/",
  "elementos/dubnio/",
  "elementos/vanadio/",
  "elementos/holmio/",
  "elementos/fermio/",
  "elementos/enxofre/",
  "elementos/netunio/",
  "elementos/molibdenio/",
  "elementos/iodo/",
  "elementos/helio/",
  "elementos/iterbio/",
  "elementos/renio/",
  "elementos/nihonio/",
  "elementos/tulio/",
  "elementos/mercurio/",
  "elementos/cobre/",
  "elementos/xenonio/",
  "elementos/hassio/",
  "elementos/prata/",
  "elementos/bario/",
  "elementos/chumbo/",
  "elementos/zinco/",
  "elementos/osmio/",
  "elementos/itrio/",
  "elementos/lutecio/",
  "elementos/rodio/",
  "elementos/litio/",
  "elementos/berquelio/",
  "elementos/titanio/",
  "elementos/fluor/",
  "elementos/talio/",
  "elementos/torio/",
  "elementos/fosforo/",
  "elementos/samario/",
  "elementos/rutherfordio/",
  "elementos/astato/",
  "elementos/mendelevio/",
  "elementos/lantanio/",
  "elementos/silicio/",
  "elementos/americio/",
  "elementos/cromo/",
  "elementos/francio/",
  "elementos/protactinio/",
  "elementos/indio/",
  "elementos/bohrio/",
  "elementos/arsenio/",
  "elementos/ferro/",
  "elementos/roentgenio/",
  "elementos/sodio/",
  "elementos/uranio/",
  "elementos/escandio/",
  "elementos/terbio/",
  "elementos/tenessino/",
  "elementos/rutenio/",
  "elementos/argonio/",
  "elementos/hafnio/",
  "elementos/flerovio/",
  "elementos/selenio/",
  "elementos/germanio/",
  "elementos/potassio/",
  "elementos/bismuto/",
  "elementos/estanho/",
  "elementos/niquel/",
  "elementos/estroncio/",
  "elementos/disprosio/",
  "elementos/platina/",
  "elementos/neonio/",
  "elementos/paladio/",
  "elementos/telurio/",
  "elementos/meitnerio/",
  "elementos/europio/",
  "elementos/hidrogenio/",
  "elementos/carbono/",
  "elementos/berilio/",
  "elementos/magnesio/",
  "elementos/cloro/",
  "elementos/criptonio/",
  "elementos/plutonio/",
  "elementos/curio/",
  "elementos/tantalo/",
  "elementos/cobalto/",
  "elementos/manganes/",
  "elementos/praseodimio/",
  "elementos/aluminio/",
  "elementos/cesio/",
  "elementos/niobio/",
  "elementos/neodimio/",
  "elementos/darmstadtio/",
  "elementos/calcio/",
  "elementos/actinio/",
  "elementos/erbio/",
  "elementos/boro/",
  "elementos/livermorio/",
  "elementos/nobelio/",
  "elementos/bromo/",
  "elementos/oxigenio/",
  "elementos/tungstenio/",
  "elementos/nitrogenio/",
  "elementos/gadolinio/",
  "elementos/cadmio/",
  "elementos/oganessonio/",
  "elementos/radonio/",
  "elementos/antimonio/",
  "elementos/promecio/",
  "elementos/zirconio/",
  "elementos/polonio/",
  "elementos/iridio/",
  "elementos/rubidio/",
  "elementos/cerio/",
  "elementos/galio/",
  "elementos/moscovio/",
  "elementos/einstenio/",
  "elementos/laurencio/",
  "elementos/radio/",
  "elementos/tecnecio/",
  "elementos/ouro/",
  "assets/folhetos/cenas/031-01.webp",
  "assets/folhetos/cenas/031-02.webp",
  "assets/folhetos/cenas/032-01.webp",
  "assets/folhetos/cenas/032-02.webp",
  "assets/folhetos/cenas/033-01.webp",
  "assets/folhetos/cenas/033-02.webp",
  "assets/folhetos/cenas/034-01.webp",
  "assets/folhetos/cenas/034-02.webp",
  "assets/folhetos/cenas/035-01.webp",
  "assets/folhetos/cenas/035-02.webp",
  "assets/folhetos/cenas/036-01.webp",
  "assets/folhetos/cenas/036-02.webp",
  "assets/folhetos/cenas/037-01.webp",
  "assets/folhetos/cenas/037-02.webp",
  "assets/folhetos/cenas/038-01.webp",
  "assets/folhetos/cenas/038-02.webp",
  "assets/folhetos/cenas/039-01.webp",
  "assets/folhetos/cenas/039-02.webp",
  "assets/folhetos/cenas/040-01.webp",
  "assets/folhetos/cenas/040-02.webp",
  "assets/folhetos/cenas/041-01.webp",
  "assets/folhetos/cenas/041-02.webp",
  "assets/folhetos/cenas/042-01.webp",
  "assets/folhetos/cenas/042-02.webp",
  "assets/folhetos/cenas/043-01.webp",
  "assets/folhetos/cenas/043-02.webp",
  "assets/folhetos/cenas/044-01.webp",
  "assets/folhetos/cenas/044-02.webp",
  "assets/folhetos/cenas/045-01.webp",
  "assets/folhetos/cenas/045-02.webp",
  "assets/folhetos/cenas/046-01.webp",
  "assets/folhetos/cenas/046-02.webp",
  "assets/folhetos/cenas/047-01.webp",
  "assets/folhetos/cenas/047-02.webp",
  "assets/folhetos/cenas/048-01.webp",
  "assets/folhetos/cenas/048-02.webp",
  "assets/folhetos/cenas/049-01.webp",
  "assets/folhetos/cenas/049-02.webp",
  "assets/folhetos/cenas/050-01.webp",
  "assets/folhetos/cenas/050-02.webp",
  "assets/folhetos/cenas/051-01.webp",
  "assets/folhetos/cenas/051-02.webp",
  "assets/folhetos/cenas/052-01.webp",
  "assets/folhetos/cenas/052-02.webp",
  "assets/folhetos/cenas/053-01.webp",
  "assets/folhetos/cenas/053-02.webp",
  "assets/folhetos/cenas/054-01.webp",
  "assets/folhetos/cenas/054-02.webp",
  "assets/folhetos/cenas/055-01.webp",
  "assets/folhetos/cenas/055-02.webp",
  "assets/folhetos/cenas/056-01.webp",
  "assets/folhetos/cenas/056-02.webp",
  "assets/folhetos/cenas/057-01.webp",
  "assets/folhetos/cenas/057-02.webp",
  "assets/folhetos/cenas/058-01.webp",
  "assets/folhetos/cenas/058-02.webp",
  "assets/folhetos/cenas/059-01.webp",
  "assets/folhetos/cenas/059-02.webp",
  "assets/folhetos/cenas/060-01.webp",
  "assets/folhetos/cenas/060-02.webp",
  "assets/folhetos/cenas/061-01.webp",
  "assets/folhetos/cenas/061-02.webp",
  "assets/folhetos/cenas/062-01.webp",
  "assets/folhetos/cenas/062-02.webp",
  "assets/folhetos/cenas/063-01.webp",
  "assets/folhetos/cenas/063-02.webp",
  "assets/folhetos/cenas/064-01.webp",
  "assets/folhetos/cenas/064-02.webp",
  "assets/folhetos/cenas/065-01.webp",
  "assets/folhetos/cenas/065-02.webp",
  "assets/folhetos/cenas/066-01.webp",
  "assets/folhetos/cenas/066-02.webp",
  "assets/folhetos/cenas/067-01.webp",
  "assets/folhetos/cenas/067-02.webp",
  "assets/folhetos/cenas/068-01.webp",
  "assets/folhetos/cenas/068-02.webp",
  "assets/folhetos/cenas/069-01.webp",
  "assets/folhetos/cenas/069-02.webp",
  "assets/folhetos/cenas/070-01.webp",
  "assets/folhetos/cenas/070-02.webp",
  "assets/folhetos/cenas/071-01.webp",
  "assets/folhetos/cenas/071-02.webp",
  "assets/folhetos/cenas/072-01.webp",
  "assets/folhetos/cenas/072-02.webp",
  "assets/folhetos/cenas/073-01.webp",
  "assets/folhetos/cenas/073-02.webp",
  "assets/folhetos/cenas/074-01.webp",
  "assets/folhetos/cenas/074-02.webp",
  "assets/folhetos/cenas/075-01.webp",
  "assets/folhetos/cenas/075-02.webp",
  "assets/folhetos/cenas/076-01.webp",
  "assets/folhetos/cenas/076-02.webp",
  "assets/folhetos/cenas/077-01.webp",
  "assets/folhetos/cenas/077-02.webp",
  "assets/folhetos/cenas/078-01.webp",
  "assets/folhetos/cenas/078-02.webp",
  "assets/folhetos/cenas/079-01.webp",
  "assets/folhetos/cenas/079-02.webp",
  "assets/folhetos/cenas/080-01.webp",
  "assets/folhetos/cenas/080-02.webp",
  "assets/folhetos/cenas/081-01.webp",
  "assets/folhetos/cenas/081-02.webp",
  "assets/folhetos/cenas/082-01.webp",
  "assets/folhetos/cenas/082-02.webp",
  "assets/folhetos/cenas/083-01.webp",
  "assets/folhetos/cenas/083-02.webp",
  "assets/folhetos/cenas/084-01.webp",
  "assets/folhetos/cenas/084-02.webp",
  "assets/folhetos/cenas/085-01.webp",
  "assets/folhetos/cenas/085-02.webp",
  "assets/folhetos/cenas/086-01.webp",
  "assets/folhetos/cenas/086-02.webp",
  "assets/folhetos/cenas/087-01.webp",
  "assets/folhetos/cenas/087-02.webp",
  "assets/folhetos/cenas/088-01.webp",
  "assets/folhetos/cenas/088-02.webp",
  "assets/folhetos/cenas/089-01.webp",
  "assets/folhetos/cenas/089-02.webp",
  "assets/folhetos/cenas/090-01.webp",
  "assets/folhetos/cenas/090-02.webp",
  "assets/folhetos/cenas/091-01.webp",
  "assets/folhetos/cenas/091-02.webp",
  "assets/folhetos/cenas/092-01.webp",
  "assets/folhetos/cenas/092-02.webp",
  "assets/folhetos/cenas/093-01.webp",
  "assets/folhetos/cenas/093-02.webp",
  "assets/folhetos/cenas/094-01.webp",
  "assets/folhetos/cenas/094-02.webp",
  "assets/folhetos/cenas/095-01.webp",
  "assets/folhetos/cenas/095-02.webp",
  "assets/folhetos/cenas/096-01.webp",
  "assets/folhetos/cenas/096-02.webp",
  "assets/folhetos/cenas/097-01.webp",
  "assets/folhetos/cenas/097-02.webp",
  "assets/folhetos/cenas/098-01.webp",
  "assets/folhetos/cenas/098-02.webp",
  "assets/folhetos/cenas/099-01.webp",
  "assets/folhetos/cenas/099-02.webp",
  "assets/folhetos/cenas/100-01.webp",
  "assets/folhetos/cenas/100-02.webp",
  "assets/folhetos/cenas/101-01.webp",
  "assets/folhetos/cenas/101-02.webp",
  "assets/folhetos/cenas/102-01.webp",
  "assets/folhetos/cenas/102-02.webp",
  "assets/folhetos/cenas/103-01.webp",
  "assets/folhetos/cenas/103-02.webp",
  "assets/folhetos/cenas/104-01.webp",
  "assets/folhetos/cenas/104-02.webp",
  "assets/folhetos/cenas/105-01.webp",
  "assets/folhetos/cenas/105-02.webp",
  "assets/folhetos/cenas/106-01.webp",
  "assets/folhetos/cenas/106-02.webp",
  "assets/folhetos/cenas/107-01.webp",
  "assets/folhetos/cenas/107-02.webp",
  "assets/folhetos/cenas/108-01.webp",
  "assets/folhetos/cenas/108-02.webp",
  "assets/folhetos/cenas/109-01.webp",
  "assets/folhetos/cenas/109-02.webp",
  "assets/folhetos/cenas/110-01.webp",
  "assets/folhetos/cenas/110-02.webp",
  "assets/folhetos/cenas/111-01.webp",
  "assets/folhetos/cenas/111-02.webp",
  "assets/folhetos/cenas/112-01.webp",
  "assets/folhetos/cenas/112-02.webp",
  "assets/folhetos/cenas/113-01.webp",
  "assets/folhetos/cenas/113-02.webp",
  "assets/folhetos/cenas/114-01.webp",
  "assets/folhetos/cenas/114-02.webp",
  "assets/folhetos/cenas/115-01.webp",
  "assets/folhetos/cenas/115-02.webp",
  "assets/folhetos/cenas/116-01.webp",
  "assets/folhetos/cenas/116-02.webp",
  "assets/folhetos/cenas/117-01.webp",
  "assets/folhetos/cenas/117-02.webp",
  "assets/folhetos/cenas/118-01.webp",
  "assets/folhetos/cenas/118-02.webp"
];
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then(async (cache) => {
        // Keep mobile installation within a reasonable number of concurrent requests.
        for (let i = 0; i < FILES.length; i += 24)
          await cache.addAll(FILES.slice(i, i + 24).map((p) => new Request(new URL(p, ROOT).href, { cache: "reload" })));
      })
      .then(() => self.skipWaiting())
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith("cordel-") && k !== CACHE && k !== LIBRAS_MEDIA_CACHE).map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});
// Vídeo offline: responde às requisições parciais usadas pelos navegadores móveis.
async function partialVideo(response, range) {
  const buffer = await response.arrayBuffer(),
    size = buffer.byteLength;
  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  let start, end;
  if (match && (match[1] || match[2])) {
    if (!match[1]) {
      start = Math.max(0, size - Number(match[2]));
      end = size - 1;
    } else {
      start = Number(match[1]);
      end = match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
    }
  }
  if (
    !Number.isSafeInteger(start) ||
    !Number.isSafeInteger(end) ||
    start < 0 ||
    start >= size ||
    end < start
  ) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  }
  const headers = new Headers(response.headers);
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));
  headers.set("Accept-Ranges", "bytes");
  headers.delete("Content-Encoding");
  return new Response(buffer.slice(start, end + 1), { status: 206, headers });
}
// Libras is a separate optional pack (~76 MB), so the core PWA installation
// remains lightweight. Media visited online is also cached in full on demand.
function isLibrasMedia(path) {
  return /^assets\/libras\/videos-ampliados\/z\d{3}-[a-z]{1,2}\.mp4$/.test(path) ||
    /^assets\/colecao\/libras\/z\d{3}-libras-[abc]\.webp$/.test(path);
}
const mediaDownloads = new Map();
async function fullLibrasMedia(href) {
  const cache = await caches.open(LIBRAS_MEDIA_CACHE);
  const key = new URL(href);
  key.search = "";
  const hit = await cache.match(key.href);
  if (hit && hit.status === 200 && !hit.headers.has("Content-Range")) return hit;
  if (!mediaDownloads.has(key.href)) {
    mediaDownloads.set(key.href, (async () => {
      // Explicitly fetch the whole file, never store a Range/206 response.
      const response = await fetch(new Request(key.href, { credentials: "same-origin", cache: "no-cache" }));
      if (response.status !== 200 || response.headers.has("Content-Range")) return response;
      try { await cache.put(key.href, response.clone()); } catch { /* Quota: still play online. */ }
      return response;
    })());
  }
  const pending = mediaDownloads.get(key.href);
  try { return (await pending).clone(); }
  finally { if (mediaDownloads.get(key.href) === pending) mediaDownloads.delete(key.href); }
}
async function librasPackURLs() {
  const core = await caches.open(CACHE);
  const getJSON = async (path) => {
    const response = await core.match(new URL(path, ROOT).href);
    if (!response) throw new Error("Manifesto de Libras indisponível");
    return response.json();
  };
  const [videos, arts] = await Promise.all([
    getJSON("assets/libras/referencias-ufsm.json"),
    getJSON("assets/colecao/libras/manifesto.json")
  ]);
  const paths = [
    ...videos.elementos.map((e) => e.recorte.arquivo),
    ...arts.assets.map((a) => "assets/colecao/libras/" + a.key)
  ];
  const unique = [...new Set(paths)];
  if (unique.length !== 472 || !unique.every(isLibrasMedia)) throw new Error("Manifesto incompleto");
  return unique.map((p) => new URL(p, ROOT).href);
}
let packDownload = null;
self.addEventListener("message", (event) => {
  const type = event.data?.type, port = event.ports[0];
  if (!port || !["LIBRAS_OFFLINE_STATUS", "LIBRAS_OFFLINE_DOWNLOAD"].includes(type)) return;
  event.waitUntil((async () => {
    const urls = await librasPackURLs(), cache = await caches.open(LIBRAS_MEDIA_CACHE);
    const cached = async () => (await Promise.all(urls.map(async (url) => {
      const hit = await cache.match(url);
      return hit?.status === 200 && !hit.headers.has("Content-Range");
    }))).filter(Boolean).length;
    let done = await cached();
    const send = (state, extra = {}) => port.postMessage({ state, done, total: urls.length, ...extra });
    if (type === "LIBRAS_OFFLINE_STATUS") { send("status"); return; }
    if (packDownload) { await packDownload; done = await cached(); send("finished"); return; }
    packDownload = (async () => {
      const missing = [];
      for (const url of urls) {
        const hit = await cache.match(url);
        if (!hit || hit.status !== 200 || hit.headers.has("Content-Range")) missing.push(url);
      }
      for (let i = 0; i < missing.length; i += 6) {
        const batch = missing.slice(i, i + 6);
        await Promise.allSettled(batch.map(fullLibrasMedia));
        done += (await Promise.all(batch.map(async (url) => {
          const hit = await cache.match(url);
          return hit?.status === 200 && !hit.headers.has("Content-Range");
        }))).filter(Boolean).length;
        send("progress");
      }
    })();
    try { await packDownload; }
    finally { packDownload = null; }
    done = await cached();
    send("finished");
  })().catch(() => port.postMessage({ state: "error" })));
});
self.addEventListener("fetch", (event) => {
  const req = event.request,
    url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin || !url.href.startsWith(ROOT))
    return;
  const localPath = url.pathname.slice(new URL(ROOT).pathname.length);
  if (isLibrasMedia(localPath)) {
    event.respondWith((async () => {
      try {
        const full = await fullLibrasMedia(url.href);
        const range = req.headers.get("range");
        return full.status === 200 && range && localPath.endsWith(".mp4")
          ? partialVideo(full, range) : full;
      } catch { return Response.error(); }
    })());
    return;
  }
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            event.waitUntil(caches.open(CACHE).then((cache) => cache.put(req, copy)));
          }
          return res;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE);
          return (
            (await cache.match(req, { ignoreSearch: true })) ||
            (await cache.match(new URL("404.html", ROOT).href))
          );
        })
    );
  } else {
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const localPath = url.pathname.slice(new URL(ROOT).pathname.length);
        // The navigation is network-first already; these critical resources
        // also need revalidation to avoid a live page mixing old UI assets
        // after a Pages deployment or a skipped PWA restart.
        if (LIVE_ASSETS.has(localPath)) {
          try {
            const latest = await fetch(new Request(req, { cache: "no-cache" }));
            if (latest.ok) event.waitUntil(cache.put(req, latest.clone()));
            return latest;
          } catch {
            return (await cache.match(req, { ignoreSearch: true })) || Response.error();
          }
        }
        const hit = await cache.match(req, { ignoreSearch: true });
        if (!hit) {
          const response = await fetch(req);
          return response;
        }
        const range = req.headers.get("range");
        return range && (url.pathname.endsWith(".mp4") || url.pathname.endsWith(".pdf"))
          ? partialVideo(hit, range)
          : hit;
      })
    );
  }
});
