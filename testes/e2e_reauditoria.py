# Casos da segunda auditoria do ChatGPT (10/12/2026), no navegador.
# Testa a pasta beta/ quando ela existe (ramo main); senão, a raiz (ramo correcoes-auditoria).
# Preparar: cd testes && npm i && python3 gerar_exemplos.py
# Rodar:    python3 testes/e2e_reauditoria.py
import http.server, threading, functools, sys, os, json
from pathlib import Path
from playwright.sync_api import sync_playwright

REPO = Path(__file__).resolve().parent.parent
SITE = Path(os.environ['BINGE_SITE']) if os.environ.get('BINGE_SITE') else (REPO / 'beta' if (REPO / 'beta' / 'index.html').exists() else REPO)
EX = REPO / 'testes' / 'exemplos' / 'reauditoria'
KIT = REPO / 'testes' / 'chatgpt' / 'prints'
NM = REPO / 'testes' / 'node_modules'
EVID = Path(os.environ.get('EVIDENCIAS', '/tmp/evidencias-reauditoria')); EVID.mkdir(parents=True, exist_ok=True)
LIBS = {'html2canvas.min.js': NM / 'html2canvas/dist/html2canvas.min.js', 'jspdf.umd.min.js': NM / 'jspdf/dist/jspdf.umd.min.js'}

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(SITE)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_address[1]}/index.html'
print('Testando', SITE)

res = []
def caso(cod, nome, cond, obs=''):
    res.append((cod, nome, bool(cond), str(obs)[:300]))
    print(('OK    ' if cond else 'FALHA ') + cod + ' ' + nome + ('' if cond else ' → ' + str(obs)[:300]))

