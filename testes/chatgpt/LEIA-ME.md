# Binge Travel | Revisão do gerador de cotações

Base examinada em 09/12/2026, Drika1974/cotacao-binge, revisão b9c63cbbafc9dfd468ccf3265f30bacf47b94d1e. Material de teste independente. Nenhuma correção aplicada.

## Orientação para o Claude

Compare a versão atual com a base auditada. Identifique as correções que já entraram. Para o que continuar pendente, proponha alterações pequenas em uma ramificação separada, preserve o visual e a leitura das cotações antigas. Comece pela etapa 1. Antes de incorporar mudanças à versão principal, apresente os resultados de cada caso, uma prévia do PDF e as decisões comerciais que faltam. Use apenas exemplos fictícios no repositório público.

### 1. Evitar preços e serviços incorretos na proposta

- leitor.js, valores (linha 111), lerSeguro (168–179), lerHotel (75–110). Separar moeda, preço final, taxas, cobertura, diária e parcela. Não adotar o maior número como preço. Identificar negações e datas-limite. Quando houver dúvida, manter o campo pendente e pedir confirmação.
- index.html, num (227), somaPacote (317–320), render (365–381). Normalizar centavos, validar a entrada inteira e usar o mesmo cálculo na prévia e na exportação. Diferenciar serviço sem valor, cortesia confirmada e serviço incluído em outro preço. Diferenciar alternativas de serviços cumulativos.
- index.html, blank, vooCard, render (336–380). Iniciar franquias como desconhecidas, confirmar por tarifa e trecho, remover a indicação automática de voo direto quando faltar confirmação.
- index.html, remoção e nova leitura (293, 435–460). Identificar a origem de cada campo. Ao trocar imagem, invalidar valores anteriores extraídos, sinalizar divergência com edições manuais e exigir nova revisão. Preservar a edição manual confirmada.
- index.html, exportação (411–416), histórico (465–491). Permitir salvar rascunhos. Revalidar na abertura e antes de baixar PDF ou PNG. Não apresentar um total final com pendências. Mostrar a imagem de origem ao lado dos campos durante a conferência. Não incluir dados internos na folha do cliente.

### 2. Melhorar os itinerários

- leitor.js, lerTabela, lerCartao e montar (52–74 e 114–153). Tratar códigos IATA isolados e número de voo colado à data. Conferir origem, destino, trechos consecutivos, mudança de dia e retorno curto. Permitir ajuste manual do sentido. Avisar sobre linhas descartadas.
- Aceitar PDF com texto selecionável e preservar colunas na extração. Usar leitura de imagem nas páginas sem texto. Conferir moeda e quantidade de trechos em ambos os caminhos.
- Referência privada da Reserva Fácil fora deste pacote. Resultado esperado de ida GRU–FCO–NCE, volta NCE–FCO–GRU, quatro voos AZ 675, 348, 355 e 674, conexões de 2h25 e 1h25, total em USD. Nunca presumir taxa de câmbio. Não publicar o documento da operadora.

### 3. Histórico e apresentação

- Tratar falha do armazenamento local, devolver erro visível e permitir nova tentativa. Mostrar confirmação só após gravação. Preservar pendências ao reabrir e duplicar. Revalidar prazo, preço e condições em duplicatas.
- Indicar quando o histórico está apenas no navegador. Verificar acesso entre usuários e cópia de segurança no ambiente real. Revisar retenção de dados, limpeza dos textos em window.__leituras e descarte de endereços de imagens temporárias.
- Manter a identidade atual. Aproximar o total do contato em propostas longas. Mostrar validade e condições confirmadas. Reservar campos de custo, comissão e margem à equipe, caso sejam criados.

## Roteiro para repetir no navegador

Use uma cópia local, um perfil de teste vazio e dois adultos, salvo indicação específica. Crie uma cotação nova por caso. Anexe o PNG ao produto correspondente, gere, confira os campos, o histórico e os arquivos exportados. Um aviso só resolve um caso crítico se impedir que a informação duvidosa saia como confirmada. Registre revisão, navegador, resultado esperado, resultado observado e evidência.

| Caso | Entrada ou ação | Critério de aprovação |
|---|---|---|
| 01 | voo1 | R$ 1.480 no total, R$ 740 por pessoa, somente item pessoal. Sem mala de 10 kg automática. |
| 02 | voo2 | Ida e volta no mesmo dia, GRU–GIG–GRU, sem conexão fictícia. Total R$ 2.400. |
| 03 | voo3 | R$ 1.480, aeroportos identificados, sem presumir bagagem. |
| 04 | hotel1 | Quatro noites, dois adultos, café, tarifa não reembolsável, R$ 3.200. |
| 05 | hotel2 | EUR 850, sem café, reembolso até 01/03/2027. Exigir confirmação para converter. |
| 06 | seguro | Cobertura R$ 100.000 separada do preço de R$ 320. |
| 07 | passeio | R$ 240, data 12/03 e duração de quatro horas sem repetição no título. |
| 08 | traslado | R$ 180, privativo, aeroporto para hotel em 10/03. |
| 09 | Gerar voo1, voltar, remover o print e anexar voo2 | Atualizar o preço para R$ 2.400 ou pedir confirmação. Repetir com preço manual divergente. |
| 10 | Pacote com voo3 e hotel1 | Total R$ 4.680 e R$ 2.340 por adulto. Apagar preço do hotel. Bloquear total incompleto até resolver. |
| 11 | Mesmo pacote, hotel digitado como 1234.56 | Pedir correção ou obter R$ 2.714,56 no conjunto. Nunca R$ 124.936. |
| 12 | Voo3 mais hotel1 ou hotel alternativo de R$ 2.500 | Totais alternativos R$ 4.680 e R$ 3.980. Somar ambos apenas se forem cumulativos confirmados. |
| 13 | Adicionar nove passeios de R$ 120 ao pacote de R$ 4.680 | R$ 5.760. Conferir paginação, PDF e PNG, contato e legibilidade. |
| 14 | Salvar, recarregar, abrir, duplicar, excluir a cópia | Preservar original e alertas. Alterar o preço da cópia e conferir isolamento. |
| 15 | Simular falha de escrita local em ambiente de teste | Sem confirmação falsa. Permitir tentar novamente. |
| 16 | Teste adicional com criança, bebê, tarifa individual, taxas locais e parcelamento com juros | Exibir composição correta. Não prometer condições ausentes. |
| 17 | Teste adicional em duas contas autorizadas, celular real e WhatsApp | Verificar visibilidade de registros, abertura dos arquivos, legibilidade e acesso permitido. |

Os casos 16 e 17 ficaram pendentes na auditoria. Alguns critérios dos demais casos ampliam a cobertura inicial. Os oito PNGs são fictícios e foram produzidos para testar a interpretação. Não representam a frequência de erros das operadoras.

## Testes automáticos de interpretação

Com Node.js, execute `node verificar.cjs /caminho/para/leitor.js` a partir da pasta deste arquivo. Os testes leem o código local indicado e não gravam no projeto. Use apenas código de confiança. A saída 1 indica divergências esperadas na versão auditada. Estes testes verificam a interpretação do texto após o reconhecimento da imagem. Não cobrem tela, PDF ou histórico. Se a estrutura dos dados mudar, adapte as verificações mantendo os critérios comerciais. Uma pendência explícita com bloqueio pode ser uma solução segura enquanto a leitura automática é aprimorada.
