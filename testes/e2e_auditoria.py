# Testes de ponta a ponta dos casos da auditoria (09/12/2026), no navegador.
# Preparar: cd testes && npm i && python3 gerar_exemplos.py
# Rodar:    python3 testes/e2e_auditoria.py
import http.server, threading, functools, sys, os, re
from pathlib import Path
from playwright.sync_api import sync_playwright

REPO = Path(__file__).resolve().parent.parent
# Testa beta/ quando existe (ramo main); senão a raiz. BINGE_SITE força outra pasta.
RAIZ = Path(os.environ['BINGE_SITE']) if os.environ.get('BINGE_SITE') else (REPO / 'beta' if (REPO / 'beta' / 'index.html').exists() else REPO)
EX = REPO / 'testes' / 'exemplos'
NM = REPO / 'testes' / 'node_modules'
LIBS = {'html2canvas.min.js': NM / 'html2canvas/dist/html2canvas.min.js', 'jspdf.umd.min.js': NM / 'jspdf/dist/jspdf.umd.min.js'}

class Quieto(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quieto, directory=str(RAIZ)))
print('Testando', RAIZ)
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_address[1]}/index.html'

ok = falhas = 0
def caso(nome, cond, info=''):
    global ok, falhas
    if cond: ok += 1; print('OK    ', nome)
    else: falhas += 1; print('FALHA ', nome, '→', info)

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

def novo(pg):
    pg.goto(URL); pg.wait_for_timeout(600)

def gerar(pg):
    pg.click('#ler'); pg.wait_for_selector('body.prev', timeout=180000); pg.wait_for_timeout(400)

def voltar(pg): pg.click('#voltar'); pg.wait_for_timeout(200)

def folha(pg): return pg.inner_text('#sheet')

