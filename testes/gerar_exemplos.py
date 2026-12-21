# Gera as imagens e o PDF fictícios usados nos testes de ponta a ponta.
# Rodar: python3 testes/gerar_exemplos.py   (precisa de playwright + chromium)
from pathlib import Path
from playwright.sync_api import sync_playwright

D = Path(__file__).parent / 'exemplos'
D.mkdir(exist_ok=True)
CSS = '<style>body{font:15px Arial;margin:14px;color:#333}.t{border-collapse:collapse}.t td{padding:6px 9px;border-bottom:1px solid #ddd}.h td{background:#999;color:#fff}.c{border:1px solid #ddd;border-radius:10px;padding:14px;width:620px}b.big{font-size:18px}</style>'
TAB = '<table class=t><tr class=h><td>cia</td><td>voo</td><td>saída</td><td>chegada</td><td>origem</td><td>destino(s)</td></tr>{}</table>'
def linha(n, s, c, o, d):
    return f'<tr><td>LATAM</td><td>LA {n} * {s}</td><td>{c}</td><td>{o}</td><td>{d}</td></tr>'
IDA = linha('3540', '10/03/2027 - 17:15', '10/03/2027 - 20:10', 'São Paulo - Guarulhos', 'Maceió - Zumbi Dos Palmares')
VOLTA = linha('3865', '17/03/2027 - 15:55', '17/03/2027 - 19:05', 'Maceió - Zumbi Dos Palmares', 'São Paulo - Guarulhos')

EX = {
    # 1: subtotal/taxas/total, 2 adultos, só item pessoal
    'voo_subtotal_taxas': TAB.format(IDA + VOLTA) + '<p>Bagagem: somente item pessoal · 2 adultos</p><p>Subtotal R$ 1.200,00</p><p>Taxas R$ 280,00</p><p><b>Total R$ 1.480,00</b></p>',
    # 4: troca de print (novo voo mais caro)
    'voo_novo_2400': TAB.format(linha('3542', '10/03/2027 - 09:00', '10/03/2027 - 11:55', 'São Paulo - Guarulhos', 'Maceió - Zumbi Dos Palmares') + VOLTA) + '<p><b>Total R$ 2.400,00</b></p>',
    'voo_1200': TAB.format(IDA + VOLTA) + '<p><b>Total R$ 1.200,00</b></p>',
    # 2: hotel em euro
    'hotel_euro': '<div class=c><b class=big>HOTEL LISBOA CENTRO</b><br>Rua Augusta 10, Lisboa<p>Adultos: 2 - Crianças: 0 - Apto: 1 - Entrada: 10/03/2027 - Saída: 14/03/2027</p><p>STANDARD DOUBLE com cafe da manha · Reembolsável</p><p><b>Total EUR 850,00</b></p></div>',
    # 3: seguro com cobertura em reais
    'seguro_100mil': '<div class=c><b class=big>Seguro Viagem Plano Brasil 100</b><p>Cobertura médica R$ 100 mil</p><p>Período: 10/03/2027 a 17/03/2027</p><p><b>Preço R$ 320,00</b></p></div>',
}

