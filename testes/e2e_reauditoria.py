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

    # Pacote fechado (20/12/2026): voo + hotel + traslado + seguro com um só preço total
    PK = REPO / 'testes' / 'exemplos' / 'pacote'
    pg.goto(URL); pg.wait_for_timeout(500); pg.click('#novo'); pg.fill('#cliente', 'Cliente Teste')
    anexa('voo', 0, PK / 'pacote_print.png'); gerar(); t = folha()
    caso('P6-1', 'Print de pacote: voos, hotel, traslado e seguro entram na proposta', all(x in t for x in ['Miami (MIA)', 'Hotel Sol Mar Suites', 'Aeroporto de Miami (MIA) → Hotel', 'Plano 60 Inter']), t[:900])
    caso('P6-1', 'Valor aparece como total do pacote, não como valor do aéreo', 'VALOR TOTAL DO PACOTE' in t.upper() and 'R$ 16.290,80' in t and 'VALOR DO AÉREO' not in t.upper(), t[-500:])
    caso('P6-1', 'Seguro incluso: sem a caixa "Não viaje sem seguro"', 'Não viaje sem seguro' not in t, t[-500:])
    caso('P6-1', 'Passageiros lidos do print (2 adultos) e bloqueado até bagagem e conferência', '2 adultos' in t and bloq(), pend())
    voltar(); pg.check(item('voo', 0) + ' [data-bag="b_bolsa"]'); pg.locator('[data-trok]').first.click(); pg.fill('#pac_parc', '10'); gerar(); t = folha()
    caso('P6-1', 'Depois de conferir: liberado, R$ 8.145,40 por pessoa e 10x', not bloq() and 'R$ 8.145,40 por pessoa' in t and 'em até 10x' in t, pend())
    caso('P6-1', 'PDF de teste gerado', baixa('p6-pacote-fechado.pdf'))
    caso('P11-1', 'Abaixo do nome: só o destino (Miami) e uma frase para inspirar', pg.inner_text('#sheet .rota') == 'Miami' and pg.inner_text('#sheet .frase') == 'Sol, praia e compras na Flórida', pg.inner_text('#sheet .top'))
    caso('P6-1', 'Print de pacote muda sozinho para "Pacote completo da operadora"', pg.evaluate("document.getElementById('pc').checked"), '')
    voltar(); pg.check('#modo_prod'); pg.wait_for_timeout(200); gerar()
    caso('P6-2', 'Voltar para "Montar por produto" bloqueia (o valor é do pacote completo e os serviços ficam sem preço)', 'Pacote completo da operadora' in pend() and 'sem preço' in pend() and bloq(), pend())
    pg.goto(URL); pg.wait_for_timeout(500); pg.click('#novo'); pg.fill('#cliente', 'Cliente Teste'); anexa('voo', 0, PK / 'pacote_total_errado.pdf'); gerar()
    caso('P6-3', 'Total que não bate com a soma das partes bloqueia', 'não bate' in pend() and bloq(), pend())
    novo(); sem_voo(); pg.click('[data-add="hotel"]'); anexa('hotel', 0, PK / 'pacote_texto.pdf'); gerar(); t = folha()
    caso('P6-4', 'Pacote colado no item de hotel também é montado como pacote', 'R$ 16.290,80' in t and 'GRU' in t and 'Hotel Sol Mar Suites' in t and t.count('Hotel Sol Mar Suites') == 1, t[:600])

    # Pacote fechado com crianças (21/12/2026)
    def confere_resto():
        pg.check(item('voo', 0) + ' [data-bag="b_bolsa"]')
        if pg.locator('[data-trok]:not(:checked)').count(): pg.locator('[data-trok]:not(:checked)').first.click()
        pg.fill('#pac_parc', '10')
    pg.goto(URL); pg.wait_for_timeout(500); pg.click('#novo'); pg.fill('#cliente', 'Cliente Teste')
    anexa('voo', 0, PK / 'pacote_criancas.png'); gerar(); t = folha()
    caso('P7-1', 'Print com criança: passageiros lidos (2 adultos e 1 criança)', pg.input_value('#pax_a') == '2' and pg.input_value('#pax_c') == '1', pg.input_value('#pax'))
    voltar(); confere_resto(); gerar(); t = folha()
    caso('P7-1', 'Com criança, bloqueia até conferir os passageiros do pacote', 'Passageiros do pacote' not in pend() and 'cobre todos os passageiros' in pend() and bloq(), pend())
    caso('P7-1', 'Valor por pessoa não aparece (não dá para dividir com criança)', 'por pessoa' not in t and 'R$ 16.290,80' in t, t[-400:])
    voltar(); pg.locator('[data-pacpax]').click(); gerar()
    caso('P7-1', 'Conferido: liberado', not bloq() and 'por pessoa' not in folha(), pend())
    caso('P7-1', 'PDF de teste gerado', baixa('p7-pacote-crianca.pdf'))
    voltar(); pg.fill('#pax_c', '2'); pg.wait_for_timeout(200); gerar()
    caso('P7-1', 'Mudou a composição (2 crianças): a conferência perde a validade e bloqueia', 'cobre todos os passageiros' in pend() and bloq(), pend())
    pg.goto(URL); pg.wait_for_timeout(500); pg.click('#novo'); pg.fill('#cliente', 'Cliente Teste'); pg.fill('#pax_a', '2'); pg.fill('#pax_c', '1')
    anexa('voo', 0, PK / 'pacote_print.png'); gerar(); voltar(); confere_resto(); gerar()
    caso('P7-2', 'Print só com 2 adultos, cotação com criança: bloqueia e mostra a diferença', 'mostra 2 adultos' in pend() and '1 criança' in pend() and bloq(), pend())
    novo(); anexa('voo', 0, PK / 'pacote_print.png'); gerar(); voltar(); confere_resto(); gerar()
    caso('P7-3', 'Só adultos e igual ao print: não pede conferência extra', 'cobre todos os passageiros' not in pend() and not bloq(), pend())

    # Opção "Pacote completo da operadora" escolhida pela agente (21/12/2026)
    def modo_pc(): pg.check('#pc'); pg.wait_for_timeout(200)
    def total_pc(v): pg.fill('#pc_valor', v); pg.locator('#pc_valor').dispatch_event('change'); pg.wait_for_timeout(150)
    def conf_pax():
        if pg.locator('[data-pacpax]:not(:checked)').count(): pg.locator('[data-pacpax]').click(); pg.wait_for_timeout(150)
    def novo_item(k, campos):
        pg.click(f'[data-add="{k}"]'); i = pg.locator(f'.item[data-k="{k}"]').count() - 1
        for c, v in campos.items():
            sel = item(k, i) + f' [data-f="{c}"]'
            if not pg.is_visible(sel) and pg.locator(item(k, i) + ' summary').count(): pg.locator(item(k, i) + ' summary').first.click(); pg.wait_for_timeout(100)
            pg.fill(sel, v); pg.locator(sel).dispatch_event('change')
        return i
    novo(); modo_pc()
    caso('P8-1', 'Escolher "Pacote completo" mostra a caixa do pacote e esconde "Montar pacote"', pg.is_visible('#pcdrop') and pg.is_visible('#pc_valor') and not pg.is_visible('#pac'), '')
    pg.set_input_files('#pcarq', [str(PK / 'pacote_print.png')]); gerar(); t = folha()
    caso('P8-1', 'Print colado na caixa do pacote: serviços inclusos e total R$ 16.290,80', all(x in t for x in ['Miami (MIA)', 'Hotel Sol Mar Suites', 'Plano 60 Inter', 'R$ 16.290,80']) and 'VALOR TOTAL DO PACOTE' in t.upper(), t[:600])
    voltar()
    caso('P8-1', 'Valor total aparece no campo do pacote', pg.input_value('#pc_valor') == '16.290,80', pg.input_value('#pc_valor'))
    pg.check(item('voo', 0) + ' [data-bag="b_bolsa"]'); pg.locator('[data-trok]').first.click(); pg.fill('#pac_parc', '10'); total_pc('16.000,00'); gerar(); t = folha()
    caso('P8-1', 'Corrigir o total no campo do pacote muda a proposta (R$ 16.000,00) e libera', 'R$ 16.000,00' in t and 'R$ 16.290,80' not in t and not bloq(), pend())
    novo(); modo_pc(); pg.set_input_files('#pcarq', [str(KIT / 'voo1.png')]); gerar()
    caso('P8-2', 'Print que não é de pacote: avisa que não reconheceu o formato', 'não reconheci o formato' in pg.inner_text('#avisos'), pg.inner_text('#avisos'))
    voltar(); novo_item('hotel', {'nome': 'Hotel Sol Mar', 'in': 'Seg, 12/04', 'out': 'Seg, 19/04'})
    caso('P8-2', 'Hotel adicionado à mão entra como incluído (sem pedir preço)', 'Incluído no pacote completo' in pg.inner_text(item('hotel', 0)), pg.inner_text(item('hotel', 0))[:300])
    pg.check(item('voo', 0) + ' [data-bag="b_bolsa"]') if not pg.is_checked(item('voo', 0) + ' [data-bag="b_bolsa"]') else None
    pg.locator('[data-trok]').first.click(); total_pc('5.000,00'); gerar()
    caso('P8-2', 'Sem passageiros no print: pede a conferência dos passageiros', 'não mostra quantos passageiros' in pend() and bloq(), pend())
    voltar(); conf_pax(); gerar(); t = folha()
    caso('P8-2', 'Conferido: liberado, só o total na proposta e hotel sem preço', not bloq() and 'R$ 5.000,00' in t and 'VALOR DA HOSPEDAGEM' not in t.upper() and 'VALOR DO AÉREO' not in t.upper(), pend())
    novo(); modo_pc(); novo_item('hotel', {'nome': 'Pousada Mar Azul'}); novo_item('traslado', {'trecho': 'Aeroporto → Pousada'}); total_pc('3.000,00'); conf_pax(); gerar(); t = folha()
    caso('P8-3', 'Pacote sem voo (hotel + traslado): sem seção de voos, total R$ 3.000,00, liberado', 'Voos' not in t and 'Pousada Mar Azul' in t and 'R$ 3.000,00' in t and not bloq(), pend().replace(chr(10),' | '))
    caso('P8-3', 'PDF de teste gerado', baixa('p8-pacote-sem-voo.pdf'))
    pg.reload(); pg.wait_for_timeout(600); pg.click('#histbox summary'); pg.click('#hist li [data-ab]'); pg.wait_for_timeout(300); t = folha()
    caso('P8-4', 'Reaberto pelo histórico continua como pacote completo', pg.evaluate("document.getElementById('pc').checked") and 'R$ 3.000,00' in t and not bloq(), pend())
    novo(); modo_pc(); gerar()
    caso('P8-5', 'Pacote completo vazio: bloqueia e pede o valor total', 'digite o valor total do pacote' in pend() and bloq(), pend())

    # Condições de pagamento livres, por operadora (21/12/2026)
    novo(); modo_pc(); novo_item('hotel', {'nome': 'Pousada Mar Azul'}); total_pc('3.000,00'); conf_pax(); pg.fill('#pac_parc', '10')
    pg.fill('#pac_cond', 'Entrada de 20% no PIX + 8x sem juros no cartão de crédito'); pg.locator('#pac_cond').dispatch_event('change')
    caso('P9-1', 'Mostra a frase que vai na proposta', 'Entrada de 20% no PIX' in pg.inner_text('#pacjtxt'), pg.inner_text('#pacjtxt'))
    gerar(); t = folha()
    caso('P9-1', 'Pacote: condições digitadas aparecem no lugar das parcelas', 'Entrada de 20% no PIX + 8x sem juros no cartão de crédito' in t and 'em até 10x' not in t and not bloq(), t[-400:])
    hotel('hotel_4800.pdf'); voltar(); pg.fill(item('hotel', 0) + ' [data-v="cond"]', '6x sem juros no cartão ou à vista no PIX'); pg.locator(item('hotel', 0) + ' [data-v="cond"]').dispatch_event('change'); gerar(); t = folha()
    caso('P9-2', 'Por produto: condições do item aparecem na proposta', '6x sem juros no cartão ou à vista no PIX' in t and 'R$ 4.800,00' in t, t[-400:])
    hotel('hotel_4800.pdf')
    caso('P9-3', 'Sem parcelas nem condições: avisa (sem bloquear)', 'forma de pagamento não informada' in pg.inner_text('#avisos') and not bloq(), pg.inner_text('#avisos'))

    # Print de pacote sem a linha do total (caso real de 21/12, refeito com dados fictícios)
    novo(); modo_pc(); pg.set_input_files('#pcarq', [str(PK / 'pacote_sem_total.png')]); gerar(); t = folha()
    caso('P10-1', 'Lê voos, hotel e traslado mesmo sem a linha do total', all(x in t for x in ['Salvador (SSA)', 'Hotel Sol Mar', 'chegada e saída']) and 'não reconheci' not in pg.inner_text('#avisos'), t[:600])
    caso('P10-1', 'Sem total: avisa e bloqueia até digitar o valor', 'Não encontrei o preço total' in pg.inner_text('#avisos') and 'digite o valor total do pacote' in pend() and bloq(), pend())
    voltar(); pg.check(item('voo', 0) + ' [data-bag="b_bolsa"]'); pg.locator('[data-trok]').first.click(); total_pc('7.500,00'); gerar()
    caso('P10-1', 'Com o total digitado: liberado, R$ 7.500,00', 'R$ 7.500,00' in folha() and not bloq(), pend())
    novo(); anexa('voo', 0, PK / 'pacote_sem_total.png'); gerar()
    caso('P10-2', 'Em "por produto", o mesmo print é reconhecido como pacote pela estrutura', pg.evaluate("document.getElementById('pc').checked") and 'Hotel Sol Mar' in folha(), pg.inner_text('#avisos'))

    voltar(); pg.fill('#frase', 'Sete noites de sol em Miami'); pg.locator('#frase').dispatch_event('input'); gerar()
    caso('P11-2', 'Frase editada pela agente aparece na proposta', pg.inner_text('#sheet .frase') == 'Sete noites de sol em Miami', pg.inner_text('#sheet .top'))
    voltar(); pg.fill('#frase', ''); pg.locator('#frase').dispatch_event('input'); gerar()
    caso('P11-2', 'Frase apagada: a proposta fica só com o destino', pg.locator('#sheet .frase').count() == 0 and pg.inner_text('#sheet .rota') != '', pg.inner_text('#sheet .top'))

    # Pacote com aluguel de carro (21/12/2026)
    novo(); modo_pc(); pg.set_input_files('#pcarq', [str(PK / 'pacote_carro.png')]); gerar(); t = folha()
    caso('P12-1', 'Pacote com carro: mostra "Aluguel de carro" com modelo e locadora, sem traslado', 'Aluguel de carro' in t and 'Toyota Corolla ou similar' in t and 'Alamo' in t and 'Traslado' not in t, t[:900])
    caso('P12-1', 'Carro entra como incluído e o total é o do pacote', 'R$ 16.290,80' in t and pg.locator('.item[data-k="carro"].pcinc').count() == 1, t[-300:])
    voltar(); pg.check(item('voo', 0) + ' [data-bag="b_bolsa"]'); pg.locator('[data-trok]').first.click(); gerar()
    caso('P12-1', 'PDF de teste gerado', baixa('p12-pacote-carro.pdf'))
    caso('P13-1', 'Frase final: "Esta é uma cotação, não uma reserva…" logo antes do rodapé', pg.evaluate("(document.querySelector('#sheet .aviso')||{}).textContent||''") == 'Esta é uma cotação, não uma reserva. Valores e disponibilidade sujeitos a alteração até a confirmação da reserva.' and pg.evaluate("(document.querySelector('#sheet .aviso')||{}).nextElementSibling?.className||''") == 'ft', '')
    novo(); sem_voo(); pg.click('[data-add="carro"]'); pg.wait_for_timeout(100)
    caso('P12-2', 'Por produto: dá para adicionar um aluguel de carro avulso', pg.locator('.item[data-k="carro"]').count() == 1, '')

    # Dados do cliente primeiro (21/12/2026)
    pg.goto(URL); pg.wait_for_timeout(500); pg.click('#novo')
    ordem = pg.evaluate("[...document.querySelectorAll('.card.step h2')].map(h=>h.textContent.trim())")
    caso('P14-1', 'Primeiro passo é "Dados do cliente" (nome, telefone, data e passageiros)', ordem[0].endswith('Dados do cliente') and pg.evaluate("['cliente','tel','data','pax_a'].every(i=>document.getElementById(i).closest('.card.step')===document.querySelector('.card.step'))"), ordem)
    pg.fill('#cliente', 'Cliente Teste'); pg.fill('#tel', '11999998888'); pg.locator('#tel').dispatch_event('change'); pg.fill('#data', '10/01/2027'); pg.locator('#data').dispatch_event('input'); pg.fill('#pax_a', '2')
    caso('P14-1', 'Telefone formatado como (11) 99999-8888', pg.input_value('#tel') == '(11) 99999-8888', pg.input_value('#tel'))
    pg.check('#pc'); pg.wait_for_timeout(150); pg.set_input_files('#pcarq', [str(PK / 'pacote_print.png')]); gerar(); t = folha()
    caso('P14-2', 'Telefone não sai na proposta', '99999-8888' not in t, '')
    caso('P14-2', 'Data digitada antes fica, e o gerador avisa que não bate com os voos lidos', pg.inner_text('#sheet .top').count('10/01/2027') == 1 and 'não bate com a dos voos lidos' in pg.inner_text('#avisos'), pg.inner_text('#avisos'))
    pg.reload(); pg.wait_for_timeout(600); pg.click('#histbox summary'); pg.fill('#busca', '99998888'); pg.wait_for_timeout(200)
    caso('P14-3', 'Histórico mostra o telefone e acha a cotação pelo número', pg.locator('#hist li').count() >= 1 and '(11) 99999-8888' in pg.inner_text('#hist'), pg.inner_text('#hist')[:200])

    caso('--', 'Nenhum erro de JavaScript', not erros, erros[:3])
    b.close()
srv.shutdown()
json.dump([dict(caso=c, verificacao=n, ok=o, obs=x) for c, n, o, x in res], open(EVID / 'resultado.json', 'w'), ensure_ascii=False, indent=1)
ok = sum(1 for r in res if r[2]); print(f'\n{ok} de {len(res)} verificações passaram · evidências em {EVID}')
sys.exit(0 if ok == len(res) else 1)
