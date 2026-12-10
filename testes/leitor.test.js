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

console.log(`\n${ok} passaram, ${falhas} falharam`);
process.exit(falhas ? 1 : 0);
