# Pendências

Atualizado em 21/12/2026 (manhã).

**Versão de testes:** https://drika1974.github.io/cotacao-binge/beta/, na pasta `beta/` do ramo `main`. Ela tem todas as mudanças abaixo.
**Versão em uso:** a raiz do site e o gerador dentro do Claude. Nenhuma das duas mudou desde `b9c63cb`, a versão anterior às auditorias.

## Registro de alterações

Toda alteração no gerador entra aqui na mesma entrega, com a data, o que mudou, onde está e o que falta validar.

| Data | O que mudou | Onde está | O que falta validar |
|---|---|---|---|
| 09/12/2026 | Correções da primeira auditoria do ChatGPT: pendências que bloqueiam o envio, rascunho com marca d'água, câmbio, bagagem por voo e revisão de cotação duplicada. | Versão de testes | Validado pelo ChatGPT em 10/12 (103 verificações). Falta a publicação na versão em uso. |
| 10/12/2026 | Correções da segunda auditoria: preços sem ponto de milhar, preço por pessoa e por diária, câmbio, voo colado à data, bagagem ao trocar o print e proposta vazia. | Versão de testes | Validado pelo ChatGPT em 20/12. Falta a publicação na versão em uso. |
| 20/12/2026 | Leitura de pacote fechado: voo, hotel, traslado e seguro com um só preço total, todos como incluídos. | Versão de testes | Validado pelo ChatGPT em 20/12. Faltam prints de pacote de outras operadoras. |
| 20/12/2026 | Prévia sem corte no celular, bloqueio de pacote com criança até a conferência dos passageiros e jsPDF 4.2.1. | Versão de testes | Nova validação do ChatGPT, celular físico e WhatsApp, pacote real com criança. |
| 20/12/2026 | Selo "Versão de teste · 20/12" no topo da beta. | Versão de testes | Tirar o selo quando a beta for para a versão em uso. |
| 21/12/2026 | Escolha no topo entre "Montar por produto" e "Pacote completo da operadora", com caixa própria para o print e o valor total do pacote. | Versão de testes | Validação do ChatGPT e uso real pela Adriana e pela Thalyta. |
| 21/12/2026 | Caixa de juros renomeada para "Tem juros (deixe desmarcado: sem juros)", com a frase de como sai na proposta. | Versão de testes | Conferir no uso se ficou claro. |
| 21/12/2026 | Campo livre "Condições de pagamento" no pacote e em cada item, que substitui a frase das parcelas na proposta. | Versão de testes | Conferir com as condições reais de cada operadora. |
| 21/12/2026 | Pacote reconhecido mesmo sem a linha "Preço total da reserva" e traslado de chegada e saída lido como ida e volta. | Versão de testes | Refazer a cotação da Jéssica (Salvador) com o print inteiro e conferir se o total é lido. |
| 21/12/2026 | Traço pontilhado entre os horários dos voos trocado por um aviãozinho dourado. | Versão de testes | Ver a aparência no PDF aberto no celular e no WhatsApp. |
| 21/12/2026 | Abaixo do nome do cliente, só o destino e uma frase para inspirar (sugestão automática, editável). | Versão de testes | Revisar as frases sugeridas e incluir os destinos mais vendidos. |
| 21/12/2026 | Novo produto "Aluguel de carro", lido também dentro do pacote (ex.: Las Vegas com carro e sem traslado). | Versão de testes | Testar com o print real do pacote de Las Vegas e com um print avulso de locadora. |
| 21/12/2026 | Este registro de alterações e a regra de atualizá-lo em toda entrega (`CLAUDE.md`). | Só documentação | Nada a validar. |
| 21/12/2026 | Frase fixa no fim da proposta: "Esta é uma cotação, não uma reserva. Valores e disponibilidade sujeitos a alteração até a confirmação da reserva." Junto, a correção da quebra de página na prévia do celular, que calculava as páginas com a folha reduzida. | Versão de testes | A Adriana aprovar o texto da frase; conferir no celular físico um PDF de 2 páginas. |
| 21/12/2026 | Quadro do valor total (e os de valor de cada item) ficou mais compacto: menos espaço interno e valor em 18 pt em vez de 26 pt. | Versão de testes | A Adriana aprovar o novo tamanho no PDF e no celular. |
| 21/12/2026 | "Dados do cliente" virou o primeiro passo (nome, telefone/WhatsApp, data da viagem e passageiros). O telefone fica só no histórico, que agora busca por ele, e o gerador avisa se a data digitada não bate com a dos voos lidos. | Versão de testes | A Adriana e a Thalyta usarem e dizerem se falta algum dado do cliente (e-mail, cidade de saída). |
| 21/12/2026 | Leitura mais completa dos prints de pacote: o ícone lido como número (ex.: "7 ASSIST CARD") sai do nome e o quadro "Quarto" vazio some do hotel. Testado com os prints reais de Orlando e Las Vegas, que ficam fora do repositório. | Versão de testes | Testar com mais prints reais de pacote e com prints de outras operadoras. |


