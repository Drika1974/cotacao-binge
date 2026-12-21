# Roteiro do ChatGPT (testes/chatgpt/LEIA-ME.md), casos 01 a 15, no navegador.
# Preparar: cd testes && npm i
# Rodar:    python3 testes/e2e_roteiro_chatgpt.py
import http.server, threading, functools, sys, os, json
from pathlib import Path
from playwright.sync_api import sync_playwright

REPO = Path(__file__).resolve().parent.parent
# Testa beta/ quando existe (ramo main); senão a raiz. BINGE_SITE força outra pasta.
RAIZ = Path(os.environ['BINGE_SITE']) if os.environ.get('BINGE_SITE') else (REPO / 'beta' if (REPO / 'beta' / 'index.html').exists() else REPO)
PR = REPO / 'testes' / 'chatgpt' / 'prints'
NM = REPO / 'testes' / 'node_modules'
EVID = Path(os.environ.get('EVIDENCIAS', '/tmp/evidencias-roteiro')); EVID.mkdir(parents=True, exist_ok=True)
LIBS = {'html2canvas.min.js': NM / 'html2canvas/dist/html2canvas.min.js', 'jspdf.umd.min.js': NM / 'jspdf/dist/jspdf.umd.min.js'}

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(RAIZ)))
print('Testando', RAIZ)
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_address[1]}/index.html'

res = []
def caso(cod, nome, cond, obs=''):
    res.append((cod, nome, bool(cond), obs))
    print(('OK    ' if cond else 'FALHA ') + cod + ' ' + nome + ('' if cond else ' → ' + str(obs)[:300]))

def item(k, i): return f'.item[data-k="{k}"][data-i="{i}"]'
def bolsa(pg):
    # Marca a bolsa e, se os trechos vieram de imagem, a conferência "Conferi os trechos"
    # (exigida desde a 2ª auditoria: número/data lidos por OCR não podem ser validados sozinhos).
    pg.check(item('voo', 0) + ' [data-bag="b_bolsa"]')
    sel = '[data-trok]:not(:checked)'
    for _ in range(10):
        loc = pg.locator(sel)
        if not loc.count() or not loc.first.is_visible(): break
        loc.first.click(); pg.wait_for_timeout(100)
