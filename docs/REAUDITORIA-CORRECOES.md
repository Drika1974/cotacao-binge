# Correções da segunda auditoria (10/12/2026)

Relatório do Claude para a próxima validação do ChatGPT.

| | |
|---|---|
| Versão auditada | beta `1caf0e4` (ramo `main`, pasta `/beta/`) |
| Ramo das correções | `correcoes-auditoria` |
| Versão para teste | https://drika1974.github.io/cotacao-binge/beta/ |
| Versão em uso | https://drika1974.github.io/cotacao-binge/ e o gerador dentro do Claude. **Nenhuma das duas foi alterada.** |
| Exemplos | Todos fictícios, em `testes/exemplos/reauditoria/`. Nenhum documento real de operadora entrou no repositório. |

## 0. Resultado dos testes (contra os arquivos da beta)

Todos os testes procuram primeiro `beta/index.html` e `beta/leitor.js`. Só usam a raiz quando a pasta `beta/` não existe (no ramo `correcoes-auditoria`, onde a raiz já é a versão nova). A primeira linha de cada teste mostra o arquivo testado. `BINGE_SITE=...` (navegador) e `LEITOR=...` (interpretador) forçam outro caminho.

| Sequência | Antes (beta 1caf0e4) | Depois |
|---|---|---|
| Kit do ChatGPT, `testes/chatgpt/verificar.cjs` | 12/12 | 12/12 (0 divergências) |
| Roteiro do ChatGPT 01–15, `testes/e2e_roteiro_chatgpt.py` | 34/34 | 35/35 |
| `testes/e2e_auditoria.py` | 29/29 | 30/30 |
| `testes/leitor.test.js` | 28 antigos + 12 novos: **8 falhas** | 40/40 |
| Testes do ramo `ajuste/voos-mes-abreviado`, agora em `testes/chatgpt/voos.test.js` | **3/5** (falhavam a virada do ano e o segundo print) | 5/5 |
| Novo: `testes/e2e_reauditoria.py` (páginas 2 a 4 do relatório) | não rodava | 33/33 |

Os casos antigos que mudaram de texto foram ajustados para a regra nova (seção 2.4), sem tirar verificação: os testes do roteiro 01 e da auditoria 1 agora conferem que o valor por pessoa fica **oculto** com pendência e **aparece** depois da conferência.

## 1. Valores exibidos, antes e depois

Gerados por `testes/antes_depois.py` (resultado em `testes/evidencias/reauditoria/antes-depois.json`), com 2 adultos.

| Exemplo fictício | Antes | Depois |
|---|---|---|
| `ita_sem_milhar.pdf` "Total US$ 3463,20", câmbio 5,20 | **R$ 1.799,20** (lia 346) | R$ 18.008,64, depois de marcar bagagem e conferir os trechos |
| `hotel_4800.pdf` "Total R$ 4800,00" | **R$ 480,00**, PDF liberado | R$ 4.800,00 |
| `hotel_pp_antes.pdf` "Valor por pessoa R$ 900,00" | R$ 900 como total, **R$ 450 por pessoa**, PDF liberado | Bloqueado, sem valor por pessoa. Com "Multiplicar por 2 pessoas": R$ 1.800,00 |
| `hotel_pp_depois.pdf` "R$ 900,00 por pessoa" | R$ 900 e R$ 450 por pessoa | Igual ao anterior: bloqueado, depois R$ 1.800,00 |
| `hotel_usd_pp.pdf` "USD 900,00 por pessoa", câmbio 5,00 | **R$ 4.500 como total**, PDF liberado | Pendência continua depois do câmbio. Multiplicado: R$ 9.000,00 |
| `hotel_diaria.pdf` "Diária R$ 300,00" | **R$ 300 como total das 4 noites**, PDF liberado | Bloqueado. "Multiplicar por 4 noites": R$ 1.200,00 |
| `hotel2.png` EUR 850, câmbio 6,200 | **R$ 5.270.000,00**, PDF liberado | R$ 5.270,00. Trocar para 6,1234: R$ 5.204,89. "6,12x": valor apagado e bloqueado |
| `voos_colados.pdf` "AZ67526/07/2026" | **AZ 6752 em 06/07** | AZ 675 em 26/07, com a linha original e confirmação obrigatória |
| `voo_data_errada.pdf` partida 06/07, chegada 27/07 | aceito sem aviso | "Duração improvável (495 h)", bloqueado até corrigir ou conferir |

PDFs de teste em `testes/evidencias/reauditoria/`: `p2-ita-sem-milhar.pdf`, `p3-hotel-por-pessoa.pdf`, `p3-hotel-diaria.pdf`, `p3-hotel-euro-cambio.pdf` e `p4-voos-colados.pdf`. O resultado completo de cada verificação está em `resultado.json`.

## 2. O que foi corrigido

### 2.1 Preços sem ponto de milhar (página 2)

- `leitor.js`, `precos()`: a expressão agora lê o número inteiro. Aceita `3463,20`, `3.463,20`, `3463.20` e `3,463.20`, e não corta um número no meio (`4800,00` deixava de ser `480`).
- Valor ambíguo continua sem ser escolhido: o campo fica em branco e o PDF bloqueado.

