export const KAABA = { latitude: 21.4225, longitude: 39.8262 };

const toRad = (value: number) => (value * Math.PI) / 180;
const toDeg = (value: number) => (value * 180) / Math.PI;

/** Degrees clockwise from true north to the Kaaba. */
export function qiblaBearing(latitude: number, longitude: number): number {
  const phi1 = toRad(latitude);
  const phi2 = toRad(KAABA.latitude);
  const delta = toRad(KAABA.longitude - longitude);
  const y = Math.sin(delta) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(delta);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

/** Great-circle distance in kilometres. */
export function distanceToKaaba(
  latitude: number,
  longitude: number,
): number {
  const radius = 6371;
  const dLat = toRad(KAABA.latitude - latitude);
  const dLon = toRad(KAABA.longitude - longitude);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(latitude)) *
      Math.cos(toRad(KAABA.latitude)) *
      Math.sin(dLon / 2) ** 2;
  return Math.round(radius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function cardinalDirection(degrees: number): string {
  const names = [
    'N',
    'NNE',
    'NE',
    'ENE',
    'E',
    'ESE',
    'SE',
    'SSE',
    'S',
    'SSW',
    'SW',
    'WSW',
    'W',
    'WNW',
    'NW',
    'NNW',
  ];
  return names[Math.round(degrees / 22.5) % 16];
}

export function normalizeDegrees(value: number): number {
  return ((value % 360) + 360) % 360;
}
