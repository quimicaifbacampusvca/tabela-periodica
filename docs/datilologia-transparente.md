# Datilologia — restauração da transparência

As 24 matrizes utilizadas nas fichas digitais do Cordel foram recuperadas do
acervo original de ilustrações do Raízes da Matéria. Foram mantidos o desenho,
as orientações das mãos e as setas das configurações já adotadas, sem gerar
novos sinais nem reivindicar homologação linguística.

* 20 imagens: canal alfa original preservado, com recorte de margem e
  redimensionamento para WEBP de até 600 px.
* F, G, N e S: a matriz original continha o quadriculado rasterizado; o fundo
  neutro foi removido por máscara de transparência, preservando os pixels do
  desenho da mão, com a mesma resolução máxima.
* O CSS deixa de impor o fundo branco em `.ep-letter img`. As fichas,
  os vídeos e as demais gravuras permanecem inalterados.
* O cache principal do PWA foi atualizado para v96, sem invalidar o pacote
  opcional de vídeos e gravuras (`cordel-libras-media-v1`).
* A validação automatizada confere as 24 matrizes, o estilo transparente e a
  correspondência dos arquivos em cache. Os testes existentes de navegação,
  reprodução e uso offline continuam ativos.
