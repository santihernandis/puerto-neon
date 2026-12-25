import { S } from '../../nucleo/estado.js';
import { spawnCar } from '../../vehiculos/vehiculos.js';
import { GARAGE } from '../../juego/bucle.js';
import { TASKS, vecino } from '../vecinos.js';
vecino({ id: 'samira', donde: 'en Lavapiés', at: ['LAV ANT', .4, -1, 2.4], shirt: '#e0a21c', pants: '#24303f', hair: '#1d1816', look: { v: 6, woman: true, style: '' }, steps: [
  { say: [['samira', 'Se me ha roto la moto con el último pedido dentro. Si llega tarde, me lo descuentan.']], task: () => TASKS.llevar(200, 'CHU GAL', .5, 1, 100, 'el pedido de Samira'), end: [['samira', 'Cinco estrellas. Las mereces tú, pero me las quedo yo.']] },
  { say: [['samira', 'Estamos montando una cooperativa de reparto y a la empresa no le hace gracia. Han mandado gente.']], task: () => TASKS.matones(700, [[-82, 218], [-94, 180.5], [-73, 189.5], [-112, 210.5]], 'Protege la cooperativa en Lavapiés'), end: [['samira', 'Nueve repartidores, cero jefes. Ha merecido la pena.']] },
  { say: [['samira', 'Primer gran encargo: una cena entera hasta Goya. Si sale bien, arrancamos.']], task: () => TASKS.llevar(900, 'VEL GOY', .6, 1, 105, 'la cena de la cooperativa'), end: [['samira', '¡Somos legales! Esta moto es para ti: socia fundadora honoraria o como se diga.']], prize() { if (S.garage.length < 4) { S.garage.push('moto'); spawnCar('moto', ...GARAGE(S.garage.length - 1), '#e0a21c'); } else S.money += 1500; } }], after: ['samira', 'Doce repartidores ya. Y nadie corre por cinco euros.'] });