with sync_playwright() as pw:
    b = pw.chromium.launch()
    pg = b.new_page(viewport={'width': 1100, 'height': 400})
    for nome, html in EX.items():
        pg.set_content(CSS + '<div id=x style="display:inline-block">' + html + '</div>')
        pg.query_selector('#x').screenshot(path=str(D / f'{nome}.png'))
    # PDF com texto selecionável (como o da Reserva Fácil): 4 trechos ITA, total em dólar
    ita = ('<h3>segmentos</h3><table class=t><tr class=h><td>voo</td><td>saída</td><td>chegada</td><td>origem</td><td>destino(s)</td></tr>'
           "<tr><td>AZ 675</td><td>12/12/2026 - 15:45</td><td>13/12/2026 - 06:40</td><td>São Paulo - Guarulhos</td><td>Roma - Leonardo Da Vinci</td></tr>"
           "<tr><td>AZ 348</td><td>13/12/2026 - 09:10</td><td>13/12/2026 - 10:30</td><td>Roma - Leonardo Da Vinci</td><td>Nice - Nice-Côte D'azur</td></tr>"
           "<tr><td>AZ 355</td><td>08/01/2027 - 19:20</td><td>08/01/2027 - 20:35</td><td>Nice - Nice-Côte D'azur</td><td>Roma - Leonardo Da Vinci</td></tr>"
           "<tr><td>AZ 674</td><td>08/01/2027 - 22:20</td><td>09/01/2027 - 06:25</td><td>Roma - Leonardo Da Vinci</td><td>São Paulo - Guarulhos</td></tr></table>"
           '<p><b>Total US$ 3,463.20</b></p>')
    pg.set_content(CSS + ita)
    pg.pdf(path=str(D / 'ita_reserva_facil.pdf'), format='A4', landscape=True)
    b.close()
print('exemplos gerados em', D)

# ---- reauditoria de 10/12/2026: PDFs de texto fictícios ----
R = D / 'reauditoria'
R.mkdir(exist_ok=True)
HOTEL = '<h2>Hotel Sol Mar</h2><p>Entrada: 10/03/2027</p><p>Saída: 14/03/2027</p><p>Quarto Duplo</p><p>Adultos: 2</p><p>Tarifa reembolsável</p><p>{}</p>'
ITA_SEM_MILHAR = ita.replace('Total US$ 3,463.20', 'Total US$ 3463,20')
VOOS_COLADOS = ('<h3>segmentos</h3><p>AZ67526/07/2026 - 15:45 27/07/2026 - 06:40 São Paulo - Guarulhos Roma - Leonardo Da Vinci</p>'
                "<p>AZ 3482 7/07/2026 - 09:10 27/07/2026 - 10:30 Roma - Leonardo Da Vinci Nice - Nice-Côte D'azur</p><p>Total R$ 9.000,00</p>")
VOO_DATA_ERRADA = '<h3>segmentos</h3><p>AZ 675 06/07/2026 - 15:45 27/07/2026 - 06:40 São Paulo - Guarulhos Roma - Leonardo Da Vinci</p><p>Total R$ 5.000,00</p>'
PDFS = {
    'ita_sem_milhar': ITA_SEM_MILHAR,
    'hotel_4800': HOTEL.format('Total R$ 4800,00'),
    'hotel_pp_antes': HOTEL.format('Valor por pessoa R$ 900,00'),
    'hotel_pp_depois': HOTEL.format('R$ 900,00 por pessoa'),
    'hotel_usd_pp': HOTEL.format('USD 900,00 por pessoa'),
    'hotel_diaria': HOTEL.format('Diária R$ 300,00'),
    'voos_colados': VOOS_COLADOS,
    'voo_data_errada': VOO_DATA_ERRADA,
}
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page()
    for nome, html in PDFS.items():
        pg.set_content(CSS + html); pg.pdf(path=str(R / f'{nome}.pdf'), format='A4', landscape=nome == 'ita_sem_milhar')
    b.close()
print('exemplos da reauditoria gerados em', R)

