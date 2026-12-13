// Solar position (NOAA general solar position equations). Accurate to well under a degree,
// which is all a louvre needs.
const rad = Math.PI / 180;

export function sunPosition(date, lat, lon) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 1);
  const n = Math.floor((date.getTime() - start) / 864e5) + 1;
  const hour = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
  const g = (2 * Math.PI / 365) * (n - 1 + (hour - 12) / 24);
  const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const tst = hour * 60 + eq + 4 * lon;
  const ha = (tst / 4 - 180) * rad;
  const phi = lat * rad;
  const cosZ = Math.sin(phi) * Math.sin(decl) + Math.cos(phi) * Math.cos(decl) * Math.cos(ha);
  const zen = Math.acos(Math.max(-1, Math.min(1, cosZ)));
  let az = Math.atan2(Math.sin(ha), Math.cos(ha) * Math.sin(phi) - Math.tan(decl) * Math.cos(phi)) / rad + 180;
  az = (az + 360) % 360;
  return { elevation: 90 - zen / rad, azimuth: az, declination: decl / rad };
}

const DIRS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
export const direction = (az) => DIRS[Math.round(az / 45) % 8];

export function localTime(date, tz) {
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: tz }).format(date);
}

// How far open the louvres sit at rest, from the sun: closed against low glare, opened up when the
// sun is high (the blades shade it anyway) and wide open at night for the breeze.
export function louvreRest(elevation) {
  if (elevation <= 0) return 0.72;
  if (elevation < 25) return 0.36 + (elevation / 25) * 0.08;
  return Math.min(0.62, 0.44 + ((elevation - 25) / 65) * 0.18);
}

export function describe(studio, date = new Date()) {
  const s = sunPosition(date, studio.lat, studio.lon);
  const time = localTime(date, studio.tz);
  const sun = s.elevation > 0
    ? `Sun ${Math.round(s.elevation)}° high in the ${direction(s.azimuth)}`
    : 'Sun below the horizon';
  return { time, sun, ...s };
}

// Noon sun elevation on a given declination (solstices: ±23.44)
export const noonElevation = (lat, decl) => 90 - Math.abs(lat - decl);
