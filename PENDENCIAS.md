# Pendências

Atualizado em 10/12/2026, depois das correções da segunda auditoria (ver `docs/REAUDITORIA-CORRECOES.md`).

## Esperando a Binge ou o ChatGPT

- [x] **Pacote técnico do ChatGPT.** Recebido em 10/12/2026. `verificar.cjs` deu 0 divergências em 12 e o roteiro 01–15 passou 34/34 verificações (ver `docs/AUDITORIA-CORRECOES.md`).
- [ ] **Casos 16 e 17 do roteiro:** criança, bebê, tarifa individual, taxas locais e juros; duas contas autorizadas; celular real e WhatsApp.
- [ ] **Validação da Binge** (página 5 da auditoria e seção 7 do relatório de correções):
  - regras de câmbio: quem define a taxa, se há spread e se o valor é arredondado;
  - parcelamento por operadora;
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
- [ ] **Publicar na versão em uso** (raiz do site e gerador dentro do Claude) só depois da aprovação.

## Leitura dos prints

- [ ] Testar com **prints reais** das operadoras mais usadas (Oner, Azul Viagens, Reserva Fácil, Trend) em seguro, passeio e traslado. Até agora esses três foram testados só com exemplos fictícios e com o topo de páginas do tipo GetYourGuide.
- [ ] Testar a Reserva Fácil real em imagem nas resoluções 1.100, 1.800 e 2.400 px. O caminho recomendado continua sendo anexar o PDF.
- [ ] Comparar a leitura atual (Tesseract no navegador) com outras soluções, usando os mesmos exemplos e registrando os erros por campo.
- [ ] A nota de avaliação e a seguradora que aparecem só como **logo** (imagem) não são lidas. A agente digita.
- [ ] Mostrar a imagem **ao lado** dos campos extraídos em telas largas. Hoje o print aparece acima dos campos e pode ser ampliado com um clique.

## Operação

- [ ] **Privacidade e continuidade.** O repositório é público e não tem dados de clientes. Fora do Claude, o histórico fica no navegador e se perde se ele for limpo. Definir quem acessa o histórico do Claude, por quanto tempo as cotações ficam guardadas e como fazer cópia de segurança.
- [ ] Testar o histórico compartilhado do Claude com duas contas (Adriana e Thalyta).
