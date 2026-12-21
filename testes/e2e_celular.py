# Prévia em largura de celular (pedido da validação do ChatGPT, 20/12/2026).
# Confere que a folha cabe inteira na tela (sem corte à direita), que o texto continua legível
# e que o PDF baixado no celular sai igual ao do computador.
# Testa a pasta beta/ quando ela existe; senão, a raiz. BINGE_SITE=... força outra pasta.
# Preparar: cd testes && npm i && python3 gerar_exemplos.py
# Rodar:    python3 testes/e2e_celular.py
import http.server, threading, functools, sys, os, io, json
from pathlib import Path
from playwright.sync_api import sync_playwright
from pypdf import PdfReader

REPO = Path(__file__).resolve().parent.parent
SITE = Path(os.environ['BINGE_SITE']) if os.environ.get('BINGE_SITE') else (REPO / 'beta' if (REPO / 'beta' / 'index.html').exists() else REPO)
NM = REPO / 'testes' / 'node_modules'
KIT = REPO / 'testes' / 'chatgpt' / 'prints'
PK = REPO / 'testes' / 'exemplos' / 'pacote'
EVID = Path(os.environ.get('EVIDENCIAS', '/tmp/evidencias-celular')); EVID.mkdir(parents=True, exist_ok=True)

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

MEDE = """()=>{const s=document.getElementById('sheet'),f=s.parentElement.parentElement.getBoundingClientRect();
 const fora=[...s.querySelectorAll('*')].filter(e=>{const q=e.getBoundingClientRect();return q.width>0&&(q.right>Math.min(f.right,innerWidth)+0.5||q.left<Math.max(f.left,0)-0.5)}).map(e=>e.textContent.trim().slice(0,30));
 const m=(s.parentElement.style.transform.match(/scale\\(([\\d.]+)\\)/)||[])[1];
 const fmin=Math.min(...[...s.querySelectorAll('*')].filter(e=>e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())).map(e=>parseFloat(getComputedStyle(e).fontSize)))*(m?+m:1);
 return {fonte_min_px:Math.round(fmin*10)/10,vw:innerWidth,sw:document.documentElement.scrollWidth,frame:Math.round(f.width),escala:m?+m:1,fora:fora.slice(0,5),nfora:fora.length}}"""

def abre(p, largura, cdn):
    ctx = p.chromium.launch().new_context(viewport={'width': largura, 'height': 844}, device_scale_factor=2, is_mobile=largura < 600, has_touch=largura < 600, accept_downloads=True)
    ctx.route('**/cdnjs.cloudflare.com/**', cdn)
    return ctx, ctx.new_page()

def monta(pg, arq, conferir):
    pg.goto(URL); pg.wait_for_timeout(500); pg.click('#novo'); pg.fill('#cliente', 'Cliente Teste'); pg.fill('#pax_a', '2')
    pg.set_input_files(item('voo', 0) + ' [data-arq]', [str(arq)]); pg.click('#ler'); pg.wait_for_selector('body.prev', timeout=240000); pg.wait_for_timeout(400)
    if conferir:
        pg.click('#voltar'); pg.wait_for_timeout(200)
        if not pg.is_checked(item('voo', 0) + ' [data-bag="b_bolsa"]'): pg.check(item('voo', 0) + ' [data-bag="b_bolsa"]')
        if pg.locator('[data-trok]:not(:checked)').count(): pg.locator('[data-trok]:not(:checked)').first.click()
        if pg.is_checked('#pac'): pg.fill('#pac_parc', '10')
        pg.click('#ler'); pg.wait_for_selector('body.prev'); pg.wait_for_timeout(600)

def baixa(pg, nome):
    with pg.expect_download() as d: pg.click('#pdf')
    d.value.save_as(str(EVID / nome)); r = PdfReader(str(EVID / nome))
    return [(round(float(x.mediabox.width), 1), round(float(x.mediabox.height), 1)) for x in r.pages]

with sync_playwright() as p:
    def cdn(route):
        f = NM / 'html2canvas/dist/html2canvas.min.js'
        route.fulfill(path=str(f), content_type='application/javascript') if route.request.url.endswith('html2canvas.min.js') else route.continue_()
    paginas = {}
    for arq, nome in [(KIT / 'voo1.png', 'voo'), (PK / 'pacote_print.png', 'pacote')]:
        for largura in [1280, 390, 360]:
            ctx, pg = abre(p, largura, cdn); erros = []; pg.on('pageerror', lambda e: erros.append(str(e)))
            monta(pg, arq, True); m = pg.evaluate(MEDE); cod = f'C-{nome}-{largura}'
            if largura < 600:
                caso(cod, 'Folha inteira na tela, sem corte à direita', m['nfora'] == 0 and m['sw'] <= m['vw'], m)
                caso(cod, 'Reduzida o suficiente para caber e ainda legível (≥ 80%, menor letra ≥ 7 px)', 0.8 <= m['escala'] < 1 and m['frame'] <= m['vw'] and m['fonte_min_px'] >= 7, m)
                h = pg.evaluate("()=>{const e=[...document.querySelectorAll('#sheet *')].find(x=>/^\\d{2}h\\d{2}$/.test(x.textContent.trim()));if(!e)return null;const q=e.getBoundingClientRect();return {t:e.textContent.trim(),r:q.right,vw:innerWidth}}")
                caso(cod, 'Horários dos voos visíveis', h and h['r'] <= h['vw'], h)
                pg.screenshot(path=str(EVID / f'{nome}-{largura}.png'), full_page=True)
            else:
                caso(cod, 'No computador a folha fica no tamanho normal', m['escala'] == 1 and m['nfora'] == 0, m)
            caso(cod, 'PDF liberado depois das conferências', not pg.is_disabled('#pdf'), pg.inner_text('#pend'))
            paginas[(nome, largura)] = baixa(pg, f'{nome}-{largura}.pdf')
            m2 = pg.evaluate(MEDE)
            caso(cod, 'Depois de baixar, a prévia continua encaixada', m2['escala'] == m['escala'] and m2['nfora'] == 0, m2)
            caso(cod, 'Nenhum erro de JavaScript', not erros, erros[:3])
            ctx.close()
        for largura in [390, 360]:
            caso(f'C-{nome}-{largura}', 'PDF baixado no celular igual ao do computador (páginas e tamanho)', paginas[(nome, largura)] == paginas[(nome, 1280)], (paginas[(nome, largura)], paginas[(nome, 1280)]))
srv.shutdown()
json.dump([dict(caso=c, verificacao=n, ok=o, obs=x) for c, n, o, x in res], open(EVID / 'resultado.json', 'w'), ensure_ascii=False, indent=1)
ok = sum(1 for r in res if r[2]); print(f'\n{ok} de {len(res)} verificações passaram · evidências em {EVID}')
sys.exit(0 if ok == len(res) else 1)