# ---- pacote fechado (voo + hotel + traslado + seguro com um só preço total), 20/12/2026: fictício ----
K = D / 'pacote'
K.mkdir(exist_ok=True)
def pacote(total):
    lin = lambda a, b='', c='': f'<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>'
    return ('<style>body{font-family:Arial;font-size:20px;width:1600px;padding:20px}td{padding:10px 18px;vertical-align:top}'
            'table{border-collapse:collapse;width:100%;border:1px solid #ccc}tr:nth-child(odd){background:#eceef2}.p{display:flex;justify-content:space-between;margin:34px 0;font-weight:bold}</style>'
            '<h2>Voo + Hotel</h2><table>'
            + lin('<b>✈ GRU 08:30 - MIA 16:10</b> 12/04/2027 - 12/04/2027<br><b>✈ MIA 22:15 - GRU 07:05</b> 19/04/2027 - 20/04/2027')
            + lin('<b>⌂ Hotel Sol Mar Suites</b> 12/04/2027 - 19/04/2027 Café da manhã')
            + lin('<b>Traslado Privado Aeroporto de Miami (MIA) para hotéis em Miami - 1 Trecho</b>', '1 á 4 Passageiros das 7am até as 10pm - 12/04/2027 - 16:10:00<br><i>2 adulto(s)</i>')
            + lin('<b>SEGURO VIAGEM PLANO 60 INTER - 0 a 69 ANOS</b>', '12/04/2027 - 19/04/2027<br><i>2 adulto(s)</i>')
            + '</table>'
            '<div class="p"><span>Data de entrada 12/04/2027 - Data de saída 19/04/2027</span><span>R$ 15.000,00</span></div>'
            '<div class="p"><span>Encargos</span><span>R$ 90,50</span></div>'
            '<div class="p"><span>Taxa de embarque e/ou imposto</span><span>R$ 1.200,30</span></div>'
            f'<div class="p"><span>Preço total da reserva</span><span>R$ {total}</span></div>')
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(viewport={'width': 1640, 'height': 900})
    pg.set_content(pacote('16.290,80')); pg.screenshot(path=str(K / 'pacote_print.png'), full_page=True)
    pg.set_content(pacote('16.290,80')); pg.pdf(path=str(K / 'pacote_texto.pdf'), format='A4', landscape=True)
    pg.set_content(pacote('16.209,80')); pg.pdf(path=str(K / 'pacote_total_errado.pdf'), format='A4', landscape=True)
    pg.set_content(pacote('16.290,80').replace('2 adulto(s)', '2 adulto(s), 1 criança(s)')); pg.screenshot(path=str(K / 'pacote_criancas.png'), full_page=True)
    sem_total = pacote('0').split('<div class="p"><span>Data de entrada')[0].replace('GRU 08:30 - MIA 16:10</b> 12/04/2027 - 12/04/2027', 'VCP 23:50 - SSA 02:10</b> 25/12/2026 - 26/12/2026').replace('MIA 22:15 - GRU 07:05</b> 19/04/2027 - 20/04/2027', 'SSA 17:10 - VCP 19:40</b> 01/01/2027 - 01/01/2027').replace('Hotel Sol Mar Suites</b> 12/04/2027 - 19/04/2027 Café da manhã', 'Hotel Sol Mar</b> 25/12/2026 - 01/01/2027 Somente Quarto').replace('Traslado Privado Aeroporto de Miami (MIA) para hotéis em Miami - 1 Trecho', 'Traslado de Chegada e Saída para Hotéis em Salvador + City Tour').replace('1 á 4 Passageiros das 7am até as 10pm - 12/04/2027 - 16:10:00', 'Traslado In out Hotéis em SSA + City Tour - 26/12/2026 - 02:10:00')
    pg.set_content(sem_total.split('<tr><td><b>SEGURO')[0] + '</table>'); pg.screenshot(path=str(K / 'pacote_sem_total.png'), full_page=True)
    carro = pacote('16.290,80').replace(lin_tr := '<tr><td><b>Traslado Privado Aeroporto de Miami (MIA) para hotéis em Miami - 1 Trecho</b></td><td>1 á 4 Passageiros das 7am até as 10pm - 12/04/2027 - 16:10:00<br><i>2 adulto(s)</i></td><td></td></tr>', '') + ''
    carro = carro.replace('</table>', '<tr><td><b>⛍ TOYOTA COROLLA OR SIMILAR - ALAMO</b> 12/04/2027 - 19/04/2027</td><td></td><td></td></tr></table>')
    assert lin_tr not in carro
    pg.set_content(carro); pg.screenshot(path=str(K / 'pacote_carro.png'), full_page=True)
    b.close()
print('exemplos de pacote gerados em', K)