def sem_voo(pg): pg.click(item('voo', 0) + ' [data-rm]'); pg.click(item('voo', 0) + ' [data-rm]')
def anexa(pg, k, i, nome): pg.set_input_files(item(k, i) + ' [data-arq]', [str(PR / nome)])
def gerar(pg): pg.click('#ler'); pg.wait_for_selector('body.prev', timeout=180000); pg.wait_for_timeout(400)
def voltar(pg): pg.click('#voltar'); pg.wait_for_timeout(200)
def folha(pg): return pg.inner_text('#sheet')
def pend(pg): return pg.inner_text('#pend')
def conf(pg): return pg.inner_text('#avisos')
def bloqueado(pg): return pg.is_disabled('#pdf') and pg.is_disabled('#png')

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 1280, 'height': 900}, accept_downloads=True)
    def cdn(route):
        f = LIBS.get(route.request.url.rsplit('/', 1)[-1])
        route.fulfill(path=str(f), content_type='application/javascript') if f and f.exists() else route.continue_()
    ctx.route('**/cdnjs.cloudflare.com/**', cdn)
    pg = ctx.new_page(); erros = []
    pg.on('pageerror', lambda e: erros.append(str(e)))
    def novo(cliente='Cliente Teste', adultos='2'):
        pg.goto(URL); pg.wait_for_timeout(500); pg.click('#novo'); pg.fill('#cliente', cliente); pg.fill('#pax_a', adultos)

    # 01 voo1
    novo(); anexa(pg, 'voo', 0, 'voo1.png'); gerar(pg); t = folha(pg)
    caso('01', 'R$ 1.480 no total; valor por pessoa oculto enquanto há pendência', 'R$ 1.480,00' in t and 'R$ 740,00 por pessoa' not in t, t[-300:])
    caso('01', 'Somente item pessoal, sem mala de 10 kg automática', '1 bolsa ou mochila' in t and '10 kg' not in t, t)
    voltar(pg); bolsa(pg); gerar(pg)
    caso('01', 'Trechos conferidos: R$ 740 por pessoa aparece', 'R$ 740,00 por pessoa' in folha(pg), folha(pg)[-300:])
    pg.screenshot(path=str(EVID / '01.png'), full_page=True)

    # 02 voo2
    novo(); anexa(pg, 'voo', 0, 'voo2.png'); gerar(pg); t = folha(pg)
    caso('02', 'Ida e volta no mesmo dia, GRU–GIG–GRU', pg.inner_text('#sheet .rota') == 'Rio de Janeiro' and 'IDA' in t and 'VOLTA' in t and 'Rio de Janeiro (GIG)' in t, t[:500])
    caso('02', 'Sem conexão fictícia', 'Conexão' not in t, t)
    caso('02', 'Total R$ 2.400', 'R$ 2.400,00' in t, t[-200:])

    # 03 voo3
    novo(); anexa(pg, 'voo', 0, 'voo3.png'); gerar(pg); t = folha(pg)
    caso('03', 'R$ 1.480 e aeroportos identificados', 'R$ 1.480,00' in t and 'São Paulo (GRU)' in t and 'Rio de Janeiro (GIG)' in t, t[:400])
    caso('03', 'Não presume bagagem: pendência e envio bloqueado', 'Bagagem' not in t and 'bagagem' in pend(pg).lower() and bloqueado(pg), pend(pg))

    # 04 hotel1
    novo(); sem_voo(pg); pg.click('[data-add="hotel"]'); anexa(pg, 'hotel', 0, 'hotel1.png'); gerar(pg); t = folha(pg)
    caso('04', 'Quatro noites, dois adultos, café, não reembolsável, R$ 3.200',
         all(x in t for x in ['4 noites', '2 adultos', 'Café da manhã', 'Tarifa não reembolsável', 'R$ 3.200,00']), t)
    caso('04', 'Tarifa não reembolsável aparece em "Confira"', 'NÃO reembolsável' in conf(pg), conf(pg))

    # 05 hotel2
    novo(); sem_voo(pg); pg.click('[data-add="hotel"]'); anexa(pg, 'hotel', 0, 'hotel2.png'); gerar(pg); t = folha(pg)
    caso('05', 'Sem café e reembolso até 01/03/2027', 'Sem café da manhã' in t and 'Reembolsável até 01/03/2027' in t, t)
    caso('05', 'EUR 850 exige confirmação para converter (bloqueado, sem R$ 850)', 'EUR 850,00' in pend(pg) and bloqueado(pg) and 'R$ 850' not in t, pend(pg))
    pg.screenshot(path=str(EVID / '05.png'), full_page=True)

    # 06 seguro
    novo(); sem_voo(pg); pg.click('[data-add="seguro"]'); anexa(pg, 'seguro', 0, 'seguro.png'); gerar(pg); t = folha(pg)
    caso('06', 'Cobertura R$ 100.000 separada do preço de R$ 320', 'Cobertura médica R$ 100.000,00' in t and 'R$ 320,00' in t, t)

    # 07 passeio
    novo(); sem_voo(pg); pg.click('[data-add="passeio"]'); anexa(pg, 'passeio', 0, 'passeio.png'); gerar(pg); t = folha(pg)
    caso('07', 'R$ 240, data 12/03 e duração de 4 horas sem repetição no título',
         'R$ 240,00' in t and '12/03' in t and 'Duração: 4 horas' in t and 'Passeio de barco\n' in t + '\n' and 'Passeio de barco Data' not in t, t)

    # 08 traslado
    novo(); sem_voo(pg); pg.click('[data-add="traslado"]'); anexa(pg, 'traslado', 0, 'traslado.png'); gerar(pg); t = folha(pg)
    caso('08', 'R$ 180, privativo, aeroporto para hotel em 10/03', 'R$ 180,00' in t and 'Privativo' in t and '10/03' in t and 'Aeroporto' in t and 'otel' in t, t)

    # 09 troca de print
    novo(); anexa(pg, 'voo', 0, 'voo1.png'); gerar(pg); voltar(pg)
    pg.click(item('voo', 0) + ' [data-rmf="0"]'); anexa(pg, 'voo', 0, 'voo2.png'); gerar(pg); t = folha(pg)
    caso('09', 'Ao trocar voo1 por voo2 o preço passa a R$ 2.400', 'R$ 2.400,00' in t and 'R$ 1.480,00' not in t, t[-200:])
    caso('09', 'A mudança aparece em "Confira"', '2.400,00' in conf(pg), conf(pg))
    voltar(pg); pg.fill(item('voo', 0) + ' [data-v="valor"]', '2.100,00')
    pg.click(item('voo', 0) + ' [data-rmf="0"]'); anexa(pg, 'voo', 0, 'voo1.png'); gerar(pg)
    caso('09', 'Preço manual divergente: exige confirmação e bloqueia', 'Confirme qual vale' in pend(pg) and bloqueado(pg) and 'R$ 2.100,00' in folha(pg), pend(pg))
    voltar(pg); pg.click(item('voo', 0) + ' [data-okconf]'); bolsa(pg); gerar(pg)
    caso('09', 'Depois de confirmar, mantém o valor manual e libera', 'R$ 2.100,00' in folha(pg) and not bloqueado(pg), pend(pg))

    # 10 pacote voo3 + hotel1
    def pacote_base():
        novo(); pg.check('#pac'); anexa(pg, 'voo', 0, 'voo3.png'); pg.click('[data-add="hotel"]'); anexa(pg, 'hotel', 0, 'hotel1.png')
    pacote_base(); gerar(pg); voltar(pg); bolsa(pg); gerar(pg); t = folha(pg)
    caso('10', 'Pacote R$ 4.680 e R$ 2.340 por adulto', 'R$ 4.680,00' in t and 'R$ 2.340,00 por pessoa' in t, t[-300:])
    voltar(pg); pg.fill(item('hotel', 0) + ' [data-v="valor"]', ''); gerar(pg); t = folha(pg)
    caso('10', 'Sem o preço do hotel: total incompleto bloqueado', 'sem preço' in pend(pg) and bloqueado(pg) and 'R$ 1.480,00' not in t and 'R$ 4.680,00' not in t, pend(pg))

    # 11 1234.56
    voltar(pg); pg.fill(item('hotel', 0) + ' [data-v="valor"]', '1234.56'); pg.press(item('hotel', 0) + ' [data-v="valor"]', 'Tab'); gerar(pg); t = folha(pg)
    caso('11', 'Hotel digitado 1234.56: conjunto R$ 2.714,56 (nunca R$ 124.936)', 'R$ 2.714,56' in t and '124.936' not in t, t[-300:])

    # 12 alternativas
    voltar(pg); pg.fill(item('hotel', 0) + ' [data-v="valor"]', '3.200,00')
    pg.click('[data-add="hotel"]'); pg.click(item('hotel', 1) + ' summary'); pg.fill(item('hotel', 1) + ' [data-f="nome"]', 'Hotel Alternativo'); pg.fill(item('hotel', 1) + ' [data-v="valor"]', '2.500,00')
    gerar(pg); t = folha(pg)
    caso('12', 'Totais alternativos R$ 4.680 e R$ 3.980', 'R$ 4.680,00' in t and 'R$ 3.980,00' in t and 'R$ 7.180,00' not in t, t[-500:])
    voltar(pg); pg.check('[data-cumul="hotel"]'); gerar(pg)
    caso('12', 'Soma os dois só quando confirmados como cumulativos (R$ 7.180)', 'R$ 7.180,00' in folha(pg), folha(pg)[-200:])

    # 13 nove passeios de R$ 120
    pacote_base(); gerar(pg); voltar(pg); bolsa(pg)
    for i in range(9):
        pg.click('[data-add="passeio"]'); pg.fill(item('passeio', i) + ' [data-f="nome"]', f'Passeio {i+1}'); pg.fill(item('passeio', i) + ' [data-f="det"]', 'Saída 9h\nInclui guia'); pg.fill(item('passeio', i) + ' [data-v="valor"]', '120,00')
    gerar(pg); t = folha(pg)
    caso('13', 'Pacote com nove passeios: R$ 5.760', 'R$ 5.760,00' in t, t[-300:])
    r = pg.evaluate("""()=>{const cs=window.__binge.cortes();const sh=document.getElementById('sheet'),t=sh.getBoundingClientRect().top;const y=s=>sh.querySelector(s).getBoundingClientRect().top-t;const pag=v=>cs.filter(c=>c<=v).length;return {paginas:cs.length+1,total:pag(y('.inv.pacote')),contato:pag(y('.ct'))}}""")
    caso('13', 'Paginação com total e contato na mesma página', r['paginas'] >= 2 and r['total'] == r['contato'], r)
    with pg.expect_download() as d: pg.click('#pdf')
    d.value.save_as(str(EVID / '13.pdf'))
    pngs = []
    pg.on('download', lambda dl: pngs.append(dl))
    pg.click('#png'); pg.wait_for_timeout(4000)
    for i, dl in enumerate(pngs): dl.save_as(str(EVID / f'13-{i+1}.png'))
    caso('13', 'PDF e PNG gerados (uma imagem por página)', os.path.getsize(EVID / '13.pdf') > 20000 and len(pngs) == r['paginas'], {'pngs': len(pngs), 'paginas': r['paginas']})

    # 14 histórico: salvar, recarregar, abrir, duplicar, excluir a cópia
    novo('Cliente Histórico'); sem_voo(pg); pg.click('[data-add="hotel"]'); anexa(pg, 'hotel', 0, 'hotel1.png'); gerar(pg)
    pg.wait_for_selector('#salvamsg:has-text("salva")', timeout=5000)
    pg.reload(); pg.wait_for_timeout(600); pg.click('#histbox summary')
    pg.click('#hist li:has-text("Cliente Histórico") [data-ab]'); pg.wait_for_timeout(300)
    caso('14', 'Reabrir preserva a cotação e os alertas', 'R$ 3.200,00' in folha(pg) and 'NÃO reembolsável' in conf(pg), conf(pg))
    voltar(pg); pg.click('#histbox summary') if not pg.is_visible('#hist') else None
    pg.click('#hist li:has-text("Cliente Histórico") [data-dup]'); pg.wait_for_timeout(300)
    pg.fill('#cliente', 'Cliente Histórico (cópia)'); pg.fill(item('hotel', 0) + ' [data-v="valor"]', '3.500,00'); gerar(pg)
    caso('14', 'Cópia exige revalidar preços e condições', 'cópia' in pend(pg) and bloqueado(pg), pend(pg))
    voltar(pg); pg.check('#dupok'); gerar(pg)
    caso('14', 'Depois de conferir, a cópia é liberada com o novo preço', 'R$ 3.500,00' in folha(pg) and not bloqueado(pg), pend(pg))
    h = pg.evaluate("()=>JSON.parse(localStorage.getItem('binge-cotacoes')).map(x=>[x.cliente,x.dados.P.hotel?.[0]?.valor])")
    caso('14', 'Original isolado da cópia (R$ 3.200 x R$ 3.500)', ['Cliente Histórico', '3.200,00'] in h and ['Cliente Histórico (cópia)', '3.500,00'] in h, h)
    voltar(pg)
    if not pg.is_visible('#hist li'): pg.click('#histbox summary')
    bt = pg.locator('#hist li:has-text("(cópia)") [data-ex]'); bt.click(); bt.click(); pg.wait_for_timeout(300)
    h = pg.evaluate("()=>JSON.parse(localStorage.getItem('binge-cotacoes')).map(x=>x.cliente)")
    caso('14', 'Excluir a cópia mantém o original', 'Cliente Histórico' in h and 'Cliente Histórico (cópia)' not in h, h)

    # 15 falha de escrita local
    novo('Cliente Falha'); pg.evaluate("()=>{window.__orig=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new Error('armazenamento cheio')}}")
    anexa(pg, 'voo', 0, 'voo1.png'); gerar(pg); pg.wait_for_timeout(300); m = pg.inner_text('#salvamsg')
    caso('15', 'Sem confirmação falsa', 'NÃO foi salva' in m and 'salva neste navegador ✓' not in m, m)
    pg.evaluate("()=>{Storage.prototype.setItem=window.__orig}"); pg.click('#retry'); pg.wait_for_timeout(400); m = pg.inner_text('#salvamsg')
    caso('15', 'Permite tentar de novo e então confirma', 'salva' in m and '✓' in m, m)

    caso('--', 'Nenhum erro de JavaScript', not erros, erros[:3])
    b.close()
srv.shutdown()
json.dump([dict(caso=c, verificacao=n, ok=o, obs=str(x)[:300]) for c, n, o, x in res], open(EVID / 'resultado.json', 'w'), ensure_ascii=False, indent=1)
ok = sum(1 for r in res if r[2]); print(f'\n{ok} de {len(res)} verificações passaram · evidências em {EVID}')
sys.exit(0 if ok == len(res) else 1)
