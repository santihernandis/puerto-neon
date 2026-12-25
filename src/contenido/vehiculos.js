/* Vehículos. max: velocidad (m/s), acc: aceleración, turn: giro, hp: resistencia, price: se vende en Autos Goya, pintura: color fijo. El modelo se dibuja en src/vehiculos/modelos.js. */
const CAR_TYPES = {
  sedan: { max: 27, acc: 13, turn: 2.3, hp: 100, name: 'Sedán', price: 1500 },
  deportivo: { max: 42, acc: 22, turn: 2.6, hp: 90, name: 'Rayo GT', price: 6000 },
  furgo: { max: 22, acc: 9, turn: 1.9, hp: 170, name: 'Furgoneta', price: 2200 },
  taxi: { max: 29, acc: 14, turn: 2.4, hp: 110, name: 'Taxi', pintura: '#ffcc00' },
  poli: { max: 34, acc: 18, turn: 2.6, hp: 140, name: 'Patrulla', pintura: '#1d2b53' },
  moto: { max: 37, acc: 24, turn: 3, hp: 60, name: 'Moto', price: 2500 },
  lancha: { max: 28, acc: 11, turn: 1.8, hp: 120, name: 'Lancha' },
  heli: { max: 34, acc: 15, turn: 2, hp: 150, name: 'Helicóptero Libélula', air: true, heli: true, pintura: '#e63946' },
  helimil: { max: 42, acc: 20, turn: 2.1, hp: 320, name: 'Helicóptero Avispón', air: true, heli: true, gun: 'missile' },
  helicarga: { max: 27, acc: 9, turn: 1.4, hp: 420, name: 'Helicóptero Percherón', air: true, heli: true, pintura: '#7d8467' },
  caza: { max: 88, acc: 26, turn: 1.15, hp: 220, name: 'Caza Marrajo', air: true, plane: true, vmin: 30, gun: 'missile' },
  reactor: { max: 78, acc: 11, turn: .65, hp: 700, name: 'Reactor de pasajeros', air: true, plane: true, vmin: 30, lejos: 52, pintura: '#f4f4f2' },
  avioneta: { max: 46, acc: 13, turn: 1.2, hp: 110, name: 'Avioneta', air: true, plane: true, vmin: 17 },
  tanque: { max: 15, acc: 9, turn: 2.2, hp: 1000, name: 'Tanque Galápago', gun: 'cannon', big: true },
  jeep: { max: 31, acc: 16, turn: 2.5, hp: 200, name: 'Todoterreno militar' },
  blindado: { max: 24, acc: 9, turn: 1.9, hp: 420, name: 'Furgón blindado', pintura: '#46544c' },
};
// colores del tráfico
const PAINT = ['#f2f2ef', '#c9ccce', '#8d9296', '#3a3e43', '#16181b', '#1f3f6e', '#a81e28', '#2f6f63', '#d08a3a'];

export { CAR_TYPES, PAINT };
