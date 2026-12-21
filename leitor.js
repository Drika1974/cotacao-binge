/* Leitor de prints da Binge Travel — transforma o texto lido (OCR) em dados da cotação, sem IA. */
(function(g){
const AP=[ // IATA, cidade, palavras que aparecem no print
['GRU','São Paulo','guarulhos'],['CGH','São Paulo','congonhas'],['VCP','Campinas','viracopos'],
['GIG','Rio de Janeiro','galeao|tom jobim'],['SDU','Rio de Janeiro','santos dumont'],['CNF','Belo Horizonte','confins|tancredo neves'],['PLU','Belo Horizonte','pampulha'],
['BSB','Brasília','brasilia|juscelino'],['SSA','Salvador','salvador|luis eduardo|deputado luis'],['REC','Recife','recife|guararapes|gilberto freyre'],
['FOR','Fortaleza','fortaleza|pinto martins'],['NAT','Natal','natal|sao goncalo do amarante'],['MCZ','Maceió','maceio|zumbi dos palmares'],
['JPA','João Pessoa','joao pessoa|castro pinto'],['AJU','Aracaju','aracaju|santa maria'],['BPS','Porto Seguro','porto seguro'],['IOS','Ilhéus','ilheus|jorge amado'],
['FLN','Florianópolis','florianopolis|hercilio luz'],['NVT','Navegantes','navegantes'],['POA','Porto Alegre','porto alegre|salgado filho'],
['CWB','Curitiba','curitiba|afonso pena'],['IGU','Foz do Iguaçu','foz do iguacu|cataratas'],['MAO','Manaus','manaus|eduardo gomes'],['BEL','Belém','belem|val de cans'],
['CGB','Cuiabá','cuiaba|marechal rondon'],['CGR','Campo Grande','campo grande'],['GYN','Goiânia','goiania|santa genoveva'],['VIX','Vitória','vitoria|eurico de aguiar'],
['SLZ','São Luís','sao luis|cunha machado'],['THE','Teresina','teresina'],['PMW','Palmas','palmas'],['PVH','Porto Velho','porto velho'],['JJD','Jericoacoara','jericoacoara'],
['FEN','Fernando de Noronha','noronha'],['LDB','Londrina','londrina'],['RAO','Ribeirão Preto','ribeirao preto'],['UDI','Uberlândia','uberlandia'],['XAP','Chapecó','chapeco'],
['CXJ','Caxias do Sul','caxias do sul'],['JOI','Joinville','joinville'],['PNZ','Petrolina','petrolina'],['BVB','Boa Vista','boa vista'],['RBR','Rio Branco','rio branco'],
['MCP','Macapá','macapa'],['STM','Santarém','santarem'],['IMP','Imperatriz','imperatriz'],['MOC','Montes Claros','montes claros'],['BAU','Bauru','bauru'],['SJP','São José do Rio Preto','rio preto'],
['FCO','Roma','leonardo da vinci|fiumicino'],['CIA','Roma','ciampino'],['NCE','Nice','nice'],['CDG','Paris','charles de gaulle'],['ORY','Paris','orly'],
['LIS','Lisboa','lisboa|humberto delgado'],['OPO','Porto','francisco sa carneiro'],['MAD','Madri','madrid|madri|barajas'],['BCN','Barcelona','barcelona|el prat'],
['MXP','Milão','malpensa'],['LIN','Milão','linate'],['VCE','Veneza','marco polo|veneza|venice'],['FLR','Florença','florenca|peretola'],['NAP','Nápoles','napoles|naples'],
['LHR','Londres','heathrow'],['LGW','Londres','gatwick'],['FRA','Frankfurt','frankfurt'],['MUC','Munique','munique|munich'],['AMS','Amsterdã','amsterdam|schiphol'],
['ZRH','Zurique','zurique|zurich'],['GVA','Genebra','genebra|geneva'],['ATH','Atenas','atenas|athens'],['IST','Istambul','istambul|istanbul'],['DXB','Dubai','dubai'],['DOH','Doha','doha|hamad'],
['MIA','Miami','miami'],['MCO','Orlando','orlando'],['FLL','Fort Lauderdale','fort lauderdale'],['JFK','Nova York','john f kennedy|jfk'],['EWR','Nova York','newark'],
['ATL','Atlanta','atlanta'],['DFW','Dallas','dallas'],['IAH','Houston','houston'],['ORD','Chicago',"o'hare|ohare|chicago"],['LAX','Los Angeles','los angeles'],['LAS','Las Vegas','las vegas'],
['YYZ','Toronto','toronto|pearson'],['YUL','Montreal','montreal|trudeau'],['CUN','Cancún','cancun'],['MEX','Cidade do México','benito juarez|cidade do mexico'],
['EZE','Buenos Aires','ezeiza|pistarini'],['AEP','Buenos Aires','aeroparque|jorge newbery'],['SCL','Santiago','santiago|arturo merino'],['LIM','Lima','lima|jorge chavez'],
['BOG','Bogotá','bogota|el dorado'],['PTY','Cidade do Panamá','tocumen|panama'],['PUJ','Punta Cana','punta cana'],['MVD','Montevidéu','montevideo|montevideu|carrasco'],
['BRC','Bariloche','bariloche'],['MDZ','Mendoza','mendoza'],['AUA','Aruba','aruba'],['CUR','Curaçao','curacao'],['SJO','San José','juan santamaria'],['HAV','Havana','havana']];
const BR=new Set('GRU CGH VCP GIG SDU CNF PLU BSB SSA REC FOR NAT MCZ JPA AJU BPS IOS FLN NVT POA CWB IGU MAO BEL CGB CGR GYN VIX SLZ THE PMW PVH JJD FEN LDB RAO UDI XAP CXJ JOI PNZ BVB RBR MCP STM IMP MOC BAU SJP'.split(' '));
const CIA={LA:'LATAM',JJ:'LATAM',G3:'GOL',AD:'Azul',AZ:'ITA Airways',AF:'Air France',KL:'KLM',TP:'TAP',IB:'Iberia',UX:'Air Europa',AA:'American Airlines',UA:'United',DL:'Delta',
 CM:'Copa Airlines',AV:'Avianca',AR:'Aerolíneas Argentinas',EK:'Emirates',QR:'Qatar Airways',LH:'Lufthansa',LX:'Swiss',TK:'Turkish Airlines',BA:'British Airways',H2:'Sky Airline',
 JA:'JetSMART',AM:'Aeroméxico',ET:'Ethiopian',AT:'Royal Air Maroc',DT:'TAAG',AC:'Air Canada','2Z':'Voepass',AS:'Alaska',B6:'JetBlue',UA2:'United'};
const CIANOME=[['LATAM','latam'],['GOL','\\bgol\\b|voegol'],['Azul','\\bazul\\b'],['ITA Airways','\\bita\\b|ita airways'],['Air France','air ?france'],['KLM','\\bklm\\b'],['TAP','\\btap\\b'],
 ['Iberia','iberia'],['Air Europa','air europa'],['American Airlines','american'],['United','\\bunited\\b'],['Delta','\\bdelta\\b'],['Copa Airlines','\\bcopa\\b'],['Avianca','avianca'],
 ['Aerolíneas Argentinas','aerolineas'],['Emirates','emirates'],['Qatar Airways','qatar'],['Lufthansa','lufthansa'],['Swiss','\\bswiss\\b'],['Turkish Airlines','turkish'],['British Airways','british']];
const DS=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const MES={jan:1,fev:2,mar:3,abr:4,mai:5,jun:6,jul:7,ago:8,set:9,out:10,nov:11,dez:12,feb:2,apr:4,may:5,aug:8,sep:9,oct:10,dec:12};
const tira=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const p2=n=>String(n).padStart(2,'0');
const hh=t=>{const m=String(t).match(/(\d{1,2})[:h](\d{2})/);return m?p2(m[1])+'h'+m[2]:''};
const ddmm=d=>p2(d.getDate())+'/'+p2(d.getMonth()+1);
const dataBR=d=>ddmm(d)+'/'+d.getFullYear();
const diaSem=d=>DS[d.getDay()]+', '+ddmm(d);
const dt=(dmy,t)=>{const m=String(dmy).match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);if(!m)return null;let a=+m[3];if(a<100)a+=2000;const h=String(t||'0:0').match(/(\d{1,2})[:h](\d{2})/)||[0,0,0];return new Date(a,+m[2]-1,+m[1],+h[1],+h[2])};
const porCod={};AP.forEach(a=>porCod[a[0]]=a);
function acharAeroportos(txt){const n=tira(txt),r=[];
 AP.forEach(a=>a[2].split('|').forEach(k=>{const re=new RegExp('(^|[^a-z])'+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'([^a-z]|$)','g');let m;while((m=re.exec(n)))r.push({i:m.index,a})}));
 r.sort((x,y)=>x.i-y.i);const out=[];r.forEach(x=>{if(!out.length||out[out.length-1].a[0]!==x.a[0]&&x.i>out[out.length-1].i+2)out.push(x)});return out.map(x=>x.a)}
const rot=a=>a?a[1]+' ('+a[0]+')':'';
function codigo(t){t=String(t||'').toUpperCase();if(porCod[t])return t;const f=t.replace(/0/g,'O').replace(/1/g,'I').replace(/5/g,'S').replace(/8/g,'B');return porCod[f]?f:''}
function ciaDoTexto(txt){const n=tira(txt);for(const [nome,re] of CIANOME)if(new RegExp(re).test(n))return nome;return ''}

/* Formato 1: tabela de segmentos (cia · voo · saída · chegada · origem · destino) */
// separa número do voo e dia quando o OCR junta os dois (AZ67526/07/2026, AZ 6752 6/07/2026)
function separaVooDia(l){let duv='';
 const r=/(?<![A-Z])([A-Z][A-Z0-9]|[0-9][A-Z])\s?(\d{3,4})(\s?)(\d{1,2})\/(\d{1,2})\/(\d{2,4})(\D{0,6}?)(\d{1,2}[:h]\d{2})\s*(\d{1,2})\/(\d{1,2})\/(\d{2,4})\s*[-–—]?\s*(\d{1,2}[:h]\d{2})/;
 const m=l.match(r);if(!m)return {l,duv};
 const dig=m[2]+m[4],colado=m[3]==='';if(!colado&&!(m[2].length===4&&m[4].length===1))return {l,duv};
 const ok=(num,dia)=>{if(num.length<2||num.length>4||+dia<1||+dia>31)return false;const a=dt(dia+'/'+m[5]+'/'+m[6],m[8]),b=dt(m[9]+'/'+m[10]+'/'+m[11],m[12]);if(!a||!b||a.getDate()!==+dia)return false;const h=(b-a)/36e5;return h>0.3&&h<=20};
 const cand=[];for(const nd of [2,1]){const num=dig.slice(0,dig.length-nd),dia=dig.slice(-nd);if(ok(num,dia))cand.push([num,dia])}
 if(cand.length===1){const [num,dia]=cand[0];if(num!==m[2]||dia!==m[4])duv='o número do voo e o dia vieram juntos na leitura ("'+m[1]+' '+m[2]+m[3]+m[4]+'/'+m[5]+'"); separei como '+m[1]+' '+num+' em '+dia.padStart(2,'0')+'/'+m[5]+'.';return {l:l.replace(m[0],m[1]+' '+num+' '+dia+'/'+m[5]+'/'+m[6]+m[7]+m[8]+' '+m[9]+'/'+m[10]+'/'+m[11]+' '+m[12]),duv,certo:true}}
 return {l,duv:'não deu para separar com segurança o número do voo e o dia ("'+m[0].slice(0,24)+'…").'}}
function lerTabela(txt){const legs=[];txt=String(txt).replace(/([A-Z]{2})B(\d{4})(?=\D)/g,'$1 $2');
 const marca=[];txt=txt.split('\n').map((l,i)=>{const x=separaVooDia(l);marca[i]={orig:l.trim(),duv:x.duv,forte:!x.certo&&!!x.duv};return x.l}).join('\n');
 const linhaDe=pos=>txt.slice(0,pos).split('\n').length-1;
 const re=/(?<![A-Z])([A-Z][A-Z0-9]|[0-9][A-Z])\s?(\d{2,4})(?=[^\d]|\d{1,2}\/\d{1,2}\/\d{2,4})[^\d\n]{0,6}(\d{1,2}\/\d{1,2}\/\d{2,4})\s*[-–—]?\s*(\d{1,2}[:h]\d{2})\s*(\d{1,2}\/\d{1,2}\/\d{2,4})\s*[-–—]?\s*(\d{1,2}[:h]\d{2})([^\n]*)/g;let m;
 while((m=re.exec(txt))){const resto=m[7].replace(/\s?\d{2,3}\s+[A-Za-z]\b.*$/,'');let ap=acharAeroportos(resto);if(ap.length<2){const cs=(resto.match(/\b[A-Z0-9]{3}\b/g)||[]).map(codigo).filter(Boolean);if(cs.length>=2)ap=[porCod[cs[0]],porCod[cs[cs.length-1]]]}
  let orig=rot(ap[0]),dest=rot(ap[1]);
  if(!dest){const pc=resto.replace(/[—|]/g,' ').split(/\s+[-–]\s+/).map(s=>s.trim()).filter(Boolean);orig=orig||pc[0]||'';dest=pc[pc.length-1]||''}
  const li=linhaDe(m.index),mk=marca[li]||{};
  legs.push({par:'direto',cod:m[1],num:m[1]+' '+m[2],cia:CIA[m[1]]||'',sai:dt(m[3],m[4]),che:dt(m[5],m[6]),orig,dest,a1:ap[0],a2:ap[1],linha:mk.orig||'',duvida:mk.forte?mk.duv:'',nota:mk.forte?'':mk.duv})}
 const usadas=new Set(legs.map(l=>l._li));const cand=String(txt).split('\n').filter(l=>/\b([A-Z][A-Z0-9]|[0-9][A-Z])\s?\d{3,4}/.test(l)&&/\d{1,2}\/\d{1,2}\/\d{2,4}/.test(l));legs._descartadas=Math.max(0,cand.length-legs.length);
 return legs.length?legs:lerMesAbreviado(txt)}
// Tabelas com mês abreviado, sem ano. O calendário de referência serve
// apenas para comparar trechos. Nunca exibir seu ano ou dia da semana.
function lerMesAbreviado(txt){
 const legs=[];
 const data=String.raw`(\d{1,2})\s*([a-z]{3})\.?\s+(\d{1,2})[:h]([0-5]\d)h?`;
 const re=new RegExp(String.raw`\b(\d{1,4})\s+${data}\s+${data}\s+(\d{1,2}):([0-5]\d)\b(.*)$`,'i');
 function hora(m,i,ano){
  const d=+m[i],mes=MES[m[i+1].toLowerCase()],h=+m[i+2];
  if(!mes||h>23||d<1)return null;
  const t=new Date(ano,mes-1,d,h,+m[i+3]);
  return t.getMonth()===mes-1?t:null;
 }
 for(const linha of String(txt).split(/\r?\n/)){
  const limpa=linha.replace(/[|¦]/g,' ').trim(),m=re.exec(limpa);
  if(!m)continue;
  const ap=Array.from(m[12].toUpperCase().matchAll(/\b[A-Z]{3}(?=\s*[-–—])/g),x=>porCod[x[0]]);
  if(!ap[0]||!ap[1])continue;
  const ant=legs.at(-1)?.sai;
  let sai=hora(m,2,ant?.getFullYear()||2000);
  if(ant&&sai&&ant.getMonth()===11&&sai.getMonth()<11)sai=hora(m,2,ant.getFullYear()+1);
  if(!sai)continue;
  let che=hora(m,6,sai.getFullYear());
  if(che&&che<sai&&sai.getMonth()===11&&che.getMonth()===0)che=hora(m,6,sai.getFullYear()+1);
  if(!che||Math.abs(che-sai)>2*86400000)continue;
  const cab=limpa.slice(0,m.index).trim();
  const cod=cab.match(/\b([A-Z][A-Z0-9]|[0-9][A-Z])$/)?.[1];
  const cia=ciaDoTexto(cab)||CIA[cod]||'';
  legs.push({semAno:true,linha:linha.trim(),cia,num:(CIA[cod]?cod+' ':'')+m[1],sai,che,
   a1:ap[0],a2:ap[1],orig:rot(ap[0]),dest:rot(ap[1]),par:p2(m[10])+'h'+m[11]});
 }
 return legs;
}
/* Formato 2: cartão Ida/Volta com horários e códigos de aeroporto */
function lerCartao(txt){const L=txt.split('\n').map(s=>s.trim()).filter(Boolean),legs=[];let cur=null;const cia=ciaDoTexto(txt);
 const reH=/\b(ida|volta)\b[^\d\n]{0,14}(\d{1,2})\s+(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[a-z]*\.?\s+(\d{4})/i;
 L.forEach((l,i)=>{const h=tira(l).match(reH);
  if(h){cur={sentido:h[1].toLowerCase()==='volta'?'Volta':'Ida',dia:new Date(+h[4],MES[h[3].toLowerCase()]-1,+h[2]),cia,par:''};legs.push(cur);return}
  if(!cur)return;
  if(!cur.hs){const t=l.match(/(\d{1,2}:\d{2})\D+(\d{1,2}:\d{2})(\s*\+\s*\d)?/);if(t){cur.hs=hh(t[1]);cur.hc=hh(t[2]);if(t[3])cur.mais=+t[3].replace(/\D/g,'');return}}
  if(cur.hs&&!cur.o){const c=(l.match(/\b[A-Z0-9]{3}\b/g)||[]).map(codigo).filter(Boolean);if(c.length>=2){cur.o=c[0];cur.d=c[c.length-1];return}}
  const p=tira(l).match(/(\d)\s*(parada|escala|conex)/);if(p)cur.par=p[1]+(p[1]==='1'?' parada':' paradas');
  if(/voo direto|sem escala|direto/i.test(tira(l))&&!/parada|escala/.test(tira(l).replace('sem escala','')))cur.par='direto';
  const n=l.match(/\b([A-Z][A-Z0-9]|[0-9][A-Z])\s?(\d{3,4})\b/);if(n&&CIA[n[1]]&&!cur.num)cur.num=n[1]+' '+n[2];
 });
 return legs.filter(c=>c.hs&&c.o)}
/* Hotel */
const titulo=t=>String(t).toLowerCase().replace(/(^|[\s,(/-])([a-zà-ú])/g,(m,a,b)=>a+b.toUpperCase()).replace(/\b(Vip|Spa|Bb|Ii|Iii)\b/g,w=>w.toUpperCase()).replace(/\b(De|Da|Do|Dos|Das|E|Em)\b/g,w=>w.toLowerCase());
const REG=[[/all ?inclusive|tudo inclu/,'All Inclusive'],[/sem cafe|sem refei|so hospedagem|somente quarto|apenas quarto|room only/,'Sem café da manhã'],[/pensao completa|full board/,'Pensão completa'],[/meia pensao|half board/,'Meia pensão'],[/cafe da manha|breakfast/,'Café da manhã']];
function lerHotel(txt){const n=tira(txt);if(!/(check-?in|checkout|check-?out|estadia|hospedagem|entrada\s*:?\s*\d|di[aá]rias?)/.test(n)||!/(noite|quarto|apartamento|apto|diaria)/.test(n))return null;
 const fmtB=/entrada\s*:?\s*\d{1,2}\/\d{1,2}\/\d{2,4}/.test(n);
 if(fmtB){const L=txt.split('\n').map(s=>s.trim()).filter(Boolean),h={};
  const iN=L.findIndex(l=>/(hotel|resort|pousada|\binn\b|suites|flat|lodge|palace|hostel|apart)/i.test(l)&&!/(apartamentos|regime|tipo)/i.test(l));
  if(iN>=0){const nm=limpa(L[iN]);h.h_nome=nm===nm.toUpperCase()?titulo(nm):nm;const ad=L[iN+1]||'';if(ad&&!/(adulto|entrada|crian)/i.test(ad))h.h_end=limpa(ad)}
  const e=n.match(/entrada\s*:?\s*(\d{1,2})\/(\d{1,2})\/(\d{2,4})/),sd=n.match(/sa[ií]da\s*:?\s*(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
  const D=m=>new Date(+m[3]<100?2000+ +m[3]:+m[3],+m[2]-1,+m[1]);
  if(e){h._in=D(e);h.h_in=p2(e[1])+'/'+p2(e[2])}if(sd){h._out=D(sd);h.h_out=p2(sd[1])+'/'+p2(sd[2])}
  const di=n.match(/di[aá]rias?\)?\s*:?\s*(\d+)/);h.h_noites=di?di[1]:(h._in&&h._out?String(Math.round((h._out-h._in)/864e5)):'');
  const ad=n.match(/adultos?\s*:?\s*(\d+)/),cr=n.match(/crian[cç]as?\s*:?\s*(\d+)/);const na=ad?+ad[1]:0,nc=cr?+cr[1]:0;
  if(na)h.h_ocup=na+(na===1?' adulto':' adultos')+(nc?' e '+nc+(nc===1?' criança':' crianças'):'');h._ad=na;h._cr=nc;
  const rr=REG.find(([re])=>re.test(n));if(rr)h.h_reg=rr[1];
  const lq=L.find(l=>REG.some(([re])=>re.test(tira(l)))&&!/regime/i.test(l));
  if(lq){const t=tira(lq);let cut=lq.length;REG.forEach(([re])=>{const m=t.match(re);if(m&&m.index<cut)cut=m.index});const q=limpa(lq.slice(0,cut)).replace(/[_]+/g,' ').replace(/^(?:[OoQ0□☐]\s+)+/,'');if(q.length>2)h.h_quarto=q===q.toUpperCase()?titulo(q):q}
  if(/nao[ -]?reembols/.test(n))h.h_reemb='nao';else if(/reembols/.test(n))h.h_reemb='sim';
  const ateR=n.match(/(?:reembols[aá]vel|cancelamento (?:gratuito|gratis|sem custo)|cancele gratis|cancelamento gratuito)[^\n\d]{0,25}?(?:ate|até)\s*(\d{1,2}\/\d{1,2}\/\d{2,4}|\d{1,2}\s+(?:de\s+)?(?:jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[a-z]*\.?(?:\s+(?:de\s+)?\d{4})?)/);if(ateR){h.h_reemb='sim';h.h_ate=ateR[1]}
  if(/cobrancas? no local|taxa (de turismo|municipal|local)|city tax/.test(n))h.h_nota='Pode haver taxa local cobrada no hotel.';
  return h}
 const L=txt.split('\n').map(s=>s.trim()).filter(Boolean);const h={};
 const iNome=L.findIndex(l=>/(resort|hotel|pousada|\binn\b|suites|flat|lodge|palace|village|beach|club|eco|hostel|apart)/i.test(l)&&!/(ver |quarto|selecionad)/i.test(l));
 if(iNome>=0){let nm=L[iNome].replace(/^[^A-Za-zÀ-ú]+/,'');const rg=nm.match(/^(.*?(all inclusive|caf[eé] da manh[aã]|meia pens[aã]o|pens[aã]o completa))/i);
  nm=rg?rg[1]:nm.split(/\s{2,}/)[0].replace(/(\s+(\S{1,3}|[A-Z]{4,}))+\s*$/,'');h.h_nome=nm.trim();
  const ad=L[iNome+1]||'';if(ad&&!/check|ver no mapa/i.test(ad))h.h_end=ad.replace(/^(\S{1,2}\s+)+/,'').replace(/^[^A-Za-zÀ-ú]+/,'').trim()}
 const reD=/(\d{1,2})\s+(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[a-z]*\.?\s+(\d{4})\s*[-–]?\s*(\d{1,2}:\d{2})?/g;const ds=[...n.matchAll(reD)];
 const fmt=x=>p2(x[1])+'/'+p2(MES[x[2]])+(x[4]?' · '+(x[4].endsWith(':00')?String(+x[4].split(':')[0])+'h':hh(x[4])):'');
 if(ds[0]){h.h_in=fmt(ds[0]);h._in=new Date(+ds[0][3],MES[ds[0][2]]-1,+ds[0][1])}
 if(ds[1]){h.h_out=fmt(ds[1]);h._out=new Date(+ds[1][3],MES[ds[1][2]]-1,+ds[1][1])}
 const nt=n.match(/(\d+)\s*noites?/);if(nt)h.h_noites=nt[1];
 const q=L.find(l=>/(apartamento|su[ií]te|chal[eé]|bangal[oô]|standard|luxo|superior|deluxe|master|studio|quarto (duplo|triplo|casal|standard|luxo|superior))/i.test(l)&&!/(selecionad|ocultar|ver detalhes|noites)/i.test(l));
 if(q)h.h_quarto=q.replace(/^[^A-Za-zÀ-ú]+/,'').replace(/^(\S{1,2}\s+)+/,'').split(/\s{2,}/)[0].trim();
 const ad=n.match(/(\d+)\s*adulto/),cr=n.match(/(\d+)\s*crian/);
 if(ad)h.h_ocup=ad[1]+(ad[1]==='1'?' adulto':' adultos')+(cr?' e '+cr[1]+(cr[1]==='1'?' criança':' crianças'):'');
 const rgx=REG.find(([re])=>re.test(n));if(rgx)h.h_reg=rgx[1];
 if(/nao[ -]?reembols/.test(n))h.h_reemb='nao';else if(/reembols/.test(n))h.h_reemb='sim';
 const ateR=n.match(/(?:reembols[aá]vel|cancelamento (?:gratuito|gratis|sem custo)|cancele gratis|cancelamento gratuito)[^\n\d]{0,25}?(?:ate|até)\s*(\d{1,2}\/\d{1,2}\/\d{2,4}|\d{1,2}\s+(?:de\s+)?(?:jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[a-z]*\.?(?:\s+(?:de\s+)?\d{4})?)/);if(ateR){h.h_reemb='sim';h.h_ate=ateR[1]}
 if(/cobrancas? no local/.test(n))h.h_nota='Podem haver cobranças no local.';
 h._ad=ad?+ad[1]:0;h._cr=cr?+cr[1]:0;return h}
/* ---- preços: total x subtotal x taxas, moeda, cobertura, parcela ---- */
const MOE=[[/^(r\$|brl)$/i,'BRL'],[/^(us\$|u\$|usd|\$)$/i,'USD'],[/^(eur|€)$/i,'EUR'],[/^(£|gbp)$/i,'GBP'],[/^(ars)$/i,'ARS'],[/^(clp)$/i,'CLP']];
const moedaDe=s=>{for(const [re,c] of MOE)if(re.test(String(s).trim()))return c;return ''};
function numero(raw){let s=String(raw||'').replace(/[^\d.,]/g,'');if(!s)return NaN;
 const lc=s.lastIndexOf(','),lp=s.lastIndexOf('.');
 if(lc>=0&&lp>=0){const dec=lc>lp?',':'.';const th=dec===','?'.':',';s=s.split(th).join('');s=s.replace(dec,'.')}
 else if(lc>=0){if(/,\d{1,2}$/.test(s)&&(s.match(/,/g)||[]).length===1)s=s.replace(',','.');else if(/^\d{1,3}(,\d{3})+$/.test(s))s=s.split(',').join('');else return NaN}
 else if(lp>=0){if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.split('.').join('');else if(/\.\d{1,2}$/.test(s)&&(s.match(/\./g)||[]).length===1){}else return NaN}
 const n=parseFloat(s);return isNaN(n)?NaN:n}
const brTxt=n=>n.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
function precos(txt,op){op=op||{};const out={valor:'',moeda:'',original:'',candidatos:[],avisos:[],conflito:false,porPessoa:false,porNoite:false,partes:{}};
 const L=String(txt||'').split('\n');const toks=[];
 const re=/(R\$|BRL|US\$|U\$|USD|EUR|€|£|GBP|ARS|CLP)\s?(\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{1,2})?(?!\d)|\d+(?:[.,]\d{1,2})?(?![\d.,]\d))(\s*mil\b)?|((?:\d{1,3}(?:[.,]\d{3})+|\d+)[.,]\d{2})\s?(BRL|USD|EUR|€)/gi;
 L.forEach((ln,li)=>{let m;re.lastIndex=0;while((m=re.exec(ln))){const cur=moedaDe(m[1]||m[5]),raw=(m[2]||m[4]||'').replace(/\s/g,'');let v=numero(raw);if(isNaN(v))continue;if(m[3])v*=1000;
   const antes=tira(ln.slice(Math.max(0,m.index-40),m.index)),depois=tira(ln.slice(m.index+m[0].length,m.index+m[0].length+25)),linha=tira(ln),prev=tira(L[li-1]||'');
   let rot='livre';const redondo=!/[.,]\d{1,2}$/.test(raw);
   if(m[3]||(op.seguro&&((cur!=='BRL'&&redondo&&v>=1000)||(redondo&&v>=10000)))||/(cobertura|dmh|despesas? medic|assistencia medica|limite|indeniza|morte|invalidez|bagagem|extravio|cancelamento de viagem|regresso|odontol|hospitalar|\bate\b)/.test(antes+' '+(antes.trim()||/\d/.test(prev)?'':prev)))rot='cobertura';
   else if(/\d+\s*x\s*(de\s*)?$/.test(antes)||/^\s*(\/|por)\s*m[eê]s/.test(depois))rot='parcela';
   else if(/sub-?\s?total|tarifa\b|valor da tarifa|valor base|^\s*base\b/.test(antes))rot='subtotal';
   else if(/(taxas?|impostos?|encargos?|\bfees?\b|\btax(es)?\b|tx\.? emb)/.test(antes)&&!/total/.test(antes.replace(/sub-?\s?total/g,'')))rot='taxas';
   else if(/(total|preco final|a pagar|valor final)/.test(antes.replace(/sub-?\s?total/g,'')))rot='total';
   else if(/(preco|valor|a partir de|por pessoa|por adulto|custo)/.test(antes))rot='preco';
   if(rot!=='cobertura'&&rot!=='parcela'&&(/^\s*(por|\/|p\/)\s*(pessoa|adulto|pax|passageiro)/.test(depois)||/(por|p\/)\s*(pessoa|adulto|pax|passageiro)\s*:?\s*$/.test(antes)||/(valor|preco|tarifa)\s+(por|p\/)\s*(pessoa|adulto)/.test(antes)))out.porPessoa=true;
   if(rot!=='cobertura'&&rot!=='parcela'&&(/^\s*(por|\/|p\/)\s*(noite|diaria|dia)\b/.test(depois)||/(diaria|por noite|p\/ noite|valor da noite|noite)\s*:?\s*$/.test(antes)))out.porNoite=true;
   toks.push({cur,v,rot,li})}});
 const uteis=toks.filter(t=>t.rot!=='cobertura'&&t.rot!=='parcela');
 const dist=a=>[...new Map(a.map(t=>[t.cur+t.v.toFixed(2),t])).values()];
 const tot=dist(uteis.filter(t=>t.rot==='total')),sub=dist(uteis.filter(t=>t.rot==='subtotal')),tax=dist(uteis.filter(t=>t.rot==='taxas'));
 let esc=null;
 if(tot.length){esc=tot[tot.length-1];if(tot.length>1){out.conflito=true;out.avisos.push('Encontrei mais de um total: '+tot.map(t=>t.cur+' '+brTxt(t.v)).join(', ')+'. Confira qual vale.')}
  if(sub.length===1&&tax.length===1&&sub[0].cur===esc.cur&&Math.abs(sub[0].v+tax[0].v-esc.v)>0.05){out.conflito=true;out.avisos.push('Tarifa '+brTxt(sub[0].v)+' + taxas '+brTxt(tax[0].v)+' não fecham com o total '+brTxt(esc.v)+'. Confira.')}}
 else if(sub.length===1&&tax.length===1&&sub[0].cur===tax[0].cur){esc={cur:sub[0].cur,v:sub[0].v+tax[0].v};out.avisos.push('Somei tarifa '+brTxt(sub[0].v)+' + taxas '+brTxt(tax[0].v)+' = '+brTxt(esc.v)+'. Confira se as taxas já estão incluídas.')}
 else{const pr=dist(uteis.filter(t=>t.rot==='preco')),lv=dist(uteis.filter(t=>t.rot==='livre'||t.rot==='subtotal'));
  const base=pr.length?pr:lv;
  if(base.length===1)esc=base[0];else if(base.length>1){out.candidatos=base.map(t=>t.cur+' '+brTxt(t.v));out.avisos.push('Encontrei vários valores no print ('+out.candidatos.join(', ')+') e não sei qual é o preço. Digite o valor.')}}
 if(sub.length)out.partes.subtotal=brTxt(sub[0].v);if(tax.length)out.partes.taxas=brTxt(tax[0].v);
 if(esc){out.moeda=esc.cur||'BRL';if(out.moeda==='BRL')out.valor=brTxt(esc.v);else{out.original=brTxt(esc.v);out.avisos.push('O preço está em '+out.moeda+' '+brTxt(esc.v)+'. Informe o câmbio ou o valor em reais.')}}
 if(out.porPessoa&&(out.valor||out.original))out.avisos.push('O valor '+(out.valor||out.moeda+' '+out.original)+' é por pessoa.');
 if(out.porNoite&&(out.valor||out.original))out.avisos.push('O valor '+(out.valor||out.moeda+' '+out.original)+' é por diária.');
 if(esc){out.base=esc.v}
 return out}
function valores(txt){return precos(txt).valor}


/* Junta tudo */
function montar(textos,dig){dig=dig||{};const grupos=[];let hotel=null,valorLido='',precoLido=null,descart=0;
 textos.forEach(txt=>{const hl=lerHotel(txt);if(hl&&!hotel)hotel=hl;if(!precoLido){const pz=precos(txt);if(pz.valor||pz.original||pz.candidatos.length){precoLido=pz;valorLido=pz.valor}}
  const tb=lerTabela(txt);descart+=tb._descartadas||0;
  if(tb.length){tb.sort((a,b)=>a.sai-b.sai);let corte=-1;
   const o0=tb[0].a1,fim=tb[tb.length-1].a2,volta=o0&&fim&&o0[1]===fim[1]&&tb.length>1;
   if(volta){let bg=-1;for(let i=1;i<tb.length;i++){const gp=tb[i].sai-tb[i-1].che;if(gp>bg){bg=gp;corte=i}}}
   else{for(let i=1;i<tb.length;i++)if(tb[i].sai-tb[i-1].che>24*3600e3){corte=i;break}}
   tb.forEach((l,i)=>l.sentido=corte>0&&i>=corte?'Volta':'Ida');grupos.push(tb);return}
  const ct=lerCartao(txt);
  if(ct.length){grupos.push(ct.map(c=>{const sai=new Date(c.dia);const [h1,m1]=c.hs.split('h');sai.setHours(+h1,+m1);const che=new Date(c.dia);const [h2,m2]=c.hc.split('h');che.setHours(+h2,+m2);
   if(c.mais)che.setDate(che.getDate()+c.mais);else if(che<sai)che.setDate(che.getDate()+1);
   return {sentido:c.sentido,cia:c.cia,num:c.num||'',sai,che,orig:rot(porCod[c.o]),dest:rot(porCod[c.d]),a1:porCod[c.o],a2:porCod[c.d],par:c.par}}))}
 });
 // um print só com a volta completa o print anterior só com a ida
 const opc=[];grupos.forEach(g=>{const prev=opc[opc.length-1];
  const fim=prev&&prev[prev.length-1],virada=fim&&fim.semAno&&g[0].semAno&&fim.che.getMonth()===11&&g[0].sai.getMonth()===0;
  if(virada)g.forEach(l=>{l.sai=new Date(l.sai);l.sai.setFullYear(fim.che.getFullYear()+1);l.che=new Date(l.che);l.che.setFullYear(fim.che.getFullYear()+(l.che.getMonth()===11?0:1))});
  const soVolta=g.every(l=>l.sentido==='Volta')||(prev&&prev.every(l=>l.sentido==='Ida')&&prev.length&&g[0].a1&&fim.a2&&g[0].a1[1]===fim.a2[1]&&g[0].sai>fim.che);
  if(prev&&prev.every(l=>l.sentido==='Ida')&&soVolta){g.forEach(l=>l.sentido='Volta');prev.push(...g)}else opc.push(g)});
 const lista=s=>String(s||'').split(/\s*[\/;|]\s*|\s+e\s+/).map(x=>x.trim()).filter(Boolean);
 const vs=lista(dig.valor),ps=lista(dig.parcelas);
 opc.forEach(g=>g.forEach((l,j)=>{const pv=g[j-1],ms=[];if(l.duvida)ms.push(l.duvida);
  if(l.sai&&l.che){const h=(l.che-l.sai)/36e5;if(h<=0.3||h>20)ms.push('duração do voo de '+(h>0?Math.round(h)+'h':'0h ou negativa')+', improvável')}
  if(!l.a1||!l.a2)ms.push('aeroporto não identificado');
  if(pv&&pv.sentido===l.sentido&&pv.a2&&l.a1&&pv.a2[1]!==l.a1[1])ms.push('não começa onde o trecho anterior terminou ('+pv.a2[0]+' → '+l.a1[0]+')');
  if(pv&&pv.sentido===l.sentido&&pv.che&&l.sai&&l.sai<pv.che)ms.push('sai antes de o trecho anterior chegar');
  l.duvida=ms.join('; ')}));
 const opts=opc.map((g,i)=>{const voos=g.map((l,j)=>{const nx=g[j+1];let conx='';
   if(nx&&nx.sentido===l.sentido){const min=Math.round((nx.sai-l.che)/60000);if(min>0&&min<24*60)conx='Conexão em '+((l.a2&&l.a2[1])||'')+' de '+Math.floor(min/60)+'h'+p2(min%60)}
   const outro=l.che&&l.sai&&ddmm(l.che)!==ddmm(l.sai);
   return {linha:l.linha||'',duvida:l.duvida||'',nota:l.nota||'',sentido:l.sentido,dia:l.sai?(l.semAno?ddmm(l.sai):diaSem(l.sai)):'',cia:l.cia,num:l.num,hs:l.sai?p2(l.sai.getHours())+'h'+p2(l.sai.getMinutes()):'',orig:l.orig,hc:l.che?p2(l.che.getHours())+'h'+p2(l.che.getMinutes()):'',dest:l.dest+(outro?' · '+ddmm(l.che):''),conx,par:l.par||''}});
  const cias=[...new Set(g.map(l=>l.cia).filter(Boolean))];const cx=g.filter((l,j)=>g[j+1]&&g[j+1].sentido===l.sentido).map(l=>l.a2&&l.a2[1]).filter(Boolean);
  return {titulo:opc.length>1?cias.join(' + ')+([...new Set(cx)].length?', via '+[...new Set(cx)].join(' e '):''):'',valor:vs[i]||(i===0?(dig.valor||valorLido):''),parcelas:ps[i]||ps[0]||'',badge:'',voos}});
 if(!opts.length)opts.push({titulo:'',valor:vs[0]||dig.valor||valorLido,parcelas:ps[0]||'',badge:'',voos:[]});
 const todos=opc.flat(),ida=todos.filter(l=>l.sentido==='Ida'),volta=todos.filter(l=>l.sentido==='Volta');
 const s={};const temVoo=todos.length>0;
 s.tipo=temVoo&&hotel?'pacote':hotel?'hotel':'aereo';
 const g0=opc[0]||[],i0=g0.filter(l=>l.sentido==='Ida'),v0=g0.filter(l=>l.sentido==='Volta');
 if(temVoo){const o=i0[0]?.a1,d=i0[i0.length-1]?.a2;s.rota=(o?o[1]:'')+' → '+(d?d[1]:'')+(v0.length?' · ida e volta':' · somente ida');
  const exibida=l=>l.semAno?ddmm(l.sai):dataBR(l.sai);s.data=i0[0]?.sai?exibida(i0[0])+(v0[0]?.sai?' a '+exibida(v0[0]):''):'';s.semAno=todos.some(l=>l.semAno)}
 else if(hotel){s.rota=(hotel.h_nome||'Hospedagem')+(hotel.h_noites?' · '+hotel.h_noites+' noites':'');s.data=hotel._in?dataBR(hotel._in)+(hotel._out?' a '+dataBR(hotel._out):''):''}
 const cias=[...new Set(todos.map(l=>l.cia).filter(Boolean))];
 if(s.tipo==='aereo'){s.k3='Companhia';s.v3=opts.length===1&&cias.length===1?cias[0]:''}else{s.k3='Regime';s.v3=hotel&&hotel.h_reg||''}
 s.pax=dig.pax||(hotel&&hotel.h_ocup)||'';
 const ad=String(s.pax).match(/(\d+)\s*adult/),cr=/crian|beb[eê]|infant/i.test(String(s.pax));s.nadt=ad&&!cr?+ad[1]:0;
 s.exterior=todos.some(l=>(l.a1&&!BR.has(l.a1[0]))||(l.a2&&!BR.has(l.a2[0])));
 if(hotel){s.temhotel=true;['h_nome','h_end','h_quarto','h_ocup','h_in','h_out','h_noites','h_reg','h_reemb','h_ate','h_nota'].forEach(k=>s[k]=hotel[k]||'')}
 s.opts=opts;
 const aviso=[];if(todos.some(l=>l.semAno))aviso.push('A tabela não informa o ano: confirme o ano e complete a data da viagem.');if(descart)aviso.push(descart+(descart>1?' linhas parecidas com voo não foram lidas':' linha parecida com voo não foi lida')+'. Confira os trechos com a oferta.');if(!temVoo&&!hotel)aviso.push('Não encontrei voos nem hotel nos prints.');
 todos.forEach(l=>{if(!l.a1||!l.a2)aviso.push('Confira os aeroportos do voo '+(l.num||'')+'.')});
 if(temVoo&&ida[0]&&volta.length&&ida[0].a1&&volta[volta.length-1].a2&&ida[0].a1[0]!==volta[volta.length-1].a2[0])aviso.push('A ida sai de '+ida[0].a1[0]+' e a volta chega em '+volta[volta.length-1].a2[0]+'.');
 const bt=tira(textos.join('\n'));let bag=null;
 if(/(somente|apenas|so) (o )?item pessoal|sem bagagem de mao|nao inclui bagagem de mao/.test(bt))bag={b_bolsa:true,b_mao:false,b_desp:false};
 else if(/bagagem de mao|mala de mao|10 ?kg/.test(bt)||/bagagem despachada|mala despachada|23 ?kg/.test(bt)){const nd=bt.match(/(\d)\s*(?:x\s*)?(?:bagagens?|malas?) despachadas?/);bag={b_bolsa:/item pessoal|bolsa|mochila/.test(bt)||true,b_mao:/bagagem de mao|mala de mao|10 ?kg/.test(bt)&&!/sem bagagem de mao/.test(bt),b_desp:/bagagem despachada|mala despachada|23 ?kg/.test(bt)&&!/sem bagagem despachada|bagagem despachada nao inclu/.test(bt),b_qd:nd?nd[1]:'1'}}
 s._bag=bag;s._preco=precoLido;s._avisos=[...new Set(aviso)];return s}

/* ---- seguro, passeio e traslado ---- */
const linhas=t=>String(t||'').split('\n').map(s=>s.replace(/\s+/g,' ').trim()).filter(s=>s.length>1);
const limpa=l=>String(l||'').replace(/^[^A-Za-zÀ-ú0-9]+/,'').replace(/[|_~*©®°•»«¢§¬]+/g,' ').replace(/\s{2,}/g,' ').trim();
const semPreco=l=>limpa(String(l).replace(/(R\$|BRL)\s*[\d.]+,\d{2}.*$/i,'')).replace(/[-–:·]\s*$/,'').trim();
const UI=/\b(ver mais|ver detalhes|detalhes|selecionar|selecionado|adicionar|remover|comprar|reservar|continuar|prosseguir|voltar|fechar|filtrar|ordenar|pre[cç]o final|subtotal)\b/i;
function datas(t){const out=[],n=tira(t);let m;
 const r1=/(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/g;while((m=r1.exec(t))){const a=m[3]?(+m[3]<100?2000+ +m[3]:+m[3]):null;if(+m[2]>=1&&+m[2]<=12&&+m[1]>=1&&+m[1]<=31)out.push({i:m.index,d:+m[1],m:+m[2],a})}
 const r2=/(\d{1,2})\s+(?:de\s+)?(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[a-z]*\.?(?:\s+(?:de\s+)?(\d{4}))?/g;while((m=r2.exec(n)))out.push({i:m.index,d:+m[1],m:MES[m[2]],a:m[3]?+m[3]:null});
 out.sort((x,y)=>x.i-y.i);const u=[];out.forEach(x=>{if(!u.some(y=>y.d===x.d&&y.m===x.m))u.push(x)});return u}
const fD=x=>p2(x.d)+'/'+p2(x.m)+(x.a?'/'+x.a:'');
const fDia=x=>x.a?diaSem(new Date(x.a,x.m-1,x.d)):p2(x.d)+'/'+p2(x.m);
function periodo(t){const d=datas(t);if(d.length>=2)return p2(d[0].d)+'/'+p2(d[0].m)+' a '+fD(d[1]);if(d.length)return fD(d[0]);const n=tira(t).match(/(\d+)\s*dias/);return n?n[1]+' dias':''}
const juntar=(L,re,max)=>L.filter(l=>re.test(tira(l))&&!UI.test(l)).map(semPreco).filter(l=>l.length>3&&l.length<110).slice(0,max).join('\n');
function lerSeguro(txt){const L=linhas(txt),n=tira(txt),o={};
 const SEG=/assist ?card|affinity|\bgta|global travel|travel ace|universal assistance|coris|intermac|vital card|\bapril\b|allianz|porto seguro|mondial|europ assistance|tokio marine|sulamerica|mapfre|\baxa\b|next seguro|seguros? promo|world nomads|real seguro|amil|bradesco seguro/;
 const cab=l=>!/\d/.test(l)&&(tira(l).match(/\b(plano|dmh|covid|dias|preco|cobertura|valor|seguradora|produto)\b/g)||[]).length>=2;
 const lp=L.find(l=>SEG.test(tira(l))&&!UI.test(l)&&!cab(l))||L.find(l=>/(plano|seguro viagem|seguro|assist[eê]ncia|\bAC ?\d{2,3}\b)/i.test(l)&&!UI.test(l)&&!/(n[aã]o viaje|incluir|cobertura)/i.test(l)&&!cab(l));
 if(lp){let pl=semPreco(lp);if(pl===pl.toUpperCase())pl=titulo(pl);const cut=pl.search(/\s*(USD|US\$|U\$|EUR|€)\s?[\d.]/i);if(cut>3)pl=pl.slice(0,cut);o.plano=pl.replace(/\b(Incluso|Inclu[ií]do)\b.*$/i,'').replace(/\s+\d+\s*dias.*$/i,'').trim()}
 const lc=L.find(l=>/(m[eé]dic|dmh|hospitalar|assist[eê]ncia m|cobertura)/i.test(tira(l))&&/(usd|us\$|u\$|eur|€|r\$|\d{2,3}[.,]?\d{3}|mil)/i.test(l));
 if(lc)o.cob=limpa(lc).replace(/\s*[-–:·]?\s*(pre[cç]o|valor)\b.*$/i,'').trim();
 else{const u=String(txt).match(/(USD|US\$|U\$|EUR|€)\s?([\d.]{2,9})/i);if(u){const mo=u[1].toUpperCase().replace('U$','USD').replace('US$','USD').replace('€','EUR');o.cob=(/(dmh|medic|hospital)/.test(n)?mo+' '+u[2]+' em despesas médicas':'Cobertura de '+mo+' '+u[2])}}
 o.per=periodo(txt);
 o.det=juntar(L.filter(l=>l!==lc&&l!==lp&&!cab(l)),/(bagagem|cancelamento|odontol|covid|morte|invalidez|regresso|translado medico|traslado medico|medicamentos|gestante|esporte|atraso)/,4);
 if(/covid/.test(n)&&/inclu/.test(n)&&!/covid/.test(tira(o.det)))o.det=(o.det?o.det+'\n':'')+'Cobertura para Covid-19 inclusa';
 const pz=precos(txt,{seguro:true});o.valor=pz.valor;o._preco=pz;return o}
function extrasAtiv(txt){const n=tira(txt),x=[];
 const av=String(txt).match(/(\d[.,]\d)\s*\(?\s*([\d.]+)\s*avalia/i);if(av)x.push('Avaliação '+av[1].replace('.',',')+' de 5 ('+av[2]+' avaliações)');
 const du=n.match(/dura[cç][aã]o\s*:?\s*([\d,.]+\s*(?:a\s*[\d,.]+\s*)?(?:horas?|h|minutos|min|dias?))/);if(du)x.push('Duração: '+du[1]);
 if(/cancelamento (gratuito|gratis|gratuito)|cancele ate|cancelamento gratis/.test(n))x.push('Cancelamento gratuito (conforme regras do fornecedor)');
 const gi=String(txt).match(/guia[^\n]{0,8}?(?:em\s*|:\s*|—\s*|-\s*)?((?:portugu[eê]s|ingl[eê]s|espanhol|franc[eê]s|italiano)(?:[, e]+(?:portugu[eê]s|ingl[eê]s|espanhol|franc[eê]s|italiano))*)/i);if(gi)x.push('Guia: '+gi[1]);
 if(/(retirada|busca|traslado|transporte)[^\n]{0,25}(hotel|inclu)/.test(n))x.push('Busca no hotel incluída');
 if(/grupo pequeno/.test(n))x.push('Grupo pequeno');if(/(tour|passeio|grupo) privad|particular/.test(n))x.push('Privativo');
 if(/ingressos? inclu|entradas? inclu/.test(n))x.push('Ingressos incluídos');
 return x}
function lerPasseio(txt){const L=linhas(txt),o={};
 const KW=/(passeio|tour|excurs|ingresso|visita|parque|trilha|mergulho|lancha|catamar|buggy|escuna|jardineira|degusta|cruzeiro|show|museu|praia|ilha|cachoeira|safari|aqu[aá]rio|teleferico|bondinho)/;
 const ok=l=>l.length>=6&&l.length<=90&&/[A-Za-zÀ-ú]{3}/.test(l)&&!UI.test(l)&&!/(R\$|total|valor|pre[cç]o|^\d)/i.test(l)&&!/^(inclui|incluso|dura|sa[ií]da|hor[aá]rio|data|ponto)/i.test(tira(l));
 const iA=L.findIndex(l=>/(avalia|fornecedor|R\$|\d[.,]\d\s*(★|\(|\d)|\d{1,2}\/\d{1,2}|^\s*(data|dura[cç][aã]o|hor[aá]rio|sa[ií]da|inclui|local|ponto|idioma|total|valor|pre[cç]o)\b)/i.test(l));
 if(iA>0&&iA<=3){const tt=L.slice(0,iA).map((l,i)=>i?l.replace(/^[*•·|]+\s*/,'').trim():limpa(l)).join(' ').replace(/\s+-\s*-?/g,' - ').replace(/\s{2,}/g,' ').trim();if(tt.length>=8&&tt.length<=150&&!UI.test(tt)){o.nome=tt;o._usados=L.slice(0,iA)}}
 const ln=o.nome?null:(L.find(l=>KW.test(tira(l))&&ok(limpa(l)))||L.map(limpa).find(ok));
 if(ln){let nm=semPreco(ln);const nx=limpa(L[L.indexOf(ln)+1]||'');if(nx&&nx.length<=22&&/^[A-ZÀ-Ú0-9]/.test(nx)&&!/(avalia|fornecedor|\d[.,]\d|R\$)/i.test(nx))nm+=' '+nx;o.nome=nm}
 if(o.nome){const du=o.nome.match(/\b(\d+(?:[,.]\d+)?)\s*(h|horas?|hrs?|min(?:utos)?)\b/i);if(du)o._dur=du[1]+' '+(/^m/i.test(du[2])?'min':(du[1]==='1'?'hora':'horas'));
  o.nome=o.nome.replace(/\b\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b/g,'').replace(/\b\d{1,2}\s+(?:de\s+)?(?:jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[a-zç]*\.?(?:\s+(?:de\s+)?\d{4})?/gi,'').replace(/\b(?:dom|seg|ter|qua|qui|sex|s[aá]b)\.?,?\s*(?=[-–·|,]|$)/gi,'').replace(/\b\d+(?:[,.]\d+)?\s*(?:h|horas?|hrs?|min(?:utos)?)\b/gi,'').replace(/\b\d{1,2}[:h]\d{2}\b/g,'').replace(/(\s*[-–·|,]\s*)+$/,'').replace(/^(\s*[-–·|,]\s*)+/,'').replace(/\s*([-–·|])\s*([-–·|]\s*)+/g,' $1 ').replace(/\s{2,}/g,' ').trim()}
 const d=datas(txt);if(d.length)o.data=fDia(d[0]);
 const ex=extrasAtiv(txt);if(o._dur&&!ex.some(e=>/^Dura/.test(e)))ex.splice(ex[0]&&/^Avalia/.test(ex[0])?1:0,0,'Duração: '+o._dur);delete o._dur;const usd=o._usados;delete o._usados;o.det=[...ex,...juntar(L.filter(l=>l!==ln&&!(usd||[]).includes(l)&&!/(fornecedor|avalia|retirada|busca no|cancel|dura[cç]|guia)/i.test(l)),/(inclui|incluso|\d+\s*h(oras)?\b|saida|horario|ponto de encontro|almoco|embarque|retorno)/,4).split('\n').filter(l=>{const k=x=>tira(x).replace(/[^a-z0-9]/g,'').slice(0,10);return l&&!ex.some(e=>k(e)===k(l))})].slice(0,6).join('\n');
 const pz=precos(txt);o.valor=pz.valor;o._preco=pz;return o}
function lerTraslado(txt){const L=linhas(txt),n=tira(txt),o={};
 const sep=l=>limpa(String(l).replace(/\s*(?:->|=>|>|→|\/|\||\bx\b|\bpara\b|–|—)\s*/g,' → ')).replace(/\s+-\s+(?=(hotel|aeroporto|porto|rodovi|terminal))/gi,' → ').replace(/^(traslado|transfer|translado)\s*(de\s+)?/i,'').replace(/\s+-\s+servi[cç]o.*$/i,'').replace(/\s+-\s+(privativo|compartilhado|regular).*$/i,'').replace(/(\s*→\s*)+/g,' → ').replace(/^→\s*|\s*→$/g,'').trim();
 const lt=L.find(l=>/aeroporto|airport/.test(tira(l))&&/hotel|pousada|resort/.test(tira(l))&&!UI.test(l));
 const ap=acharAeroportos(txt)[0];const apN=ap?'Aeroporto de '+ap[1]+' ('+ap[0]+')':'Aeroporto';
 const iv=/(ida e volta|in\s*\/\s*out|in e out|chegada e sa[ií]da|round ?trip|ida\/volta)/.test(n);
 if(lt){o.trecho=semPreco(sep(lt));if(ap&&/^aeroporto(\s*→|$)/i.test(o.trecho))o.trecho=o.trecho.replace(/^aeroporto/i,apN).replace(/→\s*aeroporto$/i,'→ '+apN);if(iv&&!/→.*→/.test(o.trecho))o.trecho+=' (ida e volta)'}
 else if(iv)o.trecho=apN+' → Hotel → '+apN.replace(/^Aeroporto de /,'Aeroporto de ');
 else if(/\b(out|saida|partida)\b/.test(n)&&!/\b(in|chegada)\b/.test(n))o.trecho='Hotel → '+apN;
 else if(/aeroporto|airport|traslado|transfer/.test(n))o.trecho=apN+' → Hotel';
 o.tipo=/privativ|private|particular/.test(n)?'Privativo':/compartilhad|shared/.test(n)?'Compartilhado':/regular/.test(n)?'Regular':'';
 const d=datas(txt);if(d.length)o.data=d.slice(0,2).map(fDia).join(' e ');
 const ex=extrasAtiv(txt).filter(e=>!/^(Privativo|Busca no hotel)/.test(e));
 o.det=[...ex,...juntar(L.filter(l=>l!==lt&&!/fornecedor|avalia/i.test(l)),/(veiculo|passageiros?\b|bagagens?|motorista|recepcao|placa|\bvan\b|carro|sedan|minivan|espera|ate \d+ (pessoas|pax)|capacidade|ar[- ]condicionado)/,3).split('\n').filter(Boolean)].slice(0,5).join('\n');
 const pz=precos(txt);o.valor=pz.valor;o._preco=pz;return o}

/* Aluguel de carro (print avulso ou linha de pacote) */
const LOCADORAS=/\b(alamo|hertz|avis|budget|enterprise|national|dollar|thrifty|sixt|europcar|localiza|movida|unidas|foco|rentcars|fox|ace|payless|keddy|goldcar|firefly)\b/i;
const reCarro=/(or similar|ou similar|o similar|\bcategoria\b|\bgrupo [a-z0-9]{1,3}\b|aluguel de carro|locacao de veiculo|loca[cç][aã]o|rent a car)/i;
function limpaCarro(t){let m=tiraIcone(String(t)).replace(/\s+/g,' ').trim();let loc='';const lm=m.match(LOCADORAS);
 if(lm){loc=titulo(lm[1].toLowerCase());m=m.replace(new RegExp('\\s*[-–|·]?\\s*'+lm[1]+'\\b','i'),' ').trim()}
 m=m.replace(/\s*[-–]\s*$/,'').trim();if(m===m.toUpperCase())m=titulo(m.toLowerCase()).replace(/\b(Bmw|Vw|Suv|Gm)\b/g,w=>w.toUpperCase());m=m.replace(/\bor similar\b/i,'ou similar').replace(/\bou similar\b/i,'ou similar');return {modelo:m,locadora:loc}}
function lerCarro(txt){const L=linhas(txt),n=tira(txt),o={};
 const lc=L.find(l=>reCarro.test(tira(l))&&!UI.test(l))||L.find(l=>LOCADORAS.test(l)&&!UI.test(l));
 if(lc){const {modelo,locadora}=limpaCarro(semPreco(lc.split(/\d{1,2}\/\d{1,2}\/\d{2,4}/)[0]));o.modelo=modelo;o.locadora=locadora}
 if(!o.locadora){const lm=String(txt).match(LOCADORAS);if(lm)o.locadora=titulo(lm[1].toLowerCase())}
 const d=datas(txt);if(d.length)o.retirada=fDia(d[0]);if(d.length>1)o.devolucao=fDia(d[1]);
 const det=[];if(/km livre|quilometragem livre|unlimited mileage/.test(n))det.push('Quilometragem livre');if(/seguro|protec|cdw|ldw/.test(n))det.push('Proteção conforme a tarifa da locadora');if(/automatic|automatico/.test(n))det.push('Câmbio automático');if(/ar[- ]condicionado|a\/c/.test(n))det.push('Ar-condicionado');
 o.det=det.join('\n');const pz=precos(txt);o.valor=pz.valor;o._preco=pz;return o}

/* Pacote fechado (ex.: print de "Voo + Hotel" com traslado e seguro e um só "Preço total da reserva").
   Cada serviço vem sem preço próprio; o valor é do pacote inteiro. Devolve null quando o texto não é esse tipo de print. */
function valorPacote(l){const m=String(l).match(/R\$\s*([\d][\d.,\s]*\d)/i);if(!m)return null;const t=m[1].replace(/\s+/g,'');
 const c=t.match(/^(\d{1,3}(?:[.,]?\d{3})*)[.,](\d{2})$/);if(c)return +(c[1].replace(/\D/g,''))+(+c[2])/100;const v=numero(t);return isNaN(v)?null:v}
/* Ícone do print lido pelo OCR como um caractere solto no começo (É, T, 7, &, =, »). Artigos A, O e E ficam. */
const tiraIcone=l=>String(l).replace(/^[^A-Za-zÀ-ú0-9]*/,'').replace(/^(?![AOE]\s)[A-Za-zÀ-ú0-9](?=\s+[A-Za-zÀ-ú])\s+/,'').replace(/^[^A-Za-zÀ-ú0-9]+/,'').trim();
const FRASE_PAC=/(preco\s*tota\S?\s*da\s*reserva|valor\s*total\s*do\s*pacote|preco\s*total\s*do\s*pacote|total\s*do\s*pacote)/;
function lerPacote(txt,op){op=op||{};const n=tira(txt);
 const L=linhas(txt),out={voos:[],hotel:null,traslados:[],seguros:[],carros:[],adultos:0,avisos:[]};
 const reLeg=/\b([A-Z0-9]{3})\s+(\d{1,2})[:h](\d{2})\s*[-–]\s*([A-Z0-9]{3})\s+(\d{1,2})[:h](\d{2})\s+(\d{1,2}\/\d{1,2}\/\d{2,4})\s*[-–]\s*(\d{1,2}\/\d{1,2}\/\d{2,4})/;
 const legs=[];L.forEach(l=>{const m=l.match(reLeg);if(!m)return;const o=codigo(m[1]),d=codigo(m[4]);const sai=dt(m[7],m[2]+':'+m[3]),che=dt(m[8],m[5]+':'+m[6]);
  const lg={linha:l,o,d,sai,che,duvida:''};const ms=[];if(!porCod[o])ms.push('aeroporto de saída "'+m[1]+'" não reconhecido');if(!porCod[d])ms.push('aeroporto de chegada "'+m[4]+'" não reconhecido');
  if(sai&&che){const h=(che-sai)/36e5;if(!(h>0.3&&h<=48))ms.push('duração improvável ('+Math.round(h)+' h)')}else ms.push('data ou horário ilegível');lg.duvida=ms.join('; ');legs.push(lg)});
 legs.sort((a,b)=>(a.sai||0)-(b.sai||0));
 let corte=-1;if(legs.length>1&&legs[legs.length-1].d===legs[0].o){let bg=-1;for(let i=1;i<legs.length;i++){const gp=(legs[i].sai||0)-(legs[i-1].che||0);if(gp>bg){bg=gp;corte=i}}}legs.forEach((l,i)=>l.sentido=corte>0&&i>=corte?'Volta':'Ida');
 {const i0=legs.filter(l=>l.sentido==='Ida'),v0=legs.filter(l=>l.sentido==='Volta'),a=porCod[legs.length&&legs[0].o],z=porCod[i0.length&&i0[i0.length-1].d];
  out.rota=legs.length?(a?a[1]:legs[0].o)+' → '+(z?z[1]:i0[i0.length-1].d)+(v0.length?' · ida e volta':' · somente ida'):'';
  out.data=i0[0]&&i0[0].sai?dataBR(i0[0].sai)+(v0[0]&&v0[0].sai?' a '+dataBR(v0[0].sai):''):'';
  out.exterior=legs.some(l=>!BR.has(l.o)||!BR.has(l.d))}
 out.voos=legs.map(l=>{const outro=l.che&&l.sai&&ddmm(l.che)!==ddmm(l.sai);const nm=c=>porCod[c]?rot(porCod[c]):c;
  return {linha:l.linha,duvida:l.duvida,nota:'',sentido:l.sentido,dia:l.sai?diaSem(l.sai):'',cia:'',num:'',hs:l.sai?p2(l.sai.getHours())+'h'+p2(l.sai.getMinutes()):'',orig:nm(l.o),hc:l.che?p2(l.che.getHours())+'h'+p2(l.che.getMinutes()):'',dest:nm(l.d)+(outro?' · '+ddmm(l.che):''),conx:'',par:''}});
 const reTras=/(traslado|transfer|translado)/i,reSeg=/(assist ?card|seguro|affinity|travel ace|universal assistance|coris|intermac|vital card|allianz|mondial|gta\b|plano \d)/i,reFim=/(data de entrada|encargos|taxa de embarque|pre[cç]o total|adulto\(?s?\)?)/i;
 const bloco=i=>{const b=[L[i]];for(let j=i+1;j<L.length&&!reFim.test(L[j])&&!reTras.test(L[j])&&!reSeg.test(L[j])&&!reLeg.test(L[j]);j++)b.push(L[j]);const ad=L.slice(i,i+b.length+1).join(' ').match(/(\d+)\s*adulto/i);return {t:b.join(' '),ad:ad?+ad[1]:0}};
 L.forEach((l,i)=>{if(reLeg.test(l)||reFim.test(l))return;
  if(reTras.test(l)){const {t,ad}=bloco(i),tn=tira(t),tr={};
   const ap=t.match(/(aeroporto(?:\s+internacional)?(?:\s+de)?\s+[A-Za-zÀ-ú .]+?\s*\(([A-Z]{3})\))/i);const apN=ap?ap[1].replace(/\s+/g,' ').replace(/^aeroporto/i,'Aeroporto'):'Aeroporto';
   let apX=apN;if(!ap){const cod=(t.match(/\b([A-Z]{3})\b/g)||[]).find(c=>porCod[c]);if(cod)apX='Aeroporto de '+porCod[cod][1]+' ('+cod+')'}
   const iv=/(chegada e sa[ií]da|in\s*\/?\s*out|ida e volta|chegada\/sa[ií]da)/i.test(t);
   tr.trecho=iv?apX+' → Hotel → '+apX.replace(/^Aeroporto de /,'Aeroporto de ')+' (chegada e saída)':/(hot\w*|resort)\s+(para|ao|→)\s+(o\s+)?aeroporto/.test(tn)?'Hotel → '+apX:apX+' → Hotel';
   tr.tipo=/privad|privativ|private/.test(tn)?'Privativo':/compartilhad|shared|regular/.test(tn)?'Compartilhado':'';
   const d=t.match(/(\d{1,2}\/\d{1,2}\/\d{4})(?:\s*[-–]\s*(\d{1,2}):(\d{2}))?/);if(d){const x=dt(d[1],(d[2]||'0')+':'+(d[3]||'00'));if(x)tr.data=diaSem(x)+(d[2]&&!(+d[2]===0&&+d[3]===0)?' às '+p2(d[2])+'h'+d[3]:'')}
   const det=[];const cap=tn.match(/(\d)\s*[aá]\s*(\d{1,2})\s*passageiros/);if(cap)det.push('Veículo para '+cap[1]+' a '+cap[2]+' passageiros');const tr1=tn.match(/(\d+)\s*trechos?/);if(tr1)det.push(tr1[1]==='1'?'1 trecho (só ida)':tr1[1]+' trechos');
   const hr=tn.match(/das\s*(\d{1,2})\s*am\s*ate\s*(as\s*)?(\d{1,2})\s*pm/);if(hr)det.push('Atendimento das '+(+hr[1])+'h às '+((+hr[3])+12)+'h');
   if(/city ?tour/.test(tn))det.push('Inclui city tour');if(/concierge/.test(tn))det.push('Atendimento de concierge no destino');
   if(ad)det.push(ad+(ad>1?' adultos':' adulto'));tr.det=det.join('\n');out.traslados.push(tr);if(ad>out.adultos)out.adultos=ad;return}
  if(reSeg.test(l)){const {t,ad}=bloco(i),sg={};let pl=tiraIcone(t.split(/\d{1,2}\/\d{1,2}\/\d{4}/)[0]);const fx=pl.match(/[-–]\s*[O0]\s*a\s*(\d{2,3})(\s*anos)?\s*$/i);pl=pl.replace(/\s*[-–]\s*[O0]\s*a\s*\d{2,3}(\s*anos)?\s*$/i,'').trim();
   if(pl===pl.toUpperCase())pl=titulo(pl);sg.plano=pl;sg.per=periodo(t);const det=[];const fx2=fx||t.match(/[O0]\s*a\s*(\d{2,3})\s*anos/i)||String(txt).match(/[O0]\s*a\s*(\d{2,3})\s*\n?\s*anos/i);if(fx2)det.push('Para viajantes de 0 a '+fx2[1]+' anos');if(ad)det.push(ad+(ad>1?' adultos':' adulto'));sg.det=det.join('\n');sg.cob='';out.seguros.push(sg);if(ad>out.adultos)out.adultos=ad;return}
  if(reCarro.test(tira(l))||LOCADORAS.test(l)){const dd=l.match(/(\d{1,2}\/\d{1,2}\/\d{4})\s*[-–]\s*(\d{1,2}\/\d{1,2}\/\d{4})/);const {modelo,locadora}=limpaCarro(l.split(/\d{1,2}\/\d{1,2}\/\d{4}/)[0]);
   const c={modelo,locadora,retirada:'',devolucao:'',det:''};if(dd){const a=dt(dd[1],'0:00'),b=dt(dd[2],'0:00');c.retirada=a?diaSem(a):dd[1];c.devolucao=b?diaSem(b):dd[2]}out.carros.push(c);return}
  const h=l.match(/^(.*?)\s+(\d{1,2}\/\d{1,2}\/\d{4})\s*[-–]\s*(\d{1,2}\/\d{1,2}\/\d{4})\s*(.*)$/);
  if(h&&!out.hotel){const nome=tiraIcone(h[1]);if(nome.length<3)return;const a=dt(h[2],'0:00'),b=dt(h[3],'0:00');let reg='';for(const [re,v] of REG)if(re.test(tira(h[4]))){reg=v;break}
   out.hotel={nome:titulo(nome),in:a?diaSem(a):h[2],out:b?diaSem(b):h[3],noites:a&&b?String(Math.round((b-a)/864e5)):'',reg:reg||limpa(h[4]),_in:a,_out:b}}});
 const ent=String(txt).match(/data de entrada\s*(\d{1,2}\/\d{1,2}\/\d{4})\s*[-–]\s*data de sa[ií]da\s*(\d{1,2}\/\d{1,2}\/\d{4})/i);
 if(ent&&out.hotel&&out.hotel._out){const s2=dt(ent[2],'0:00');if(s2&&ddmm(s2)!==ddmm(out.hotel._out))out.avisos.push('O print diz saída em '+ddmm(s2)+', mas o hotel aparece até '+ddmm(out.hotel._out)+'. Confira o check-out e as noites.')}
 if(out.hotel){delete out.hotel._in;delete out.hotel._out}
 const achar=re=>{const l=L.find(x=>re.test(tira(x)));return l?valorPacote(l):null};
 let total=achar(FRASE_PAC);if(total==null)total=achar(/^\W*(valor total|total geral|total a pagar|total)\b/);const base=achar(/data de entrada|valor do pacote|tarifa/),enc=achar(/^encargos|encargos/),tx=achar(/taxa de embarque|impostos?\b/);
 const partes=[base,enc,tx].filter(v=>v!=null),soma=partes.length>1?Math.round(partes.reduce((a,b)=>a+b,0)*100)/100:null;
 let val=total;const pz={valor:'',moeda:'BRL',original:'',candidatos:[],avisos:[],conflito:false,porPessoa:false,porNoite:false};
 if(val!=null&&soma!=null&&Math.abs(val-soma)>0.02){pz.conflito=true;pz.avisos.push('O total do pacote lido (R$ '+brTxt(val)+') não bate com a soma das partes (R$ '+brTxt(soma)+'). Confira o "Preço total da reserva".')}
 else if(val==null&&soma!=null){val=soma;pz.conflito=true;pz.avisos.push('Não consegui ler o "Preço total da reserva". A soma das partes dá R$ '+brTxt(soma)+'. Confira.')}
 else if(val==null)out.avisos.push('Não encontrei o preço total no print. Digite em "Valor total do pacote".')
 if(val!=null){pz.valor=brTxt(val);pz.original=pz.valor}
 out.total=pz.valor;out.soma=soma;out.confere=!pz.conflito&&val!=null&&soma!=null;out._preco=pz;
 out.partes={pacote:base,encargos:enc,taxas:tx};
 const maior=re=>{let m=0;(n.match(re)||[]).forEach(x=>{const k=+x.match(/\d+/)[0];if(k>m)m=k});return m};
 out.adultos=Math.max(out.adultos,maior(/(\d+)\s*(adulto|adt\b|adult)/g));
 out.criancas=maior(/(\d+)\s*(crianca|chd\b|child|menor)/g);out.bebes=maior(/(\d+)\s*(bebe|inf\b|infant|colo)/g);
 out.paxLido=out.adultos>0;
 if(/(crianca|child|chd\b|bebe|infant|menor de|\binf\b)/.test(n)&&!out.criancas&&!out.bebes)out.criancasSemNumero=true;
 const temFrase=FRASE_PAC.test(n),estrutura=out.voos.length&&(out.hotel||out.traslados.length||out.seguros.length||out.carros.length);
 out.reconhecido=!!(temFrase||estrutura);
 if(!out.reconhecido&&!op.forcar)return null;
 return (out.voos.length||out.hotel||out.traslados.length||out.seguros.length||out.carros.length||val!=null)?out:null}
g.LeitorBinge={lerPacote,lerCarro,montar,lerTabela,lerCartao,lerHotel,lerSeguro,lerPasseio,lerTraslado,valores,precos,numero};

})(typeof window!=='undefined'?window:globalThis);
