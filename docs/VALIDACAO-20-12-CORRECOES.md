# Correções pedidas na validação de 20/12/2026

Validação do ChatGPT sobre a beta `f72027e`. As correções estão só na pasta `beta/` (e no ramo `correcoes-auditoria`). A versão principal não mudou.

## Resultado dos testes (contra `beta/`)

| Sequência | Antes (f72027e) | Agora |
|---|---|---|
| `testes/leitor.test.js` | 49/49 | 51/51 (2 casos novos de pacote com criança) |
| `testes/chatgpt/voos.test.js` | 5/5 | 5/5 |
| `testes/chatgpt/verificar.cjs` (kit) | 12/12 | 12/12 |
| `testes/e2e_reauditoria.py` | 42/42 | 50/50 (P7-1 a P7-3, pacote com criança) |
| `testes/e2e_roteiro_chatgpt.py` | 35/35 | 35/35 |
| `testes/e2e_auditoria.py` | 30/30 | 30/30 |
| Novo: `testes/e2e_celular.py` | não existia (falharia: folha com 416 px em tela de 390 px) | 36/36 |

## 1. Prévia no celular

- **Problema:** a folha da prévia tem 416 px, a mesma largura usada para gerar o PDF. Numa tela de 390 px ela passava da tela e cortava o lado direito, inclusive os horários.
- **Correção:** em telas mais estreitas que a folha, a prévia é reduzida por inteiro, na proporção da tela. A margem da página também diminui no celular, para a folha usar quase toda a largura.
  - 390 px: escala 0,89, menor letra com 7,7 px.
  - 360 px: escala 0,82, menor letra com 7,1 px.
  - Nenhum elemento passa da borda e a página não rola para o lado.
- **Exportação:** na hora de gerar o PDF ou a imagem, a redução é tirada e depois volta. O PDF baixado no celular sai com as mesmas páginas e o mesmo tamanho do PDF do computador; o teste compara os dois.
- **Não mudou:** no computador a folha continua no tamanho normal. O zoom com os dedos continua permitido.
- **Evidências:** `testes/evidencias/celular/` (capturas em 390 px, PDF e `resultado.json`).

## 2. Pacote fechado com crianças

- O leitor agora conta adultos, crianças e bebês no print do pacote. Ele marca quando o print cita criança sem dizer quantas.
- O preço total do pacote só vale para a composição de passageiros cotada. A proposta fica **bloqueada** quando:
  - a cotação tem criança ou bebê;
  - o print cita criança sem número;
  - o print não mostra os passageiros;
  - os passageiros do print não batem com os da cotação.
- Para liberar, a agente marca no item de voo: "Conferi: o preço total do pacote cobre N adultos, N crianças, com as idades informadas".
  - A conferência vale só para aquela composição. Se o número de passageiros mudar, o bloqueio volta.
  - Com criança, o valor por pessoa não aparece, porque dividir o total por igual estaria errado.
- Pacote só com adultos, igual ao print, não pede essa conferência extra.
- **Testes:**
  - P7-1, com 2 adultos e 1 criança: lido, bloqueado, conferido, liberado, PDF gerado e bloqueado de novo ao mudar para 2 crianças.
  - P7-2: print com 2 adultos e cotação com criança, bloqueado.
  - P7-3: só adultos, sem bloqueio extra.
- **Exemplo fictício:** `testes/exemplos/pacote/pacote_criancas.png`. Não tenho um print real de pacote com criança. Quando houver, vale rodar de novo, porque a operadora pode escrever de outro jeito ("chd", "menor", idade ao lado).

## 3. Biblioteca de PDF (jsPDF)

- **Antes:** jsPDF 2.5.1, carregado do cdnjs. O `npm audit` apontava 1 alerta crítico no jsPDF (que vai até a 4.2.0) e 1 alto no DOMPurify, que é dependência opcional dele.
- **Quais alertas se aplicam:** o gerador usa só `new jsPDF`, `addPage`, `addImage` (com uma imagem JPEG que a própria página desenha) e `output('blob')`.
  - Os alertas tratam de `html()`, `addJS`, AcroForm, imagens BMP/GIF vindas de fora, metadados XMP, abrir em nova janela e leitura de arquivos no Node.
  - Nada disso é usado, e nenhum dado de fora entra no PDF como código ou como imagem não tratada.
  - O DOMPurify só é usado pelo `html()`, que o gerador não chama.
  - Conclusão: o risco real era baixo, mas não há motivo para ficar numa versão com alertas.
- **Agora:** jsPDF 4.2.1, a versão mais recente.
  - O arquivo fica junto com a página, em `beta/lib/jspdf.umd.min.js`, com a licença ao lado. Não depende mais do cdnjs.
  - `npm audit` dá 0 vulnerabilidades.
- **Teste da exportação:**
  - Todos os PDFs dos testes saem com "Producer: jsPDF 4.2.1".
  - O caso 13 do roteiro gera 2 páginas.
  - Os PDFs do celular e do computador saem iguais.
- O html2canvas 1.4.1 continua no cdnjs. É a versão mais recente e não tem alertas.

## Pendências que continuam

- Celular físico e envio pelo WhatsApp: o teste aqui simula a tela de 390 px e 360 px no Chromium, não substitui o aparelho.
- Pacote real com criança e prints de pacote de outras operadoras.