### 2.2 Por pessoa e diária (página 3)

- O leitor reconhece "por pessoa" antes ou depois do valor, e "diária" ou "por noite".
- Nesses casos o item fica com **pendência crítica** e a folha mostra "Valor por pessoa · total a confirmar" (ou "da diária"). O valor por pessoa da proposta some enquanto houver qualquer pendência crítica, para nunca dividir de novo um valor que já é por pessoa.
- O formulário oferece dois botões: **"Multiplicar por N pessoas/noites"** e **"O valor já é o total"**. Digitar o valor à mão também resolve.
- Em moeda estrangeira, o câmbio converte o valor, mas **a pendência por pessoa continua**. A multiplicação é feita sobre o valor de origem: base × N × câmbio.

### 2.3 Câmbio em campo próprio (página 3)

- O câmbio aceita até 3 casas antes da vírgula e até 6 depois, entre 0,01 e 100. `6,200` é 6,20 (antes virava 6.200).
- Mudar o câmbio **recalcula** o valor (6,1234 → R$ 5.204,89). Câmbio inválido **apaga** o valor que tinha vindo do câmbio e bloqueia o envio.
- Mudar o câmbio não apaga mais as outras pendências do item (por pessoa, preço divergente).

### 2.4 Número de voo colado à data (página 4)

- `separaVooDia()` testa as formas possíveis de separar os dígitos ("AZ67526/07" pode ser AZ 6752 em 6/07 ou AZ 675 em 26/07). Fica a única forma em que a duração até a chegada é plausível (entre 20 min e 20 h). Se nenhuma ou mais de uma servir, o trecho vira dúvida.
- Todos os trechos são validados: duração, aeroporto faltando, trecho que não começa onde o anterior terminou, partida antes da chegada anterior. Cada problema mostra **a linha original lida** e bloqueia o envio.
- **Trechos lidos de imagem** (print ou PDF sem texto) pedem a confirmação "Conferi número, data, horário e aeroportos" antes de liberar.
- Incorporado o `lerMesAbreviado` do ramo `ajuste/voos-mes-abreviado`, com a correção da virada do ano entre prints. Os 5 testes do ramo passam.

### 2.5 Bagagem ao trocar o print (página 4)

- Quando o print de um voo que já tinha trechos é trocado, a bagagem marcada é limpa, a conferência dos trechos volta a ser exigida e aparece "Confirme de novo a bagagem".

### 2.6 Proposta vazia (página 4)

- Sem nenhum serviço, ou sem nenhum preço resolvido, o PDF e a imagem ficam bloqueados ("Inclua pelo menos um serviço" / "Nenhum serviço tem preço confirmado"). Só sai rascunho com marca d'água.

### 2.7 Mesmas regras em PDF, PNG e cotação reaberta

- O PDF e o PNG usam a mesma verificação. Uma cotação reaberta pelo histórico é verificada de novo ao abrir (teste P5-1). Dados incompletos só saem como rascunho.

## 3. Onde discordo ou adaptei a recomendação

1. **Conferência obrigatória de todo voo lido de imagem.** O relatório pede confirmação "em caso de dúvida". Exigi para todo trecho vindo de imagem, porque um erro de reconhecimento que troca um dígito do número do voo (AZ 674 por AZ 671) não tem como ser percebido pelo sistema: a duração e a sequência continuam coerentes. O custo é um clique por cotação. PDF com texto selecionável não pede essa conferência.
2. **"Multiplicar por N pessoas" só aparece quando todos são adultos.** Com crianças ou bebês a tarifa muda por idade, então o botão some e a página pede o total (teste P3-1). Continua valendo a decisão da primeira auditoria de não multiplicar sozinho: a multiplicação só acontece com um clique da agente.
3. **Valor por pessoa oculto com qualquer pendência crítica**, não só com a de tarifa. Assim nenhuma divisão sai de um total ainda não confirmado.

## 4. Ainda não testado (fora do alcance daqui)

- Celular físico (Android e iPhone), envio pelo WhatsApp e abertura do PDF no aparelho do cliente.
- Prints reais de outras operadoras (Oner, Azul Viagens, Trend) e Reserva Fácil real em imagem.
- Histórico compartilhado com duas contas (Adriana e Thalyta).
- Tarifas por idade (criança e bebê) e as regras de câmbio da Binge.

## 5. Arquivos alterados

- `leitor.js`: `precos()`, `separaVooDia()`, `lerTabela()`, `lerMesAbreviado()`, validação dos trechos em `montar()`.
- `index.html`: câmbio, tarifa por pessoa ou diária, conferência dos trechos, bagagem ao trocar print, proposta vazia, valor por pessoa oculto com pendência.
- `testes/`: `e2e_reauditoria.py` (novo), `chatgpt/voos.test.js` (novo), 12 casos novos em `leitor.test.js`, exemplos em `exemplos/reauditoria/`, evidências em `evidencias/reauditoria/`, todos os testes apontando para a beta.
- `docs/REAUDITORIA-CORRECOES.md` (este arquivo), `PENDENCIAS.md`, `README.md`.
