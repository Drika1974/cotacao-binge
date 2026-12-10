# Correções da auditoria de 09/12/2026

Relatório do Claude para a nova auditoria do ChatGPT.

| | |
|---|---|
| Versão auditada | `b9c63cb` (cópia de segurança no ramo `backup-versao-auditada`) |
| Ramo das correções | `correcoes-auditoria` |
| Versão para teste | https://drika1974.github.io/cotacao-binge/beta/ |
| Versão em uso (sem mudança) | https://drika1974.github.io/cotacao-binge/ |
| Testes | Kit do ChatGPT `testes/chatgpt/verificar.cjs` (0 divergências em 12), roteiro do ChatGPT `testes/e2e_roteiro_chatgpt.py` (34/34), `testes/leitor.test.js` (28/28) e `testes/e2e_auditoria.py` (29/29). |

O pacote técnico do ChatGPT (`Testes_Binge_Travel.zip`) chegou depois da primeira rodada. Está em `testes/chatgpt/`, só com exemplos fictícios, e foi rodado contra esta versão. Veja a seção 0.

## 0. Resultado do pacote técnico do ChatGPT

**Testes automáticos de interpretação** (`testes/chatgpt/verificar.cjs`):

| Versão | Divergências |
|---|---|
| Auditada (`b9c63cb`) | 7 de 12 (igual a `resultado-original.txt`) |
| Primeira rodada de correções, sem o kit | 3 de 12 |
| **Esta versão** | **0 de 12** |

As três últimas divergências foram corrigidas assim:

- **Códigos IATA isolados** ("GRU - GIG") passaram a ser reconhecidos. Com isso, a rota ganha as cidades e o retorno no mesmo dia vira volta.
- **A cobertura do seguro** mantém o limite ("Cobertura médica R$ 100.000,00") em vez de apagá-lo.

**Roteiro no navegador** (`testes/e2e_roteiro_chatgpt.py`, casos 01 a 15 do LEIA-ME, com os 8 prints do kit): **34 de 34 verificações passaram.**

| Caso | Verificação | Resultado |
|---|---|---|
| 01 | R$ 1.480 no total e R$ 740 por pessoa | ✅ passou |
| 01 | Somente item pessoal, sem mala de 10 kg automática | ✅ passou |
| 02 | Ida e volta no mesmo dia, GRU–GIG–GRU | ✅ passou |
| 02 | Sem conexão fictícia | ✅ passou |
| 02 | Total R$ 2.400 | ✅ passou |
| 03 | R$ 1.480 e aeroportos identificados | ✅ passou |
| 03 | Não presume bagagem: pendência e envio bloqueado | ✅ passou |
| 04 | Quatro noites, dois adultos, café, não reembolsável, R$ 3.200 | ✅ passou |
| 04 | Tarifa não reembolsável aparece em "Confira" | ✅ passou |
| 05 | Sem café e reembolso até 01/03/2027 | ✅ passou |
| 05 | EUR 850 exige confirmação para converter (bloqueado, sem R$ 850) | ✅ passou |
| 06 | Cobertura R$ 100.000 separada do preço de R$ 320 | ✅ passou |
| 07 | R$ 240, data 12/03 e duração de 4 horas sem repetição no título | ✅ passou |
| 08 | R$ 180, privativo, aeroporto para hotel em 10/03 | ✅ passou |
| 09 | Ao trocar voo1 por voo2 o preço passa a R$ 2.400 | ✅ passou |
| 09 | A mudança aparece em "Confira" | ✅ passou |
| 09 | Preço manual divergente: exige confirmação e bloqueia | ✅ passou |
| 09 | Depois de confirmar, mantém o valor manual e libera | ✅ passou |
| 10 | Pacote R$ 4.680 e R$ 2.340 por adulto | ✅ passou |
| 10 | Sem o preço do hotel: total incompleto bloqueado | ✅ passou |
| 11 | Hotel digitado 1234.56: conjunto R$ 2.714,56 (nunca R$ 124.936) | ✅ passou |
| 12 | Totais alternativos R$ 4.680 e R$ 3.980 | ✅ passou |
| 12 | Soma os dois só quando confirmados como cumulativos (R$ 7.180) | ✅ passou |
| 13 | Pacote com nove passeios: R$ 5.760 | ✅ passou |
| 13 | Paginação com total e contato na mesma página | ✅ passou |
| 13 | PDF e PNG gerados (uma imagem por página) | ✅ passou |
| 14 | Reabrir preserva a cotação e os alertas | ✅ passou |
| 14 | Cópia exige revalidar preços e condições | ✅ passou |
| 14 | Depois de conferir, a cópia é liberada com o novo preço | ✅ passou |
| 14 | Original isolado da cópia (R$ 3.200 x R$ 3.500) | ✅ passou |
| 14 | Excluir a cópia mantém o original | ✅ passou |
| 15 | Sem confirmação falsa | ✅ passou |
| 15 | Permite tentar de novo e então confirma | ✅ passou |
| -- | Nenhum erro de JavaScript | ✅ passou |

