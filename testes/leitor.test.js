// Testes do interpretador de texto (leitor.js), sem OCR e sem navegador.
// Rodar: node testes/leitor.test.js
const _p=require('path'),_fs=require('fs');
const _alvo=process.env.LEITOR||(_fs.existsSync(_p.join(__dirname,'../beta/leitor.js'))?_p.join(__dirname,'../beta/leitor.js'):_p.join(__dirname,'../leitor.js'));
console.log('Testando',_alvo);require(_alvo);
const L = globalThis.LeitorBinge;
let ok = 0, falhas = 0;
function caso(nome, fn) {
  try { const r = fn(); if (r === true) { ok++; console.log('OK    ', nome); } else { falhas++; console.log('FALHA ', nome, '→', JSON.stringify(r)); } }
  catch (e) { falhas++; console.log('ERRO  ', nome, e.message); }
}
const P = (t, op) => L.precos(t, op);

// ---- Prioridade máxima: preços (auditoria, página 3) ----
caso('Subtotal + taxas + total: usa o total (R$ 1.480,00)', () => { const r = P('Subtotal R$ 1.200,00\nTaxas R$ 280,00\nTotal R$ 1.480,00'); return r.valor === '1.480,00' || r; });
caso('Subtotal + taxas que não fecham com o total: marca conflito', () => { const r = P('Subtotal R$ 1.200,00\nTaxas R$ 280,00\nTotal R$ 1.500,00'); return (r.conflito && r.valor === '1.500,00') || r; });
caso('Só tarifa + taxas: soma e avisa', () => { const r = P('Tarifa R$ 1.200,00\nTaxas e impostos R$ 280,00'); return (r.valor === '1.480,00' && r.avisos.length > 0) || r; });
caso('Moeda estrangeira: EUR 850 não vira R$ 850', () => { const r = P('Hotel Lisboa\nTotal EUR 850,00'); return (r.valor === '' && r.moeda === 'EUR' && r.original === '850,00') || r; });
caso('Dólar no formato americano: US$ 3,463.20', () => { const r = P('Total: US$ 3,463.20'); return (r.moeda === 'USD' && r.original === '3.463,20' && r.valor === '') || r; });
caso('Seguro: cobertura de R$ 100 mil não é preço', () => { const r = P('Cobertura médica R$ 100 mil\nPreço R$ 320,00', { seguro: true }); return r.valor === '320,00' || r; });
caso('Seguro: cobertura R$ 100.000 na linha de cima', () => { const r = L.lerSeguro('Plano Total 100\nCobertura R$ 100.000\nR$ 320,00'); return r.valor === '320,00' || r; });
caso('Seguro: USD 60.000 de cobertura numa tabela', () => { const r = L.lerSeguro('Assist Card AC 60 USD 60.000 R$ 712,61'); return r.valor === '712,61' || r; });
caso('Vários valores sem rótulo: não escolhe o maior, deixa em branco', () => { const r = P('Passeio A R$ 240,00\nPasseio B R$ 180,00'); return (r.valor === '' && r.candidatos.length === 2) || r; });
caso('Parcela não é o total', () => { const r = P('10x de R$ 148,00 sem juros\nTotal R$ 1.480,00'); return r.valor === '1.480,00' || r; });
caso('Preço por pessoa é identificado', () => { const r = P('A partir de R$ 650 por pessoa'); return (r.porPessoa && r.valor === '650,00') || r; });

// ---- Ponto decimal ----
[['1234.56', 1234.56], ['1.234,56', 1234.56], ['1234,56', 1234.56], ['1.234', 1234], ['1,234.56', 1234.56], ['16296,00', 16296], ['650', 650]]
  .forEach(([a, b]) => caso('Número "' + a + '" = ' + b, () => L.numero(a) === b || L.numero(a)));
caso('Número inválido "abc" é recusado', () => Number.isNaN(L.numero('abc')) || L.numero('abc'));

