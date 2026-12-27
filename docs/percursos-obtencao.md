# Da origem à obtenção — percurso editorial

Seção digital 05, sem alterações nos folhetos, na seção 04/Libras ou nas artes existentes. Os 118 elementos têm 129 percursos resumidos no JavaScript já utilizado pelas fichas, com acessibilidade, tipografia e paleta do Cordel. O texto original permanece disponível em **Mais sobre a obtenção**, inclusive quando o JavaScript está desativado; a pergunta conceitual é mantida.

- Matéria-prima, processo e produto: separação física, recuperação industrial, extração mineral, transformação química e obtenção de compostos. Onde a ficha descreve um composto, um concentrado ou uma liga como resultado, o diagrama não afirma que se trata da substância simples pura.
- Equações somente onde a reação está descrita ou é uma representação estequiométrica simples inequívoca; outros quadros mostram sequências qualitativas, sem pretensão de ser fluxogramas de execução.
- Para elementos de pesquisa, especialmente 101–118, a iconografia é conceitual e indica produção/identificação nuclear; não sugere amostras macroscópicas ou uso comercial. Os símbolos identificam o elemento, não a estrutura real de um produto.
- A iconografia vetorial permanece integrada ao JS e à folha de estilo existentes, sem dependências externas ou novos downloads de assets. O núcleo do PWA evolui para v97; o acervo de Libras permanece v1.

## Referências de revisão

A matriz resume o conteúdo de `#obtencao` das fichas existentes. A produção de hidrogênio por reforma e eletrólise foi confrontada com o [Departamento de Energia dos EUA](https://www.energy.gov/cmei/fuels/hydrogen-fuel-basics); a distinção entre fontes minerais e produtos de lítio/terras raras foi conferida nas fichas [USGS Lithium](https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-lithium.pdf) e [USGS Rare Earths](https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-rare-earths.pdf). A reorganização não constitui validação independente integral da literatura química das fichas.

## Validação

`scripts/test-origem-browser.py` visita as fichas, verifica a cobertura dos 118 elementos por número atômico, colunas, texto original, ausência de overflow, tema escuro, funcionamento sem JS e preservação da galeria Libras. O workflow existente também verifica o cache atualizado e o funcionamento offline dos percursos.
