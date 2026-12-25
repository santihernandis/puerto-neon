/* Armas. dmg: daño, rate: segundos entre disparos, range: alcance en metros, ammo: munición al comprarla, mostrador: puesto en la armería. El modelo se dibuja en GUNS (src/juego/armas.js). */
const WEAPONS = {
  punos: { name: 'Puños', dmg: 25, rate: .45, range: 2.4, melee: true },
  pistola: { name: 'Pistola', dmg: 40, rate: .38, range: 38, ammo: 36, price: 200, mostrador: 2 },
  escopeta: { name: 'Escopeta', dmg: 110, rate: .9, range: 18, ammo: 16, price: 700, mostrador: 3 },
  metra: { name: 'Subfusil', dmg: 24, rate: .11, range: 40, ammo: 120, price: 1100, mostrador: 4 },
  bate: { name: 'Bate', dmg: 60, rate: .55, range: 3.2, ammo: 1, price: 80, melee: true, mostrador: 1 },
  fusil: { name: 'Fusil de asalto', dmg: 36, rate: .13, range: 58, ammo: 150, price: 2600, auto: true, mostrador: 5 },
  franco: { name: 'Rifle de precisión', dmg: 240, rate: 1.3, range: 160, ammo: 12, price: 2400, mostrador: 6 },
  granada: { name: 'Granadas', dmg: 250, rate: .9, range: 30, ammo: 6, price: 500, mostrador: 7, unidad: 'unidades' },
  cohete: { name: 'Lanzacohetes', dmg: 250, rate: 1.4, range: 70, ammo: 5, price: 3000, mostrador: 8, unidad: 'cohetes' },
};
// armas tiradas por la ciudad: [arma, x, z]
const GUN_SPOTS = [['cohete', 60, 408], ['franco', 650, 76], ['fusil', 754, -10], ['granada', -532, 62], ['bate', -60, 170], ['pistola', 30, -160], ['escopeta', -262, -108], ['metra', 330, 128], ['escopeta', 90, 276], ['pistola', 90, 180]];

export { GUN_SPOTS, WEAPONS };
