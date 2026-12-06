// Funções de cálculo com coordenadas (latitude/longitude em graus)

const RAIO_TERRA = 6371000; // metros

const rad = (graus) => (graus * Math.PI) / 180;

// Distância em metros entre dois pontos (fórmula de Haversine)
export function distanciaEntre(a, b) {
  const dLat = rad(b.latitude - a.latitude);
  const dLon = rad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * RAIO_TERRA * Math.asin(Math.sqrt(h));
}

// Direção (0° = norte, 90° = leste) de "a" até "b"
export function direcaoEntre(a, b) {
  const y = Math.sin(rad(b.longitude - a.longitude)) * Math.cos(rad(b.latitude));
  const x =
    Math.cos(rad(a.latitude)) * Math.sin(rad(b.latitude)) -
    Math.sin(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.cos(rad(b.longitude - a.longitude));
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

const pontos = ['norte', 'nordeste', 'leste', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste'];

export function nomeDirecao(graus) {
  return pontos[Math.round(graus / 45) % 8];
}

export function formatarDistancia(metros) {
  if (metros < 1000) return `${Math.round(metros)} m`;
  return `${(metros / 1000).toFixed(2).replace('.', ',')} km`;
}

// -16.6497 -> 16° 38' 58,9" S
export function paraGMS(valor, ehLatitude) {
  const hemisferio = ehLatitude ? (valor < 0 ? 'S' : 'N') : valor < 0 ? 'O' : 'L';
  const abs = Math.abs(valor);
  const graus = Math.floor(abs);
  const minutosDecimal = (abs - graus) * 60;
  const minutos = Math.floor(minutosDecimal);
  const segundos = ((minutosDecimal - minutos) * 60).toFixed(1).replace('.', ',');
  return `${graus}° ${minutos}' ${segundos}" ${hemisferio}`;
}

// Classifica a precisão (em metros) devolvida pelo expo-location
export function qualidadeSinal(precisao) {
  if (precisao <= 20) return { rotulo: 'Excelente', cor: '#00A389', barras: 3 };
  if (precisao <= 100) return { rotulo: 'Boa', cor: '#F2994A', barras: 2 };
  return { rotulo: 'Aproximada', cor: '#E5484D', barras: 1 };
}

// ---- Mapa (blocos do OpenStreetMap) ----
export const TAMANHO_BLOCO = 256;

// Converte latitude/longitude para a posição (em blocos, com fração) no zoom escolhido
export function paraBloco(latitude, longitude, zoom) {
  const n = 2 ** zoom;
  const x = ((longitude + 180) / 360) * n;
  const latRad = rad(latitude);
  const y = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  return { x, y };
}

// Quantos metros cada pixel do mapa representa
export function metrosPorPixel(latitude, zoom) {
  return (156543.03392 * Math.cos(rad(latitude))) / 2 ** zoom;
}