// ---- Leitura de voos ----
caso('Volta no mesmo dia (GIG–GRU) é volta, não conexão', () => {
  const t = 'LA 3000 * 15/01/2027 - 07:00 15/01/2027 - 08:00 São Paulo - Guarulhos Rio de Janeiro - Galeão\nLA 3001 * 15/01/2027 - 18:00 15/01/2027 - 19:00 Rio de Janeiro - Galeão São Paulo - Guarulhos';
  const r = L.montar([t], {}); const v = r.opts[0].voos;
  return (r.rota.includes('ida e volta') && v[0].sentido === 'Ida' && v[1].sentido === 'Volta' && !v[0].conx) || { rota: r.rota, v };
});
caso('Ida via Roma e volta via Roma (4 trechos)', () => {
  const t = "AZ 675 12/12/2026 - 15:45 13/12/2026 - 06:40 São Paulo - Guarulhos Roma - Leonardo Da Vinci\nAZ 348 13/12/2026 - 09:10 13/12/2026 - 10:30 Roma - Leonardo Da Vinci Nice - Nice-Côte D'azur\nAZ 355 08/01/2027 - 19:20 08/01/2027 - 20:35 Nice - Nice-Côte D'azur Roma - Leonardo Da Vinci\nAZ 674 08/01/2027 - 22:20 09/01/2027 - 06:25 Roma - Leonardo Da Vinci São Paulo - Guarulhos";
  const r = L.montar([t], {}); const s = r.opts[0].voos.map(v => v.sentido).join(',');
  return (s === 'Ida,Ida,Volta,Volta' && r.rota === 'São Paulo → Nice · ida e volta') || { s, rota: r.rota };
});
caso('Código de voo colado ao número (LA8148, LAB8147)', () => {
  const t = 'LATAM (5LA8148*24/12/2026-23:30 25/12/2026-12:10 São Paulo - Guarulhos Lisboa - Humberto Delgado 789\nLATAM (5LAB8147*31/12/2026-08:50 31/12/2026-16:00 Lisboa-Humberto Delgado São Paulo - Guarulhos 789';
  const v = L.lerTabela(t); return (v.length === 2 && v[1].num === 'LA 8147') || v.map(x => x.num);
});
caso('Voo de tabela traz o total, não o subtotal', () => {
  const r = L.montar(['LA 3540 * 10/03/2027 - 17:15 10/03/2027 - 20:10 São Paulo - Guarulhos Maceió - Zumbi Dos Palmares\nSubtotal R$ 1.200,00\nTaxas R$ 280,00\nTotal R$ 1.480,00'], {});
  return r._preco.valor === '1.480,00' || r._preco;
});

// ---- Hotel ----
caso('"Sem café da manhã" não vira "Café da manhã"', () => { const h = L.lerHotel('Hotel Mar Azul\nRua das Flores, 100\nCheck-in dom. 14 mar. 2027 - 14:00 Checkout qui. 18 mar. 2027 - 12:00\nEstadia 4 noites\nApartamento Standard 2 adultos\nSem café da manhã\nReembolsável até 01/03/2027'); return h.h_reg === 'Sem café da manhã' || h; });
caso('Prazo "reembolsável até 01/03/2027" é guardado', () => { const h = L.lerHotel('Hotel Mar Azul\nRua das Flores, 100\nCheck-in dom. 14 mar. 2027 - 14:00 Checkout qui. 18 mar. 2027 - 12:00\nEstadia 4 noites\nApartamento Standard 2 adultos\nSem café da manhã\nReembolsável até 01/03/2027'); return (h.h_reemb === 'sim' && h.h_ate === '01/03/2027') || h; });
caso('Hotel no formato Entrada/Saída (4 noites, 2 adultos, não reembolsável)', () => { const h = L.lerHotel('HOTEL CENTRAL\nAv. Brasil 10, Lisboa\nAdultos: 2 - Crianças: 0 - Apto: 1 - Entrada: 10/03/2027 - Saída: 14/03/2027\nAPARTAMENTOS\ntipo regime aptos disponíveis política tarifária\nSTANDARD DOUBLE sem cafe da manha 1 Não reembolsável'); return (h.h_noites === '4' && h.h_ocup === '2 adultos' && h.h_reemb === 'nao' && h.h_reg === 'Sem café da manhã') || h; });

