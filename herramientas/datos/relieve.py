"""Alturas reales de Madrid para el relieve. Lee el modelo de elevación abierto Terrain Tiles (AWS) en el sitio verdadero de cada cruce del mapa.
Uso: python3 relieve.py <carpeta con las teselas t_X_Y.png de zoom 13>  →  imprime {id: metros}"""
import json, math, sys
import numpy as np
from PIL import Image
SITIOS = {  # id del cruce o lugar: latitud, longitud reales
 'ESP': (40.4233, -3.7122), 'SBG': (40.4217, -3.7087), 'CAL': (40.4202, -3.7058), 'LUI': (40.4200, -3.7017), 'GAL': (40.4193, -3.6975), 'CIB': (40.4193, -3.6931), 'ALC': (40.4200, -3.6887), 'RNE': (40.4215, -3.6760),
 'SOL': (40.4169, -3.7035), 'CAN': (40.4178, -3.7000), 'CED': (40.4160, -3.6975), 'NEP': (40.4152, -3.6940), 'JER': (40.4150, -3.6890), 'RTE': (40.4155, -3.6765), 'RSE': (40.4075, -3.6795), 'ATO': (40.4085, -3.6925),
 'MAY': (40.4154, -3.7074), 'VIL': (40.4153, -3.7105), 'ALM': (40.4157, -3.7145), 'ORI': (40.4183, -3.7125), 'OPE': (40.4180, -3.7095), 'SFR': (40.4105, -3.7145), 'PTO': (40.4070, -3.7115), 'LAT': (40.4110, -3.7095), 'TOL': (40.4133, -3.7078),
 'JAC': (40.4143, -3.7035), 'TIR': (40.4123, -3.7045), 'CAS': (40.4108, -3.7073), 'RTO': (40.4065, -3.7085), 'EMB': (40.4052, -3.7025), 'LAV': (40.4085, -3.7010), 'ANT': (40.4125, -3.6995), 'ARG': (40.4080, -3.6960),
 'PRI': (40.4300, -3.7160), 'BIL': (40.4300, -3.7030), 'SBE': (40.4247, -3.7075), 'TRI': (40.4238, -3.7015), 'QUE': (40.4285, -3.7000), 'LON': (40.4278, -3.6955), 'ALO': (40.4258, -3.6950), 'CHU': (40.4225, -3.6975), 'COL': (40.4250, -3.6900), 'CAST': (40.4330, -3.6890), 'VEL': (40.4250, -3.6838), 'GOY': (40.4247, -3.6760), 'NOR': (40.4300, -3.6757),
 'palacio': (40.4180, -3.7143), 'debod': (40.4240, -3.7178), 'rio': (40.4142, -3.7220), 'retiro': (40.4172, -3.6838), 'laguna': (40.4137, -3.6820), 'ventas': (40.4321, -3.6633), 'torres': (40.4770, -3.6872), 'casacampo': (40.4190, -3.7330), 'estacion': (40.4065, -3.6905),
}
Z = 13
def main(d):
    cache = {}
    def alt(la, lo):
        n = 2 ** Z; x = (lo + 180) / 360 * n * 256; y = (1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * n * 256; v = []
        for i in range(-5, 6):      # entorno de unos 75 m
            for j in range(-5, 6):
                X, Y = int(x) + i, int(y) + j; k = (X // 256, Y // 256)
                if k not in cache: cache[k] = np.asarray(Image.open(f'{d}/t_{k[0]}_{k[1]}.png').convert('RGB')).astype(float)
                r, g, b = cache[k][Y % 256, X % 256]; v.append(r * 256 + g + b / 256 - 32768)
        return float(np.percentile(v, 25))  # el modelo incluye edificios: el cuartil bajo se acerca al nivel de la calle
    print(json.dumps({k: round(alt(*p), 1) for k, p in SITIOS.items()}))
main(sys.argv[1])
