# Pendências

Atualizado em 10/12/2026, depois das correções da auditoria de 09/12/2026.

## Esperando a Binge ou o ChatGPT

- [ ] **Pacote técnico da auditoria (ZIP com LEIA-ME.md e testes do ChatGPT).** Não chegou ao Claude. Quando chegar, rodar os testes do ChatGPT contra o ramo `correcoes-auditoria` e registrar o resultado aqui.
- [ ] **Validação da Binge** (página 5 da auditoria):
  - regras de câmbio: quem define a taxa, se há spread e se o valor é arredondado;
  - parcelamento por operadora;
  - preço de crianças e bebês;
  - texto padrão da validade;
  - aparência da proposta recebida no WhatsApp num celular de verdade.
- [ ] **Nova auditoria** da versão beta (`/beta/`) antes de substituir a versão em uso.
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