// ---- Passeios e traslados ----
caso('Passeio: data e duração saem do título', () => { const p = L.lerPasseio('City Tour Lisboa - 15/03/2027 - 4 horas\n4,6 (812 avaliações)\nR$ 240,00'); return (p.nome === 'City Tour Lisboa' && /Duração: 4 horas/.test(p.det) && !/City Tour Lisboa -/.test(p.det) && p.valor === '240,00') || p; });
caso('Traslado privativo com preço', () => { const t = L.lerTraslado('Transfer Privativo\nAeroporto Internacional de Salvador (SSA) → Hotel Fasano\nData: 15/03/2027\nR$ 180,00'); return (t.tipo === 'Privativo' && t.valor === '180,00') || t; });

// ---- Segunda auditoria (10/12/2026): números sem milhar, por pessoa, diária, voo colado ----
for (const [txt, esp] of [['3463,20','3.463,20'],['3.463,20','3.463,20'],['3463.20','3.463,20'],['3,463.20','3.463,20']])
  caso(`US$ ${txt} lido inteiro`, () => { const r = P(`Total US$ ${txt}`); return (r.moeda === 'USD' && r.original === esp) || r; });
caso('Total R$ 4800,00 = 4.800,00 (não 480)', () => { const r = P('Total R$ 4800,00'); return r.valor === '4.800,00' || r; });
caso('Total R$ 18008,64 sem milhar', () => { const r = P('Total R$ 18008,64'); return r.valor === '18.008,64' || r; });
caso('"Valor por pessoa R$ 900,00": marcado por pessoa', () => { const r = P('Valor por pessoa R$ 900,00'); return (r.porPessoa && r.valor === '900,00') || r; });
caso('"R$ 900,00 por pessoa": marcado por pessoa', () => { const r = P('R$ 900,00 por pessoa'); return (r.porPessoa && r.valor === '900,00') || r; });
caso('"USD 900,00 por pessoa": moeda e por pessoa', () => { const r = P('USD 900,00 por pessoa'); return (r.porPessoa && r.moeda === 'USD' && r.original === '900,00') || r; });
caso('"Diária R$ 300,00": marcado por noite', () => { const r = P('Diária R$ 300,00'); return (r.porNoite && r.valor === '300,00') || r; });
const tab = 'voo saída chegada origem destino(s)\n';
caso('AZ67526/07/2026 colado: separa AZ 675 em 26/07 e avisa', () => {
  const v = L.montar([tab + 'AZ67526/07/2026 - 21:40 27/07/2026 - 13:55 São Paulo - Guarulhos Roma - Leonardo Da Vinci']).opts[0].voos[0];
  return (v.num === 'AZ 675' && /26\/07/.test(v.dia) && !!v.nota && !!v.linha) || v; });
caso('Partida 06/07 e chegada 27/07: duração improvável vira dúvida', () => {
  const v = L.montar([tab + 'AZ 675 06/07/2026 - 21:40 27/07/2026 - 13:55 São Paulo - Guarulhos Roma - Leonardo Da Vinci']).opts[0].voos[0];
  return (!!v.duvida && /improvável/.test(v.duvida)) || v; });

// ---- Pacote fechado (20/12/2026): voo + hotel + traslado + seguro com um só preço total (texto fictício, com ruído de OCR) ----
const PAC = ['Voo + Hotel','»- GRU 08:30 - MIA 16:10 12/04/2027 - 12/04/2027 im','< MIA 22:15 - GRU 07:05 19/04/2027 - 20/04/2027',
 'É Hotel Sol Mar Suites 12/04/2027 - 19/04/2027 Café da manhã',
 '= Traslado Privado Aeroporto de Miami (MIA) para hotéis em 1á4 Passageiros das 7am até as 10pm -','Miami - 1 Trecho 12/04/2027 - 16:10:00','2 adulto(s)',
 'T SEGURO VIAGEM PLANO 60 INTER - O a 69 12/04/2027 - 19/04/2027 SEGURO VIAGEM PLANO 60 INTER - O a 69','ANOS ANOS','2 adulto(s)',
 'Data de entrada 12/04/2027 - Data de saída 19/04/2027 R$ 15.000,00','Encargos R$ 90,50','Taxa de embarque e/ou imposto R$ 1.200,30','. ,','Preço total da reserva R$ 16.290. 80'].join('\n');
