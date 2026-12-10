// Testes do ChatGPT (ramo ajuste/voos-mes-abreviado, commit 4d79aa4), trazidos para cá sem alterar as verificações.
// Rodar: node --test testes/chatgpt/voos.test.js  (usa beta/leitor.js quando existe; LEITOR=... força outro arquivo)
// Executar com node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const _p=require('path'),_fs=require('fs');
const _beta=_p.join(__dirname,'../../beta/leitor.js');
require(process.env.LEITOR||(_fs.existsSync(_beta)?_beta:_p.join(__dirname,'../../leitor.js')));
const {montar} = globalThis.LeitorBinge;
const ida = '? LATAM 1234 31 Mar 20:15h 31 Mar 23:00h 02:45 GRU - SAO PAULO MCZ - MACEIO';
const volta = '? LATAM 4321 16 Abr 06:05h 16 Abr 09:20h 03:15 MCZ - MACEIO GRU - SAO PAULO';

test('tabela com mês abreviado, no mesmo print ou em dois prints',()=>{
 for(const entrada of [[ida+'\n'+volta],[ida,volta]]){
  const r=montar(entrada);
  assert.equal(r.rota,'São Paulo → Maceió · ida e volta');
  assert.equal(r.data,'31/03 a 16/04');
  assert.equal(r.v3,'LATAM');
  assert.equal(r.opts.length,1);
  assert.equal(r.opts[0].valor,'');
  assert.equal(r.pax,'');
  assert.deepEqual(r.opts[0].voos.map(v=>[v.sentido,v.num,v.dia,v.hs,v.hc,v.par]),[
   ['Ida','1234','31/03','20h15','23h00','02h45'],
   ['Volta','4321','16/04','06h05','09h20','03h15']
  ]);
 }
});
test('virada do ano e chegada no dia seguinte',()=>{
 const a='LATAM 1234 31 Dez 23:15h 1 Jan 02:00h 02:45 GRU - SP MCZ - Maceio';
 const b=volta.replaceAll('16 Abr','02 Jan');
 const r=montar([a+'\n'+b]);
 assert.equal(r.data,'31/12 a 02/01');
 assert.match(r.opts[0].voos[0].dest,/01\/01/);
 assert.equal(montar([ida.replaceAll('31 Mar','31 Dez'),b]).data,'31/12 a 02/01');
});
test('não aceita dia, hora ou aeroporto inválido',()=>{
 for(const t of [ida.replace('31 Mar','31 Abr'),ida.replace('20:15','24:15'),ida.replace('MCZ','XXX')]){
  assert.equal(montar([t]).opts[0].voos.length,0);
 }
});
test('tabela numérica mantém o ano e o código do voo',()=>{
 const r=montar(['LA 1234 31/03/2027 20:15 31/03/2027 23:00 Guarulhos - Maceió']);
 assert.equal(r.data,'31/03/2027');
 assert.equal(r.opts[0].voos[0].num,'LA 1234');
});
test('cartão com indicação explícita de voo direto',()=>{
 const r=montar(['LATAM\nIda 31 mar 2027\n20:15 23:00\nGRU MCZ\nVoo direto']);
 assert.equal(r.data,'31/03/2027');
 assert.equal(r.opts[0].voos[0].par,'direto');
});