def pend(pg): return pg.inner_text('#pend')

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 1100, 'height': 900}, accept_downloads=True)
    def rota_cdn(route):
        nome = route.request.url.rsplit('/', 1)[-1]
        f = LIBS.get(nome)
        if f and f.exists(): route.fulfill(path=str(f), content_type='application/javascript')
        else: route.continue_()
    ctx.route('**/cdnjs.cloudflare.com/**', rota_cdn)
    pg = ctx.new_page()
    erros = []
    pg.on('pageerror', lambda e: erros.append(str(e)))

    # 1. Subtotal, taxas e total + bagagem só item pessoal
    novo(pg)
    pg.set_input_files(item('voo', 0) + ' [data-arq]', [str(EX / 'voo_subtotal_taxas.png')])
    pg.fill('#cliente', 'Teste Casal'); pg.fill('#pax_a', '2')
    gerar(pg)
    t = folha(pg)
    caso('1. Total do PDF é R$ 1.480,00 (não o subtotal)', 'R$ 1.480,00' in t and 'R$ 1.200,00' not in t, t[:300])
    caso('1. Valor por pessoa oculto enquanto há pendência', 'R$ 740,00 por pessoa' not in t, t[-400:])
    caso('1. "Somente item pessoal" do print marca só a bolsa e pede conferência', '1 bolsa ou mochila' in t and 'bagagem de mão' not in t and 'bagagem marcada pelo que o print diz' in pg.inner_text('#avisos'), t)
    voltar(pg); bolsa(pg); gerar(pg)
    caso('1. Com a bagagem definida e os trechos conferidos, o PDF é liberado', not pg.is_disabled('#pdf'), pend(pg))
    caso('1. Liberado: valor por pessoa R$ 740,00', 'R$ 740,00 por pessoa' in folha(pg), folha(pg)[-400:])
    novo(pg); pg.set_input_files(item('voo', 0) + ' [data-arq]', [str(EX / 'voo_1200.png')]); pg.fill('#cliente', 'Teste Sem Bagagem'); pg.fill('#pax_a', '1'); gerar(pg)
    caso('1. Print sem bagagem: nada é presumido e o PDF fica bloqueado', pg.is_disabled('#pdf') and 'bagagem' in pend(pg).lower() and not re.search(r'(bolsa ou mochila|até 10 kg|até 23 kg)', folha(pg)), folha(pg))

    # 2. Moeda estrangeira
    novo(pg)
    pg.click('[data-add="hotel"]'); pg.click(item('voo', 0) + ' [data-rm]'); pg.click(item('voo', 0) + ' [data-rm]')
    pg.set_input_files(item('hotel', 0) + ' [data-arq]', [str(EX / 'hotel_euro.png')])
    pg.fill('#cliente', 'Teste Euro'); pg.fill('#pax_a', '2')
    gerar(pg); t = folha(pg)
    caso('2. EUR 850 não aparece como R$ 850', 'R$ 850' not in t, t[-300:])
    caso('2. Pendência pede câmbio ou valor em reais', 'EUR 850,00' in pend(pg) and pg.is_disabled('#pdf'), pend(pg))
    voltar(pg); pg.fill(item('hotel', 0) + ' [data-cambio]', '6,20'); gerar(pg); t = folha(pg)
    caso('2. Com câmbio 6,20 o valor vira R$ 5.270,00', 'R$ 5.270,00' in t, t[-300:])

    # 3. Seguro: cobertura x preço
    novo(pg)
    pg.click(item('voo', 0) + ' [data-rm]'); pg.click(item('voo', 0) + ' [data-rm]')
    pg.click('[data-add="seguro"]'); pg.set_input_files(item('seguro', 0) + ' [data-arq]', [str(EX / 'seguro_100mil.png')])
    pg.fill('#cliente', 'Teste Seguro'); pg.fill('#pax_a', '1')
    gerar(pg); t = folha(pg)
    caso('3. Seguro custa R$ 320,00 (a cobertura de R$ 100 mil não é o preço)', 'R$ 320,00' in t and 'R$ 100.000,00' not in t, t[-400:])

    # 4. Troca do print
    novo(pg)
    pg.set_input_files(item('voo', 0) + ' [data-arq]', [str(EX / 'voo_1200.png')]); bolsa(pg)
    pg.fill('#cliente', 'Teste Troca'); pg.fill('#pax_a', '1')
    gerar(pg)
    caso('4. Primeiro print: R$ 1.200,00', 'R$ 1.200,00' in folha(pg), folha(pg)[-300:])
    voltar(pg); pg.click(item('voo', 0) + ' [data-rmf="0"]')
    pg.set_input_files(item('voo', 0) + ' [data-arq]', [str(EX / 'voo_novo_2400.png')])
    gerar(pg); t = folha(pg)
    caso('4. Novo print: a proposta passa a R$ 2.400,00', 'R$ 2.400,00' in t and 'R$ 1.200,00' not in t, t[-300:])
    caso('4. A mudança de valor é destacada', '2.400,00' in pg.inner_text('#avisos'), pg.inner_text('#avisos'))
    voltar(pg); pg.fill(item('voo', 0) + ' [data-v="valor"]', '2.350,00')
    pg.click(item('voo', 0) + ' [data-rmf="0"]'); pg.set_input_files(item('voo', 0) + ' [data-arq]', [str(EX / 'voo_1200.png')])
    gerar(pg)
    caso('4. Ajuste manual do valor é preservado ao trocar o print', 'R$ 2.350,00' in folha(pg), folha(pg)[-300:])

    # 5. Hotel sem preço no pacote
    novo(pg)
    pg.check('#pac'); pg.fill(item('voo', 0) + ' [data-v="valor"]', '1.480,00'); bolsa(pg)
    pg.click('[data-add="hotel"]'); pg.click(item('hotel', 0) + ' summary'); pg.fill(item('hotel', 0) + ' [data-f="nome"]', 'Hotel Sem Preço')
    pg.fill('#cliente', 'Teste Pacote'); pg.fill('#pax_a', '2')
    gerar(pg); t = folha(pg)
    caso('5. Hotel sem preço gera pendência e bloqueia o envio', 'sem preço' in pend(pg) and pg.is_disabled('#pdf'), pend(pg))
    caso('5. O pacote não mostra R$ 1.480 como se fosse o total', 'R$ 1.480,00' not in t, t[-300:])
    voltar(pg); pg.check(item('hotel', 0) + ' [data-sc]'); gerar(pg)
    caso('5. Marcado como "sem custo adicional", a pendência some', 'sem preço' not in pend(pg) and 'R$ 1.480,00' in folha(pg), pend(pg))

    # 6. Hotéis alternativos
    novo(pg)
    pg.check('#pac'); pg.fill(item('voo', 0) + ' [data-v="valor"]', '1.480,00'); bolsa(pg)
    for i, (n, v) in enumerate([('Hotel A', '3.200,00'), ('Hotel B', '2.500,00')]):
        pg.click('[data-add="hotel"]'); pg.click(item('hotel', i) + ' summary'); pg.fill(item('hotel', i) + ' [data-f="nome"]', n); pg.fill(item('hotel', i) + ' [data-v="valor"]', v)
    pg.fill('#cliente', 'Teste Alternativas'); pg.fill('#pax_a', '2')
    gerar(pg); t = folha(pg)
    caso('6. Dois hotéis alternativos: R$ 4.680,00 ou R$ 3.980,00', 'R$ 4.680,00' in t and 'R$ 3.980,00' in t and 'R$ 7.180,00' not in t, t[-500:])
    voltar(pg); pg.check('[data-cumul="hotel"]'); gerar(pg); t = folha(pg)
    caso('6. Marcado como estadias diferentes: soma R$ 7.180,00', 'R$ 7.180,00' in t, t[-300:])

    # 7. Ponto decimal
    novo(pg)
    pg.check('#pac'); pg.fill(item('voo', 0) + ' [data-v="valor"]', '1.480,00'); bolsa(pg)
    pg.click('[data-add="hotel"]'); pg.click(item('hotel', 0) + ' summary'); pg.fill(item('hotel', 0) + ' [data-f="nome"]', 'Hotel Decimal')
    pg.fill(item('hotel', 0) + ' [data-v="valor"]', '1234.56'); pg.press(item('hotel', 0) + ' [data-v="valor"]', 'Tab')
    pg.fill('#cliente', 'Teste Decimal'); pg.fill('#pax_a', '1')
    caso('7. "1234.56" é normalizado para 1.234,56', pg.input_value(item('hotel', 0) + ' [data-v="valor"]') == '1.234,56', pg.input_value(item('hotel', 0) + ' [data-v="valor"]'))
    gerar(pg); t = folha(pg)
    caso('7. Pacote soma R$ 2.714,56', 'R$ 2.714,56' in t, t[-300:])

    # 8. PDF com texto (4 trechos ITA, total em dólar)
    novo(pg)
    pg.set_input_files(item('voo', 0) + ' [data-arq]', [str(EX / 'ita_reserva_facil.pdf')]); bolsa(pg)
    pg.fill('#cliente', 'Teste PDF'); pg.fill('#pax_a', '1')
    gerar(pg); t = folha(pg)
    caso('8. PDF com texto: 4 trechos lidos', all(x in t for x in ['AZ 675', 'AZ 348', 'AZ 355', 'AZ 674']), t[:600])
    caso('8. PDF com texto: destino Nice abaixo do nome, com frase para inspirar', pg.inner_text('#sheet .rota') == 'Nice' and pg.inner_text('#sheet .frase') == 'O azul da Côte d’Azur', t[:300])
    caso('8. PDF com texto: preço em dólar vira pendência de câmbio', 'USD 3.463,20' in pend(pg), pend(pg))

    # 9. Histórico: falha de gravação não pode dizer "salva"
    novo(pg)
    pg.evaluate("()=>{Storage.prototype.setItem=function(){throw new Error('cota cheia')}}")
    pg.fill(item('voo', 0) + ' [data-v="valor"]', '1.000,00'); bolsa(pg); pg.fill('#cliente', 'Teste Falha'); pg.fill('#pax_a', '1')
    gerar(pg); pg.wait_for_timeout(300); m = pg.inner_text('#salvamsg')
    caso('9. Falha ao gravar mostra "NÃO foi salva"', 'NÃO foi salva' in m, m)

    # 10. PDF longo: preço final e contato na mesma página
    novo(pg)
    pg.check('#pac'); pg.fill(item('voo', 0) + ' [data-v="valor"]', '4.000,00'); bolsa(pg); pg.check(item('voo', 0) + ' [data-bag="b_mao"]'); pg.check(item('voo', 0) + ' [data-bag="b_desp"]')
    pg.click(item('voo', 0) + ' summary')
    for s in ['Ida', 'Ida', 'Volta', 'Volta']:
        pg.click(item('voo', 0) + f' [data-addv="{s}"]')
    for j in range(4):
        for campo, val in [('dia', 'Seg, 0%d/03' % (j + 1)), ('cia', 'LATAM'), ('num', 'LA %d' % (100 + j)), ('hs', '08h00'), ('orig', 'São Paulo (GRU)'), ('hc', '12h00'), ('dest', 'Lisboa (LIS)')]:
            pg.fill(item('voo', 0) + f' [data-l="{j}"] [data-g="{campo}"]', val)
    for k, n in [('passeio', 4), ('traslado', 2)]:
        for i in range(n):
            pg.click(f'[data-add="{k}"]'); pg.fill(item(k, i) + ' [data-f="' + ('nome' if k == 'passeio' else 'trecho') + '"]', f'{k} {i+1}'); pg.fill(item(k, i) + ' [data-f="det"]', 'Linha 1\nLinha 2\nLinha 3'); pg.fill(item(k, i) + ' [data-v="valor"]', '100,00')
    pg.fill('#cliente', 'Teste Longo'); pg.fill('#pax_a', '2'); pg.fill('#validade', 'Valores válidos até 12/12/2026')
    gerar(pg)
    r = pg.evaluate("""()=>{const cs=window.__binge.cortes();const sh=document.getElementById('sheet'),t=sh.getBoundingClientRect().top;const inv=[...sh.querySelectorAll('.inv')].pop().getBoundingClientRect().top-t,ct=sh.querySelector('.ct').getBoundingClientRect().top-t;const pagina=y=>cs.filter(c=>c<=y).length;return {n:cs.length,inv:pagina(inv),ct:pagina(ct)}}""")
    caso('10. Cotação longa é dividida em páginas', r['n'] >= 1, r)
    caso('10. Valor do pacote e contato ficam na mesma página', r['inv'] == r['ct'], r)
    caso('10. Validade aparece na folha', 'Valores válidos até 12/12/2026' in folha(pg), '')
    with pg.expect_download() as d: pg.click('#pdf')
    d.value.save_as('/tmp/teste_longo.pdf')
    caso('10. PDF longo é gerado', os.path.getsize('/tmp/teste_longo.pdf') > 10000, '')

    caso('Nenhum erro de JavaScript na página', not erros, erros[:3])
    b.close()
srv.shutdown()
print(f'\n{ok} passaram, {falhas} falharam')
sys.exit(1 if falhas else 0)
