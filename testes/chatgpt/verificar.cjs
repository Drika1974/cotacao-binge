const fs=require('fs'), vm=require('vm'), t=require('./textos.json')
const ctx={}
vm.runInNewContext(fs.readFileSync(process.argv[2],'utf8'),ctx)
const l=ctx.LeitorBinge
let falhas=0
function caso(nome,fn,esperado){
 try{const obtido=fn(); if(obtido===esperado){console.log('OK',nome);return}
 console.log('REVER',nome,JSON.stringify({esperado,obtido}))}
 catch(e){console.log('ERRO',nome,e.message)}
 falhas++
}
const cent=v=>Math.round(Number(String(v).replaceAll('.','').replace(',','.'))*100)
caso('Total com taxas',()=>cent(l.valores(t.voo1)),148000)
caso('Total simples',()=>cent(l.valores(t.voo3)),148000)
caso('Retorno no mesmo dia',()=>l.montar([t.voo2]).opts[0].voos[1].sentido,'Volta')
caso('Origem e destino no título',()=>l.montar([t.voo3]).rota.includes('São Paulo')&&l.montar([t.voo3]).rota.includes('Rio'),true)
caso('Preço do seguro',()=>cent(l.lerSeguro(t.seguro).valor),32000)
caso('Limite de cobertura preservado',()=>/100000/.test(l.lerSeguro(t.seguro).cob.replaceAll('.','')),true)
caso('Sem café não oferece café',()=>l.lerHotel(t.hotel2).h_reg==='Café da manhã',false)
caso('Prazo do reembolso preservado',()=>JSON.stringify(l.lerHotel(t.hotel2)).includes('01/03/2027'),true)
caso('Noites',()=>Number(l.lerHotel(t.hotel1).h_noites),4)
caso('Não reembolsável',()=>l.lerHotel(t.hotel1).h_reemb,'nao')
caso('Passeio',()=>cent(l.lerPasseio(t.passeio).valor),24000)
caso('Traslado',()=>cent(l.lerTraslado(t.traslado).valor),18000)
console.log('Divergências:',falhas)
process.exitCode=falhas?1:0