const pk = L.lerPacote(PAC);
caso('Pacote: reconhece o print de pacote fechado', () => !!pk || 'null');
caso('Pacote: 2 trechos, ida GRU→MIA e volta chegando 20/04', () => (pk.voos.length === 2 && pk.voos[0].sentido === 'Ida' && /MIA/.test(pk.voos[0].dest) && pk.voos[1].sentido === 'Volta' && /20\/04/.test(pk.voos[1].dest)) || pk.voos);
caso('Pacote: hotel, 7 noites, café da manhã (sem o ícone no nome)', () => (pk.hotel.nome === 'Hotel Sol Mar Suites' && pk.hotel.noites === '7' && pk.hotel.reg === 'Café da manhã') || pk.hotel);
caso('Pacote: traslado privativo aeroporto → hotel', () => (pk.traslados.length === 1 && pk.traslados[0].tipo === 'Privativo' && /^Aeroporto de Miami \(MIA\) → Hotel$/.test(pk.traslados[0].trecho) && /16h10/.test(pk.traslados[0].data)) || pk.traslados);
caso('Pacote: seguro com plano e faixa de idade', () => (pk.seguros.length === 1 && /Plano 60 Inter$/.test(pk.seguros[0].plano) && /0 a 69/.test(pk.seguros[0].det)) || pk.seguros);
caso('Pacote: "R$ 16.290. 80" lido como 16.290,80 e confere com a soma', () => (pk.total === '16.290,80' && pk.confere && pk.adultos === 2) || pk);
caso('Pacote: total que não bate com a soma vira conflito', () => { const r = L.lerPacote(PAC.replace('16.290. 80', '16.209,80')); return (r._preco.conflito && /não bate/.test(r._preco.avisos[0])) || r._preco; });
caso('Pacote: total ilegível usa a soma, mas pede conferência', () => { const r = L.lerPacote(PAC.replace('R$ 16.290. 80', 'R$ ---')); return (r.total === '16.290,80' && r._preco.conflito) || r._preco; });
caso('Pacote com criança: conta 2 adultos e 1 criança', () => { const r = L.lerPacote(PAC.replace(/2 adulto\(s\)/g, '2 adulto(s), 1 criança(s)')); return (r.adultos === 2 && r.criancas === 1 && r.bebes === 0) || r; });
caso('Pacote que cita criança sem número: marca para conferir', () => { const r = L.lerPacote(PAC.replace('Encargos', 'Tarifa de criança sob consulta\nEncargos')); return r.criancasSemNumero === true || r; });
// Print de pacote sem a linha do total (cortado) e com traslado de chegada e saída (fictício, no formato do print de 21/12)
const PAC2 = ['Voo + Hotel','»- VCP 23:50 - SSA 02:10 25/12/2026 - 26/12/2026 im','< SSA 17:10 - VCP 19:40 01/01/2027 - 01/01/2027',
 'É Hotel Sol Mar 25/12/2026 - 01/01/2027 Somente Quarto',
 '= Traslado de Chegada e Saída para Hotéis em Salvador + City Traslado In out Hotéis em SSA + City Tour - 26/12/2026 -','02:10:00','2 adulto(s)'].join('\n');