Ambiente: Chromium (Playwright), página servida localmente a partir da raiz do repositório, com html2canvas e jsPDF locais. O script grava um JSON e telas de evidência numa pasta temporária.

Os **casos 16 e 17** (criança, bebê, tarifa individual, taxas locais, juros, duas contas, celular real e WhatsApp) continuam pendentes. Eles dependem de decisões comerciais e de aparelhos reais (ver seção 7).

### Itens do LEIA-ME tratados nesta rodada

- **Ajuste manual divergente:** um valor digitado que diverge do novo print vira **pendência crítica** ("Confirme qual vale"). O botão "O valor está certo" preserva a edição confirmada.
- **Bagagem:** começa desconhecida. Só é pré-marcada quando o print diz claramente ("somente item pessoal", "bagagem de mão 10 kg", "bagagem despachada / 23 kg"), e sempre com aviso para conferir. Sem esse texto, nada é presumido e o envio fica bloqueado.
- **Linhas descartadas:** linhas que parecem voo mas não foram interpretadas geram o aviso "N linha(s) parecida(s) com voo não foram lidas". A quantidade de trechos lidos (ida e volta) também é avisada.
- **Número do voo colado à data** (LA350010/03/2027) passou a ser aceito.
- **PDF sem texto selecionável:** as páginas são lidas como imagem (OCR), com aviso. Os dois caminhos passam pela mesma conferência de moeda e de trechos.
- **Imagem de origem ao lado da folha** na tela de conferência, com zoom ao clicar.
- **Histórico:**
  - botão **"Tentar de novo"** quando a gravação falha;
  - a mensagem diz se ficou **só neste navegador** ou no histórico compartilhado;
  - **duplicatas** exigem confirmar preços, prazos e condições antes de liberar o envio;
  - alertas e pendências são preservados ao reabrir e ao duplicar.
- **Dados internos:** os textos lidos não ficam mais em `window.__leituras`. Os endereços temporários das imagens (`blob:`) são liberados ao remover o print ou começar uma cotação nova. Nada interno entra na folha do cliente.
  - Para os testes, `window.__binge` expõe apenas funções de cálculo, sem dados.
- **Parcelamento com juros:** caixa "Parcelado com juros" no item e no pacote. A folha diz "em até Nx no cartão de crédito (com juros)" em vez de prometer "sem juros".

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

## 7. Decisões comerciais que faltam (para a Binge)

1. **Câmbio.** Qual taxa usar (comercial, turismo, a da operadora), se há margem sobre o câmbio e como arredondar. Hoje a agente digita o câmbio ou o valor em reais. Nada é presumido.
2. **Parcelamento por operadora.** Número máximo de parcelas e quando há juros. Hoje é digitado por item ou por pacote.
3. **Crianças e bebês.** Como mostrar a composição (valor por adulto, criança e bebê). Hoje o "valor por pessoa" só aparece quando todos são adultos.
4. **Texto padrão da validade** da cotação e por quanto tempo ela vale.
5. **Cortesia ou serviço incluído em outro preço.** A folha mostra "Incluído · sem custo adicional". Falta confirmar se a Binge quer textos diferentes para os dois casos.
6. **Custo, comissão e margem.** Não foram criados. Se forem, ficam fora da folha do cliente, só para a equipe.
7. **Quando substituir a versão em uso** (raiz do site e gerador dentro do Claude) pela beta.

## 6. Arquivos alterados

- `index.html`: formulário, folha, pendências, pacote, histórico, PDF com texto e exportação.
- `leitor.js`: `precos()`, `numero()`, ida e volta, hotel, passeio, código colado.
- `pdfjs/`: pdf.js 3.11.174, local.
- `testes/`: testes, exemplos fictícios, kit do ChatGPT (`testes/chatgpt/`) e roteiro no navegador.
- `docs/AUDITORIA-CORRECOES.md` (este arquivo), `PENDENCIAS.md` e `README.md`.
