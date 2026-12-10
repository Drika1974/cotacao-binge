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