const pk2 = L.lerPacote(PAC2);
caso('Pacote sem a linha do total: reconhecido pela estrutura (voos + hotel)', () => (pk2 && pk2.reconhecido && pk2.voos.length === 2 && pk2.hotel.noites === '7') || pk2);
caso('Pacote sem total: pede para digitar o valor total', () => (pk2.total === '' && /Não encontrei o preço total/.test(pk2.avisos.join(' '))) || pk2);
caso('Traslado de chegada e saída: aeroporto → hotel → aeroporto, com city tour', () => (/^Aeroporto de Salvador \(SSA\) → Hotel → .*chegada e saída/.test(pk2.traslados[0].trecho) && /city tour/.test(pk2.traslados[0].det)) || pk2.traslados);
caso('Ida que chega no dia seguinte (25 → 26/12) e volta na virada do ano', () => (/26\/12/.test(pk2.voos[0].dest) && pk2.voos[1].sentido === 'Volta' && /01\/01/.test(pk2.voos[1].dia)) || pk2.voos);
caso('Modo pacote completo força a leitura mesmo de print desconhecido', () => { const r = L.lerPacote('Hotel Sol Mar 10/03/2027 - 14/03/2027 Café da manhã\nTotal R$ 3.000,00', { forcar: true }); return (r && !r.reconhecido && r.hotel && r.total === '3.000,00') || r; });
// Pacote com aluguel de carro e sem traslado (fictício, no formato do print de 21/12)
const PAC3 = ['»- GRU 21:30 - LAS 09:26 27/12/2026 - 28/12/2026 im','< LAS 23:50 - GRU 07:15 02/01/2027 - 04/01/2027','É Hotel Sol Mar 28/12/2026 - 03/01/2027 Somente Quarto',
 'T SEGURO VIAGEM PLANO 60 INTER - O a 69 ANOS 27/12/2026 - 02/01/2027','2 adulto(s)','& TOYOTA COROLLA OR SIMILAR - ALAMO 28/12/2026 - 02/01/2027',
 'Data de entrada 27/12/2026 - Data de saída 02/01/2027 R$ 15.000,00','Taxa de embarque e/ou imposto R$ 1.000,00','Preço total da reserva R$ 16.000,00'].join('\n');
const pk3 = L.lerPacote(PAC3);
caso('Pacote com carro: lê o aluguel de carro e não inventa traslado', () => (pk3.carros.length === 1 && pk3.traslados.length === 0 && pk3.carros[0].modelo === 'Toyota Corolla ou similar' && pk3.carros[0].locadora === 'Alamo' && /28\/12/.test(pk3.carros[0].retirada) && /02\/01/.test(pk3.carros[0].devolucao)) || pk3.carros);
caso('Pacote com carro: o carro não vira hotel, e o hotel continua certo', () => (pk3.hotel.nome === 'Hotel Sol Mar' && pk3.hotel.noites === '6') || pk3.hotel);
caso('Volta com 31 h (conexão longa) não vira dúvida', () => (!pk3.voos[1].duvida) || pk3.voos[1]);
caso('Print avulso de carro: modelo, locadora, datas e valor', () => { const r = L.lerCarro('Locadora Localiza\nGrupo C - Fiat Argo ou similar\nRetirada 10/03/2027 Devolução 14/03/2027\nKm livre\nTotal R$ 980,00'); return (r.modelo === 'Grupo C - Fiat Argo ou similar' && r.locadora === 'Localiza' && r.valor === '980,00' && /Quilometragem livre/.test(r.det)) || r; });
caso('Ícone lido como número ("7 SEGURO…") não entra no nome do plano', () => { const r = L.lerPacote(PAC3.replace('T SEGURO VIAGEM', '7 SEGURO VIAGEM')); return /^Seguro Viagem Plano 60 Inter$/.test(r.seguros[0].plano) || r.seguros[0]; });
caso('Pacote: print comum de voo não é tratado como pacote', () => L.lerPacote('AZ 675 12/12/2026 - 15:45 13/12/2026 - 06:40 São Paulo - Guarulhos Roma\nTotal R$ 5.000,00') === null);

console.log(`\n${ok} passaram, ${falhas} falharam`);
process.exit(falhas ? 1 : 0);
