# Correções da auditoria de 09/12/2026

Relatório do Claude para a nova auditoria do ChatGPT.

| | |
|---|---|
| Versão auditada | `b9c63cb` (cópia de segurança no ramo `backup-versao-auditada`) |
| Ramo das correções | `correcoes-auditoria` |
| Versão para teste | https://drika1974.github.io/cotacao-binge/beta/ |
| Versão em uso (sem mudança) | https://drika1974.github.io/cotacao-binge/ |
| Testes | `node testes/leitor.test.js` (28 casos) e `python3 testes/e2e_auditoria.py` (29 casos). Todos passaram. |

O pacote técnico em ZIP mencionado na auditoria **não chegou ao Claude**: só o relatório em PDF foi enviado. As correções foram feitas a partir do PDF. Os testes do ChatGPT ainda precisam ser rodados quando o ZIP for enviado (ver [PENDENCIAS.md](../PENDENCIAS.md)).

## 1. Prioridade máxima: onde o preço pode mudar (página 3)

| Situação da auditoria | O que foi feito | Teste |
|---|---|---|
| **Subtotal e taxas**: o PDF exibiu R$ 1.200 em vez de R$ 1.480 | Novo `precos()` em `leitor.js` classifica cada valor do print pelo rótulo: total, subtotal/tarifa, taxas, parcela, cobertura, preço ou sem rótulo. Usa o **total**. Se subtotal + taxas não fecharem com o total, marca **conflito** (pendência crítica até a agente confirmar). Se só houver tarifa e taxas, soma e avisa. | e2e 1, unit 1–3 |
| **Moeda estrangeira**: EUR 850 virou R$ 850 | O valor em moeda estrangeira **não** vai para o campo em reais. O item guarda moeda e valor original, mostra "Preço no print: EUR 850,00" e um campo de **câmbio**, que calcula o valor em reais. Até haver valor em reais, é pendência crítica. | e2e 2, unit 4–5 |
| **Seguro**: cobertura de R$ 100 mil entrou como preço | Valores perto de "cobertura, DMH, despesas médicas, limite, bagagem, cancelamento…" e valores com "mil" são classificados como **cobertura** e nunca viram preço. No seguro, valores redondos em moeda estrangeira (ex.: USD 60.000) também são cobertura. **Nunca se escolhe o maior valor:** com vários valores sem rótulo, o campo fica em branco e a agente vê os candidatos. | e2e 3, unit 6–9 |
| **Troca do print**: o novo voo custava R$ 2.400 e ficou R$ 1.200 | Cada item guarda quais campos vieram da leitura (`_auto`). Ao trocar o print, esses campos são **lidos de novo**. A mudança de valor aparece em "Confira". Um valor **digitado pela agente é preservado**; se o novo print mostrar outro valor, ela é avisada. Voos editados à mão não são substituídos (com aviso). Se o novo print não tiver preço claro, o valor antigo é **apagado**, em vez de continuar. | e2e 4 |
| **Hotel sem preço**: o total do pacote ficou só com o voo | Item sem preço vira **pendência crítica** e o total não é exibido. Nova opção por item: **"Sem custo adicional (cortesia ou já incluído em outro item)"**. | e2e 5 |
| **Hotéis alternativos**: os dois somados em R$ 7.180 | Com mais de um voo, hotel ou seguro marcado no pacote, o sistema pergunta. O padrão é tratar como **alternativas**: cada combinação vira uma **opção de pacote** com o seu total (ex.: R$ 4.680 ou R$ 3.980). A caixa "Não: somar todos (estadias em cidades diferentes)" soma tudo. | e2e 6 |
| **Ponto decimal**: 1234.56 virou R$ 124.936 | Novo `numero()` entende 1.234,56 / 1234,56 / 1234.56 / 1,234.56 / 1.234. Ao sair do campo, o valor é **normalizado** para 1.234,56. Um valor que não pode ser interpretado fica em vermelho e vira pendência crítica. | e2e 7, unit 12–19 |

### Proteger a proposta antes do envio (página 5, item 1)

- **Painel de pendências** na tela de conferência:
  - **Críticas**, em vermelho: item sem preço, valor inválido, moeda sem câmbio, conflito de total, preço por pessoa sem total, bagagem não informada.
  - **"Confira"**, em amarelo: avisos da leitura, tarifa não reembolsável, cliente, data ou passageiros em branco, trecho incompleto.
- Com pendência crítica, **"Baixar PDF" e "Baixar imagem" ficam bloqueados**. Aparece **"Baixar rascunho (com marca)"**, que gera o PDF com a marca d'água "RASCUNHO · NÃO ENVIAR" e o nome do arquivo começando por "RASCUNHO -".
- A cotação **continua sendo salva** no histórico como rascunho, mesmo incompleta.

## 2. Leitura (páginas 2 e 4)

