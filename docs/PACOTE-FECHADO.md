# Pacote fechado (20/12/2026)

Novo na beta, depois da segunda auditoria. Pedido da Adriana: algumas operadoras cotam o pacote inteiro (voo, hotel, traslado e seguro) e mostram só o preço total.

## Duas formas de montar a cotação (21/12/2026)

No topo do passo 1 a agente escolhe:

- **Montar por produto:** como antes. Cada serviço tem o seu preço, e dá para somar em pacote com "Montar pacote".
- **Pacote completo da operadora:**
  - uma caixa própria para colar o print do pacote, com o campo **Valor total do pacote**;
  - todos os serviços entram como incluídos e nenhum pede preço separado;
  - a conferência dos passageiros fica nessa mesma caixa.
  - Se o gerador não reconhecer o formato do print, ele avisa. A agente confere os voos, digita o total e adiciona o hotel, o traslado ou o seguro à mão; eles também entram como incluídos.
  - Funciona também para pacote sem voo (hotel + traslado, por exemplo).

Se o print de pacote for colado em "Montar por produto", o gerador muda sozinho para "Pacote completo" e avisa. Voltar para "Montar por produto" bloqueia o envio até cada serviço ter o seu preço.

## Como funciona

- O print do pacote pode ser colado no item de voo ou no de hotel. O gerador reconhece o pacote pela linha "Preço total da reserva" (ou "total do pacote").
- O que ele lê:
  - os voos (linhas no formato `GRU 08:30 - MIA 16:10 12/04/2027 - 12/04/2027`);
  - o hotel, com as noites e o regime ("Somente quarto" vira "Sem café da manhã");
  - o traslado e o seguro;
  - o número de adultos.
- Cada serviço entra como **incluído**, e o preço total fica no item de voo. "Montar pacote" já vem marcado, e a proposta mostra só o valor total do pacote, o valor por pessoa e as parcelas.
- O total é conferido com a soma das partes (tarifa + encargos + taxas). Se não bater, ou se não for lido, o envio fica bloqueado até a agente conferir.
- Se a agente desmarcar "Montar pacote", o envio é bloqueado: o valor do voo é do pacote inteiro.
- Continua exigido:
  - marcar a bagagem, porque no print ela aparece só como ícone;
  - conferir os trechos lidos de imagem;
  - informar as parcelas.
- Com criança ou bebê, ou quando os passageiros do print não batem com os da cotação, o envio fica bloqueado até a agente conferir se o total cobre todos (ver `docs/VALIDACAO-20-12-CORRECOES.md`).
- Quando a data de saída do print não bate com o check-out do hotel, aparece um aviso para conferir as noites.

## Correção de 21/12/2026

- **Problema:** um print real de pacote (Campinas → Salvador) não foi reconhecido. A linha "Preço total da reserva" não estava no print, ou não foi lida.
- **Correção:**
  - O pacote agora também é reconhecido pela estrutura: voos no formato "origem hora - destino hora data - data", junto com hotel, traslado ou seguro.
  - Em "Pacote completo da operadora" a leitura é sempre tentada.
  - Sem o total, o gerador avisa e bloqueia até a agente digitar o "Valor total do pacote".
  - Traslado de "chegada e saída" (in/out) vira "Aeroporto → Hotel → Aeroporto (chegada e saída)", com city tour e concierge nos detalhes.
- **Testes:**
  - P10-1 e P10-2 no navegador;
  - 5 casos no leitor;
  - exemplo fictício `testes/exemplos/pacote/pacote_sem_total.png`.

## Aluguel de carro (21/12/2026)

- Novo produto **"Aluguel de carro"**, com estes campos:
  - carro;
  - locadora;
  - retirada;
  - devolução;
  - o que inclui.
- Dá para usar em "Montar por produto", com print avulso ou digitando.
- No pacote completo, uma linha como "BMW 4 SERIES OR SIMILAR - ALAMO 28/12/2026 - 02/01/2027" vira o carro "BMW 4 Series ou similar", da locadora Alamo, com as datas de retirada e devolução. Ele entra como incluído, e o gerador não inventa traslado.
- A volta de um pacote pode ter conexão longa, por isso a duração considerada improvável passou de 30 h para 48 h. Exemplo: Las Vegas → São Paulo em 31 h.
- **Testes:** P12 no navegador e 4 casos no leitor. Exemplo fictício: `testes/exemplos/pacote/pacote_carro.png`.

## Testes

- `testes/leitor.test.js`: 9 casos novos (49 no total).
- `testes/e2e_reauditoria.py`: casos P6 a P8 (63 verificações no total). O P8 cobre a escolha "Pacote completo": print na caixa do pacote, correção do total, print não reconhecido, pacote sem voo, reabertura pelo histórico e pacote vazio.
- Exemplos fictícios em `testes/exemplos/pacote/`; PDF de teste em `testes/evidencias/reauditoria/p6-pacote-fechado.pdf`.
- O print real que deu origem à mudança não entrou no repositório.

## Limites

- Só o formato de pacote em que cada voo aparece como "origem hora - destino hora data - data". Outros formatos de pacote precisam de exemplo.
- Não lê companhia aérea nem número do voo, porque esse print não traz.
