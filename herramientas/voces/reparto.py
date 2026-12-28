"""Voces del juego: inventadas a partir de una descripción. Ninguna imita a una persona real."""
ES = ' Acento castellano de España, natural, como en una conversación real y sin locución.'
# quien: (descripción, tono esperado en Hz mín-máx)
VOCES = {
 'nico': ('Voz masculina grave, de barítono, hombre español de 30 años, algo ronca, tranquila y con sorna.' + ES, 75, 145),
 'vera': ('Voz femenina de 29 años, española, contralto, firme y rápida, con chispa y seguridad, un punto rasgada.' + ES, 150, 240),
 'chata': ('Mujer española de 65 años, dueña de una taberna de Madrid. Voz grave, rasgada y cálida, con mucha retranca.' + ES, 105, 200),
 'cangrejo': ('Voz masculina de 45 años, español, matón de mercadillo, áspera, nasal y chulesca.' + ES, 85, 170),
 'marques': ('Voz masculina de 60 años, español de clase alta, grave, pausada, elegante y fría, amenaza sin levantar la voz.' + ES, 70, 140),
 'regina': ('Voz femenina de 58 años, española, empresaria de clase alta, grave, lenta, elegante y despectiva, muy segura.' + ES, 130, 220),
 'robles': ('Voz femenina de 45 años, española, inspectora de policía, grave, seca y autoritaria, cansada pero justa.' + ES, 140, 220),
 'ines': ('Mujer española de 48 años, contralto, funcionaria del Estado, seca, precisa y muy educada. Habla bajo, sin prisa y con serenidad, sin desprecio ni cansancio.' + ES, 140, 210),
 'wifi': ('Voz masculina de chico joven, español de 22 años, tenor, claramente de hombre, acelerada, nerviosa y entusiasta.' + ES, 110, 230),
 'maruja': ('Mujer española de 75 años, voz aguda y temblorosa, vecina cotilla y cariñosa.' + ES, 150, 290),
 'bruno': ('Voz masculina de 50 años, español, mecánico, muy grave, bruta y de pocas palabras.' + ES, 65, 135),
 'paca': ('Mujer española de 70 años, castañera en la calle, voz ronca, dulce y cansada.' + ES, 125, 240),
 'julian': ('Voz masculina de 55 años, español, guitarrista callejero, suave, aterciopelada y melancólica.' + ES, 75, 150),
 'samira': ('Voz femenina de 24 años, joven madrileña, clara, enérgica y decidida.' + ES, 170, 270),
 'anselmo': ('Voz masculina de 80 años, español, jubilado, voz frágil, cascada, educada y lenta.' + ES, 85, 190),
 'reme': ('Voz femenina de 40 años, española, locutora de radio verbenera, muy alegre, vital, con risa en la voz y mucha energía.' + ES, 170, 300),
 'tono': ('Voz masculina de 45 años, español, locutor de radio socarrón, seco y sin entusiasmo, cómico sin reírse.' + ES, 75, 150),
 'vega': ('Voz femenina de 35 años, española, locutora de madrugada, muy grave, susurrante, lenta e hipnótica, cerca del micrófono.' + ES, 125, 215),
 'kiko': ('Voz masculina muy grave y profunda, de bajo, hombre español de 45 años, pinchadiscos de sótano. Tono bajísimo, monótono, desganado y con pausas.' + ES, 60, 125),
 'angus': ('Mujer española de 72 años, vecina cotilla de patio, voz aguda, indignada y muy teatral.' + ES, 170, 310),
 'fermin': ('Voz masculina de 74 años, español, marido resignado, voz cascada, lenta y apagada.' + ES, 80, 180),
 'anuncio': ('Voz masculina de 40 años, español, locutor de anuncios de radio, brillante, exagerada y muy entusiasta.' + ES, 90, 210),
 'megafonia': ('Voz femenina de 35 años, española, megafonía del metro, neutra, clara, amable y pausada, dicción perfecta.' + ES, 160, 250),
 'agente': ('Voz masculina de 38 años, español, policía de calle, grave y potente, da órdenes a gritos con autoridad y tensión.' + ES, 95, 230),
 'agenta': ('Voz femenina de 34 años, española, policía de calle, firme y potente, da órdenes a gritos con autoridad y tensión.' + ES, 170, 340),
 'maton': ('Voz masculina de 32 años, español, matón de barrio, áspera y chulesca, grita nervioso en mitad de un tiroteo.' + ES, 95, 240),
}
ANIMO = {'': '', 'enfado': 'Lo dice enfadado, apretando los dientes.', 'triste': 'Lo dice con tristeza, voz apagada.', 'alegre': 'Lo dice contento, sonriendo.', 'ironia': 'Lo dice con ironía, seco.', 'miedo': 'Lo dice asustado, con la respiración agitada.', 'orgullo': 'Lo dice con orgullo, pecho hinchado.', 'calido': 'Lo dice con cariño, voz suave.', 'serio': 'Lo dice muy serio, cortante.', 'sorpresa': 'Lo dice sorprendido.', 'cansado': 'Lo dice agotado, sin fuerzas.'}