| Situação | O que foi feito | Teste |
|---|---|---|
| **PDF da Reserva Fácil**: a imagem lia 0–2 de 4 trechos e o texto do PDF lia 4 de 4 | A agente pode **anexar o PDF da operadora** (ou arrastá-lo, ou colá-lo) no item. O texto selecionável é extraído com pdf.js (arquivos locais em `pdfjs/`, sem depender de outro site), agrupado por linha e passado ao mesmo interpretador. A miniatura mostra a 1ª página. | e2e 8 |
| Código de voo colado ao número no OCR (LA8148, LAB8147) | O interpretador aceita código sem espaço e corrige "B" lido no lugar de "8". | unit 22 |
| **Ida e volta no mesmo dia** (GIG–GRU): virou conexão de 10h e "somente ida" | Quando o último trecho volta à cidade de origem, é ida e volta, e a virada fica no **maior intervalo** entre trechos (não mais só acima de 24 h). Sem retorno à origem, continua a regra de 24 h. | unit 20–21 |
| **Bagagem marcada por padrão e comum a todas as opções** | A bagagem saiu do passo 2 e foi para **cada opção de voo**, **sem nada marcado**. É pendência crítica até a agente marcar o que a tarifa inclui. Se as opções tiverem franquias diferentes, a folha mostra a bagagem **por opção**. | e2e 1 |
| **"direto" quando faltava o dado de paradas** | "direto" só aparece quando a leitura sabe: trecho de tabela, que é um segmento, ou texto "Voo direto". Trechos digitados à mão não mostram nada. Paradas lidas ("1 parada") continuam aparecendo. | visual |
| **"Sem café da manhã" virou "Café da manhã"** | Os dois formatos de hotel usam a mesma lista de regimes, com "sem café" testado antes de "café". | unit 23 |
| **Prazo de reembolso até 01/03/2027 desapareceu** | Novo campo do hotel "Reembolsável até". A folha mostra a etiqueta "Reembolsável até 01/03/2027". | unit 24 |
| **Passeio**: data e duração repetidas no título | Data, horário, dia da semana e duração saem do nome. A duração vai para os detalhes ("Duração: 4 horas") e as linhas do título não se repetem nos detalhes. | unit 26 |

## 3. Histórico e apresentação (página 4)

| Situação | O que foi feito | Teste |
|---|---|---|
| **Falha de gravação mostrou "Cotação salva"** | A gravação local é **conferida lendo de volta**. No banco do Claude, o documento é relido após salvar. Se falhar, aparece em vermelho: "A cotação NÃO foi salva no histórico (motivo). Baixe o PDF antes de sair desta página." | e2e 9 |
| **Aviso interno sumia ao reabrir** | Os avisos da leitura (`leitura`), os conflitos (`conf`) e os alertas (`alertas`) de cada item são **salvos junto com a cotação** e reaparecem ao abrir pelo histórico. | código (`state()`/`load()`) |
| **PDF longo: preço na página 1 e contato na página 2** | A quebra de página trata o bloco final (último valor ou total do pacote, validade, observações, aviso de seguro, contato e rodapé) como um bloco só. | e2e 10 |
| **Mostrar a validade quando informada** | Novo campo "Validade da cotação" no passo 3. Aparece logo abaixo do valor. | e2e 10 |

## 4. Compatibilidade preservada

- Cotações salvas antes desta versão continuam abrindo: o formato antigo (`opts`) e o formato v2 são convertidos. A bagagem antiga, que era geral, vai para cada voo.
- A identidade visual da folha (cores, fontes, logo, modelo para celular de 110 mm) não mudou.
- A leitura por imagem (Tesseract, no navegador e sem IA) continua igual. O PDF com texto é um caminho adicional.

## 5. Onde discordo ou adaptei a recomendação

1. **Hotéis alternativos.** A auditoria sugere perguntar se são alternativas ou estadias cumulativas. Mantive a pergunta, mas com **"alternativas" como padrão**, porque é o caso mais comum na Binge (comparar hotéis para o cliente escolher). Somar exige marcar a caixa de propósito, o que evita repetir o erro de R$ 7.180.
2. **Preço por pessoa.** Quando o print mostra "R$ 650 por pessoa", o sistema **não multiplica sozinho**: crianças e bebês costumam ter preço diferente. O valor fica com pendência crítica até a agente digitar o total.
3. **Comparar com outras ferramentas de leitura.** Não implementei agora. A comparação precisa dos prints reais mais usados pela Binge, com erros registrados por campo, e o ganho do PDF com texto já resolve o caso da Reserva Fácil. Ficou em [PENDENCIAS.md](../PENDENCIAS.md).
4. **Versão de segurança.** A auditoria pede uma versão de segurança. O proxy desta sessão recusou o envio de **tags** ao GitHub, então a cópia foi feita como o **ramo** `backup-versao-auditada`, no mesmo commit `b9c63cb`.

## 6. Arquivos alterados

- `index.html`: formulário, folha, pendências, pacote, histórico, PDF com texto e exportação.
- `leitor.js`: `precos()`, `numero()`, ida e volta, hotel, passeio, código colado.
- `pdfjs/`: pdf.js 3.11.174, local.
- `testes/`: testes, exemplos fictícios e instruções.
- `docs/AUDITORIA-CORRECOES.md` (este arquivo), `PENDENCIAS.md` e `README.md`.