def item(k, i): return f'.item[data-k="{k}"][data-i="{i}"]'

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 1280, 'height': 900}, accept_downloads=True)
    def cdn(route):
        f = LIBS.get(route.request.url.rsplit('/', 1)[-1])
        route.fulfill(path=str(f), content_type='application/javascript') if f and f.exists() else route.continue_()
    ctx.route('**/cdnjs.cloudflare.com/**', cdn)
    pg = ctx.new_page(); erros = []
    pg.on('pageerror', lambda e: erros.append(str(e)))
    def novo(adultos='2'):
        pg.goto(URL); pg.wait_for_timeout(500); pg.click('#novo'); pg.fill('#cliente', 'Cliente Teste'); pg.fill('#pax_a', adultos)
    def sem_voo(): pg.click(item('voo', 0) + ' [data-rm]'); pg.click(item('voo', 0) + ' [data-rm]')
    def anexa(k, i, arq): pg.set_input_files(item(k, i) + ' [data-arq]', [str(arq)])
    def gerar(): pg.click('#ler'); pg.wait_for_selector('body.prev', timeout=180000); pg.wait_for_timeout(400)
    def voltar(): pg.click('#voltar'); pg.wait_for_timeout(200)
    folha = lambda: pg.inner_text('#sheet'); pend = lambda: pg.inner_text('#pend')
    bloq = lambda: pg.is_disabled('#pdf') and pg.is_disabled('#png')
    def hotel(arq):
        novo(); sem_voo(); pg.click('[data-add="hotel"]'); anexa('hotel', 0, EX / arq); gerar()
    def baixa(nome):
        with pg.expect_download() as d: pg.click('#pdf')
        d.value.save_as(str(EVID / nome)); return os.path.getsize(EVID / nome) > 10000

    # Página 2: Reserva Fácil sem ponto de milhar (US$ 3463,20)
    novo(); anexa('voo', 0, EX / 'ita_sem_milhar.pdf'); gerar()
    caso('P2-1', 'US$ 3463,20 lido inteiro (não 346)', 'USD 3.463,20' in pend(), pend())
    voltar(); pg.fill(item('voo', 0) + ' [data-cambio]', '5,20'); pg.check(item('voo', 0) + ' [data-bag="b_bolsa"]'); gerar()
    caso('P2-1', 'Com câmbio 5,20 a proposta mostra R$ 18.008,64', 'R$ 18.008,64' in folha() and 'R$ 1.799,20' not in folha(), folha()[-300:])
    caso('P2-1', 'Quatro voos e PDF liberado', all(x in folha() for x in ['AZ 675', 'AZ 348', 'AZ 355', 'AZ 674']) and not bloq(), pend())
    caso('P2-1', 'PDF de teste gerado', baixa('p2-ita-sem-milhar.pdf'))
    hotel('hotel_4800.pdf')
    caso('P2-2', 'Hotel "Total R$ 4800,00" exporta R$ 4.800,00 (não R$ 480)', 'R$ 4.800,00' in folha() and 'R$ 480,00' not in folha(), folha()[-300:])

    # Página 3: tarifas por pessoa, diária e câmbio
    for arq, cod in [('hotel_pp_antes.pdf', 'P3-1'), ('hotel_pp_depois.pdf', 'P3-2')]:
        hotel(arq); t = folha()
        caso(cod, 'Valor por pessoa R$ 900: envio bloqueado', 'por pessoa' in pend() and bloq(), pend())
        caso(cod, 'Prévia não divide o valor por pessoa nem chama de total', 'R$ 450,00' not in t and 'total a confirmar' in t.lower(), t[-300:])
        voltar(); pg.click(item('hotel', 0) + ' [data-mult="pp"]'); gerar(); t = folha()
        caso(cod, 'Multiplicado por 2 pessoas: R$ 1.800,00 e liberado', 'R$ 1.800,00' in t and not bloq(), pend())
        if cod == 'P3-1': caso(cod, 'PDF de teste gerado', baixa('p3-hotel-por-pessoa.pdf'))
    hotel('hotel_pp_antes.pdf'); voltar(); pg.fill('#pax_c', '1'); pg.wait_for_timeout(200)
    caso('P3-1', 'Com criança, não oferece multiplicar: pede o total', not pg.locator(item('hotel', 0) + ' [data-mult]').count() and 'digite o total' in pg.inner_text(item('hotel', 0)), pg.inner_text(item('hotel', 0))[-300:])
    hotel('hotel_usd_pp.pdf'); voltar(); pg.fill(item('hotel', 0) + ' [data-cambio]', '5,00'); gerar()
    caso('P3-3', 'USD 900 por pessoa: a pendência continua depois de converter', 'por pessoa' in pend() and bloq() and 'TOTAL A CONFIRMAR' in folha().upper(), pend())
    voltar(); pg.click(item('hotel', 0) + ' [data-mult="pp"]'); gerar()
    caso('P3-3', 'Duas tarifas iguais com câmbio 5,00: R$ 9.000,00', 'R$ 9.000,00' in folha() and not bloq(), folha()[-300:])
    hotel('hotel_diaria.pdf')
    caso('P3-4', 'Diária R$ 300: não vira preço das 4 noites', 'por diária' in pend() and bloq(), pend())
    voltar(); pg.click(item('hotel', 0) + ' [data-mult="noite"]'); gerar()
    caso('P3-4', 'Multiplicado por 4 noites: R$ 1.200,00', 'R$ 1.200,00' in folha() and not bloq(), folha()[-300:])
    caso('P3-4', 'PDF de teste gerado', baixa('p3-hotel-diaria.pdf'))
    novo(); sem_voo(); pg.click('[data-add="hotel"]'); anexa('hotel', 0, KIT / 'hotel2.png'); gerar()
    voltar(); pg.fill(item('hotel', 0) + ' [data-cambio]', '6,200'); gerar()
    caso('P3-5', 'EUR 850 com câmbio 6,200 = R$ 5.270,00 (não R$ 5.270.000)', 'R$ 5.270,00' in folha() and '5.270.000' not in folha(), folha()[-300:])
    caso('P3-5', 'PDF de teste gerado', baixa('p3-hotel-euro-cambio.pdf'))
    voltar(); pg.fill(item('hotel', 0) + ' [data-cambio]', '6,1234'); gerar()
    caso('P3-6', 'Trocar a taxa para 6,1234 recalcula R$ 5.204,89', 'R$ 5.204,89' in folha() and 'R$ 5.270,00' not in folha(), folha()[-300:])
    voltar(); pg.fill(item('hotel', 0) + ' [data-cambio]', '6,12x'); gerar()
    caso('P3-6', 'Câmbio inválido apaga o cálculo anterior e bloqueia', 'câmbio' in pend().lower() and bloq() and 'R$ 5.204,89' not in folha(), pend())
    voltar(); pg.click(item('hotel', 0) + ' summary') if not pg.is_visible(item('hotel', 0) + ' [data-f="nome"]') else None
    pg.fill(item('hotel', 0) + ' [data-cambio]', '6,20'); gerar()
    caso('P3-6', 'Corrigido o câmbio, as demais pendências continuam valendo', 'R$ 5.270,00' in folha(), pend())

    # Página 4: número do voo colado ao dia; data improvável; bagagem ao trocar o print; proposta vazia
    novo(); anexa('voo', 0, EX / 'voos_colados.pdf'); gerar(); t = folha()
    caso('P4-1', 'AZ67526/07 separado como AZ 675 em 26/07', 'AZ 675' in t and '26/07' in t and 'AZ 6752' not in t, t[:500])
    caso('P4-1', 'Linha original mostrada e confirmação exigida', 'Linha lida' in pend() and bloq(), pend())
    voltar(); pg.check(item('voo', 0) + ' [data-trok]'); pg.check(item('voo', 0) + ' [data-bag="b_bolsa"]'); gerar()
    caso('P4-1', 'Depois de conferir os trechos, libera', not bloq(), pend())
    caso('P4-1', 'PDF de teste gerado', baixa('p4-voos-colados.pdf'))
    novo(); anexa('voo', 0, EX / 'voo_data_errada.pdf'); pg.check(item('voo', 0) + ' [data-bag="b_bolsa"]'); gerar()
    caso('P4-2', 'Dia de partida incoerente com a chegada bloqueia o envio', 'improvável' in pend() and bloq(), pend())
    novo(); anexa('voo', 0, KIT / 'voo1.png'); gerar()
    caso('P4-3', 'voo1: bolsa marcada pelo print', '1 bolsa ou mochila' in folha(), folha())
    voltar(); pg.click(item('voo', 0) + ' [data-rmf="0"]'); anexa('voo', 0, KIT / 'voo2.png'); gerar()
    caso('P4-3', 'Trocado por voo2 (sem franquia): R$ 2.400 e bagagem pede nova confirmação', 'R$ 2.400,00' in folha() and 'bolsa ou mochila' not in folha() and 'bagagem' in pend().lower() and bloq(), pend())
    novo(); sem_voo(); gerar()
    caso('P4-4', 'Proposta sem produtos não é liberada', 'nenhum serviço' in pend() and bloq(), pend())

    # Revalidação ao reabrir pelo histórico
    hotel('hotel_pp_antes.pdf'); pg.wait_for_timeout(300)
    pg.reload(); pg.wait_for_timeout(600); pg.click('#histbox summary'); pg.click('#hist li [data-ab]'); pg.wait_for_timeout(300)
    caso('P5-1', 'Reaberta pelo histórico, a pendência por pessoa continua bloqueando', 'por pessoa' in pend() and bloq(), pend())

    caso('--', 'Nenhum erro de JavaScript', not erros, erros[:3])
    b.close()
srv.shutdown()
json.dump([dict(caso=c, verificacao=n, ok=o, obs=x) for c, n, o, x in res], open(EVID / 'resultado.json', 'w'), ensure_ascii=False, indent=1)
ok = sum(1 for r in res if r[2]); print(f'\n{ok} de {len(res)} verificações passaram · evidências em {EVID}')
sys.exit(0 if ok == len(res) else 1)
