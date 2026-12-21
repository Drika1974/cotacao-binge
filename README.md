# Gerador de Cotações · Binge Travel

Página única (HTML + JavaScript) que monta orçamentos de viagem no modelo para celular da Binge Travel.

- Cada cotação tem produtos: voo, hotel, seguro, passeio e traslado.
- A agente cola os prints ou o PDF da operadora, e a leitura é feita no próprio navegador, sem IA.
- O resultado sai em PDF ou imagem.

| Versão | Endereço |
|---|---|
| Em uso | https://drika1974.github.io/cotacao-binge/ |
| Beta (correções da auditoria) | https://drika1974.github.io/cotacao-binge/beta/ |

## Estrutura

| Arquivo | Para que serve |
|---|---|
| `index.html` | Interface, regras (pendências, pacote) e exportação em PDF ou PNG. |
| `leitor.js` | Interpretador do texto lido: voos, hotel, seguro, passeio, traslado e preços. |
| `ocr/` | Tesseract.js, com o idioma português embutido, para ler imagens. |
| `pdfjs/` | pdf.js, para ler PDFs com texto selecionável. |
| `testes/` | Testes automáticos e exemplos fictícios. |
| `docs/AUDITORIA-CORRECOES.md` | O que mudou depois da auditoria de 09/12/2026. |
| `docs/REAUDITORIA-CORRECOES.md` | O que mudou depois da segunda auditoria, de 10/12/2026. |
| `PENDENCIAS.md` | O que ainda falta. |

## Regras de segurança da proposta

- O PDF ou a imagem para o cliente só sai **sem pendências críticas**. Com pendências, sai apenas um **rascunho com marca d'água**.
- Preço em moeda estrangeira nunca é exibido como real: a agente informa o câmbio ou o valor em reais.
- Quando há vários valores sem rótulo no print, o sistema não escolhe nenhum: a agente digita o preço.
- A bagagem é marcada por opção de voo, e nada vem marcado por padrão. Trocar o print do voo limpa a bagagem.
- Preço por pessoa ou por diária fica pendente até a agente confirmar o total.
- Voos lidos de imagem só liberam depois da conferência dos trechos.
- Proposta sem serviço ou sem preço confirmado não sai.
- Duas formas de cotação: "Montar por produto" ou "Pacote completo da operadora" (um print com todos os serviços e um só total). Ver `docs/PACOTE-FECHADO.md`.

## Testes

Os testes usam `beta/` quando a pasta existe (ramo `main`) e a raiz nos outros casos. A primeira linha mostra o arquivo testado. `LEITOR=...` e `BINGE_SITE=...` forçam outro caminho.

```bash
node testes/leitor.test.js              # 51 casos do interpretador
node --test testes/chatgpt/voos.test.js # 5 testes do ramo ajuste/voos-mes-abreviado
cd testes && npm i && cd ..             # bibliotecas de exportação para o teste
python3 testes/gerar_exemplos.py        # gera os exemplos fictícios
python3 testes/e2e_auditoria.py         # 30 verificações no navegador (Playwright + Chromium)
python3 testes/e2e_roteiro_chatgpt.py   # roteiro do ChatGPT, casos 01 a 15 (35 verificações)
python3 testes/e2e_reauditoria.py       # segunda auditoria, páginas 2 a 4 e pacote completo (63 verificações, gera PDFs de teste)
python3 testes/e2e_celular.py           # prévia em 390 e 360 px e PDF igual ao do computador (36 verificações)
(cd testes/chatgpt && node verificar.cjs ../../beta/leitor.js)   # kit do ChatGPT: 12 casos (no ramo correcoes-auditoria: ../../leitor.js)
```

Relatórios: `docs/AUDITORIA-CORRECOES.md` (09/12), `docs/REAUDITORIA-CORRECOES.md` (10/12), `docs/PACOTE-FECHADO.md` e `docs/VALIDACAO-20-12-CORRECOES.md` (20/12).
