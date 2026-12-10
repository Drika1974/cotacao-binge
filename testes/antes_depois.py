# Valores exibidos na prévia, antes (beta 1caf0e4) e depois (esta versão)
# Uso: git worktree add /tmp/antes <commit da versão anterior>; python3 testes/antes_depois.py /tmp/antes/beta
import sys,functools,http.server,threading,json
from pathlib import Path
from playwright.sync_api import sync_playwright
REPO=Path(__file__).resolve().parent.parent; EX=REPO/'testes/exemplos/reauditoria'; KIT=REPO/'testes/chatgpt/prints'
casos=[('ita_sem_milhar.pdf','voo','5,20'),('hotel_4800.pdf','hotel',None),('hotel_pp_antes.pdf','hotel',None),('hotel_pp_depois.pdf','hotel',None),('hotel_usd_pp.pdf','hotel','5,00'),('hotel_diaria.pdf','hotel',None),('hotel2.png','hotel','6,200'),('voos_colados.pdf','voo',None),('voo_data_errada.pdf','voo',None)]
def item(k,i):return f'.item[data-k="{k}"][data-i="{i}"]'
out={}
for nome,site in [('antes',Path(sys.argv[1]) if len(sys.argv)>1 else Path('/tmp/antes/beta')),('depois',(REPO/'beta') if (REPO/'beta/index.html').exists() else REPO)]:
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*a):pass
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(site)));threading.Thread(target=srv.serve_forever,daemon=True).start()
    U=f'http://127.0.0.1:{srv.server_address[1]}/index.html'
    with sync_playwright() as p:
        b=p.chromium.launch();pg=b.new_page();pg.set_default_timeout(8000)
        for arq,k,cb in casos:
            pg.goto(U);pg.wait_for_timeout(400);pg.click('#novo');pg.fill('#cliente','Cliente Teste');pg.fill('#pax_a','2')
            if k=='hotel':
                pg.click(item('voo',0)+' [data-rm]');pg.click(item('voo',0)+' [data-rm]');pg.click('[data-add="hotel"]')
            pg.set_input_files(item(k,0)+' [data-arq]',[str((KIT if arq.endswith('png') else EX)/arq)])
            pg.click('#ler');pg.wait_for_selector('body.prev',timeout=180000);pg.wait_for_timeout(300)
            if cb:
                pg.click('#voltar');pg.fill(item(k,0)+' [data-cambio]',cb);pg.click('#ler');pg.wait_for_selector('body.prev');pg.wait_for_timeout(300)
            t=pg.inner_text('#sheet');import re
            vals=re.findall(r'R\$ [\d.]+,\d\d|R\$ —',t)
            voos=re.findall(r'\b(AZ ?\d{3,5})\b',t)
            out.setdefault(arq,{})[nome]=dict(valores=vals[-3:],voos=voos[:4],pdf_liberado=not pg.is_disabled('#pdf'))
        b.close()
    srv.shutdown()
json.dump(out,open(REPO/'testes/evidencias/reauditoria/antes-depois.json','w'),ensure_ascii=False,indent=1)
for a,v in out.items(): print(a,'|',v['antes'],'|',v['depois'])