## Esperando a Binge ou o ChatGPT

- [x] **Pacote técnico do ChatGPT.** Recebido em 10/12/2026. `verificar.cjs` deu 0 divergências em 12 e o roteiro 01–15 passou 34/34 verificações (ver `docs/AUDITORIA-CORRECOES.md`).
- [ ] **Casos 16 e 17 do roteiro:** criança, bebê, tarifa individual, taxas locais e juros; duas contas autorizadas; celular real e WhatsApp.
- [ ] **Validação da Binge** (página 5 da auditoria e seção 7 do relatório de correções):
  - regras de câmbio: quem define a taxa, se há spread e se o valor é arredondado;
  - parcelamento por operadora (já existe o campo livre "Condições de pagamento"; falta confirmar se cobre todos os casos);
  - preço de crianças e bebês (hoje, com criança ou bebê, a agente digita o total quando o print é por pessoa);
  - texto padrão da validade;
  - aparência da proposta recebida no WhatsApp num celular de verdade.
- [x] **Segunda auditoria do ChatGPT** (10/12/2026): preços sem milhar, por pessoa, diária, câmbio, voo colado à data, bagagem ao trocar print e proposta vazia corrigidos e cobertos por `testes/e2e_reauditoria.py`.
- [x] **Pacote fechado** (20/12/2026): print com voo, hotel, traslado e seguro e um só total. Ver `docs/PACOTE-FECHADO.md`.
- [x] **Validação de 20/12:** prévia no celular, pacote com crianças e jsPDF 4.2.1. Ver `docs/VALIDACAO-20-12-CORRECOES.md`.
- [x] **Opção "Pacote completo da operadora"** separada de "Montar por produto" (21/12/2026).
- [ ] **Pacote real com criança:** rodar de novo quando houver um print real.
- [ ] **Outros formatos de pacote:** testar com prints de pacote de outras operadoras.
- [ ] **Nova validação do ChatGPT** (incluindo o pacote fechado) da versão beta (`/beta/`) antes de substituir a versão em uso.
- [ ] **Celular físico e WhatsApp:** gerar, baixar e enviar o PDF num Android e num iPhone, e abrir no aparelho de quem recebe.
- [ ] **Outras operadoras:** rodar os mesmos casos com prints reais da Oner, Azul Viagens e Trend (fora do repositório público).
- [ ] **Publicar na versão em uso** (raiz do site e gerador dentro do Claude) só depois da aprovação, e tirar o selo "Versão de teste".

## Leitura dos prints

- [ ] Testar com **prints reais** das operadoras mais usadas (Oner, Azul Viagens, Reserva Fácil, Trend) em seguro, passeio e traslado. Até agora esses três foram testados só com exemplos fictícios e com o topo de páginas do tipo GetYourGuide.
- [ ] Testar a Reserva Fácil real em imagem nas resoluções 1.100, 1.800 e 2.400 px. O caminho recomendado continua sendo anexar o PDF.
- [ ] Comparar a leitura atual (Tesseract no navegador) com outras soluções, usando os mesmos exemplos e registrando os erros por campo.
- [ ] A nota de avaliação e a seguradora que aparecem só como **logo** (imagem) não são lidas. A agente digita.
- [ ] Mostrar a imagem **ao lado** dos campos extraídos em telas largas. Hoje o print aparece acima dos campos e pode ser ampliado com um clique.

## Operação

- [ ] **Privacidade e continuidade.** O repositório é público e não tem dados de clientes. Fora do Claude, o histórico fica no navegador e se perde se ele for limpo. Definir quem acessa o histórico do Claude, por quanto tempo as cotações ficam guardadas e como fazer cópia de segurança.
- [ ] Testar o histórico compartilhado do Claude com duas contas (Adriana e Thalyta).
