/* Alturas reales de Madrid, en metros sobre el mar. Las saca herramientas/datos/relieve.py de un modelo de elevación abierto (Terrain Tiles, datos EU-DEM de Copernicus),
   leído en el sitio verdadero de cada cruce del mapa. Son aproximadas: el modelo incluye parte de los edificios. */
const COTAS = {ESP: 646.0, SBG: 672.1, CAL: 676.2, LUI: 683.5, GAL: 666.7, CIB: 654.4, ALC: 667.1, RNE: 696.5, SOL: 663.6, CAN: 674.9, CED: 666.2, NEP: 649.7, JER: 663.8, RTE: 683.2, RSE: 652.6, ATO: 630.9, MAY: 664.0, VIL: 656.1, ALM: 638.9, ORI: 646.8, OPE: 657.2, SFR: 641.9, PTO: 635.5, LAT: 656.2, TOL: 656.6, JAC: 671.0, TIR: 663.5, CAS: 659.8, RTO: 621.6, EMB: 620.8, LAV: 636.7, ANT: 666.3, ARG: 639.5, PRI: 669.5, BIL: 688.1, SBE: 662.4, TRI: 680.9, QUE: 685.0, LON: 682.9, ALO: 677.2, CHU: 671.5, COL: 661.1, CAST: 673.8, VEL: 683.6, GOY: 692.4, NOR: 692.3};
// el Manzanares es el punto más bajo: en el juego, el nivel del mar. El mapa mide más o menos 1/3 de la ciudad real y las alturas se reducen casi igual
const COTA_MAR = 583.9, ESCALA_ALTURA = .3;
// sitios que no son cruces: x, z, cota real
const COTAS_SUELTAS = [[-559, -62.5, 646.2], [-580, -296.5, 646.4], [344, -22, 672.3], [344, 92, 671.5], [287, -398.5, 665.7], [161, 353, 630.5], [75.5, -514, 695], [488, 60.5, 662], [533, 60.5, 650], [570.5, 60.5, 643],
  // la vega del río: donde la ciudad baja hasta el agua
  [-688, 165.5, 584], [-688, 255.5, 584], [-622, 345.5, 588], [-472, 407, 588], [-322, 407, 586], [-172, 402.5, 585], [-82, 402.5, 585], [23, 402.5, 586], [143, 407, 600]];
// terrenos llanos ya en metros del juego: aeródromo a ras de agua, base en su meseta y playa del sur, el punto más bajo de la ciudad
const LLANOS = [{ x0: -1060, x1: -728, h: 0 }, { x0: 565, x1: 930, h: 14 }, { x0: -184, x1: 20, z0: 379, h: .4 }];

export { COTAS, COTAS_SUELTAS, COTA_MAR, ESCALA_ALTURA, LLANOS };
