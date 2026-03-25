import { Router, type IRouter } from "express";
import {
  GeocodeCityBody,
  GeocodeCityResponse,
  CalculateBirthChartBody,
  CalculateBirthChartResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const ZODIAC_SIGNS = [
  { name: "Aries", symbol: "♈", element: "Fire", modality: "Cardinal" },
  { name: "Taurus", symbol: "♉", element: "Earth", modality: "Fixed" },
  { name: "Gemini", symbol: "♊", element: "Air", modality: "Mutable" },
  { name: "Cancer", symbol: "♋", element: "Water", modality: "Cardinal" },
  { name: "Leo", symbol: "♌", element: "Fire", modality: "Fixed" },
  { name: "Virgo", symbol: "♍", element: "Earth", modality: "Mutable" },
  { name: "Libra", symbol: "♎", element: "Air", modality: "Cardinal" },
  { name: "Scorpio", symbol: "♏", element: "Water", modality: "Fixed" },
  { name: "Sagittarius", symbol: "♐", element: "Fire", modality: "Mutable" },
  { name: "Capricorn", symbol: "♑", element: "Earth", modality: "Cardinal" },
  { name: "Aquarius", symbol: "♒", element: "Air", modality: "Fixed" },
  { name: "Pisces", symbol: "♓", element: "Water", modality: "Mutable" },
] as const;

const PLANET_SYMBOLS: Record<string, string> = {
  Sun: "☉",
  Moon: "☽",
  Mercury: "☿",
  Venus: "♀",
  Mars: "♂",
  Jupiter: "♃",
  Saturn: "♄",
  Uranus: "⛢",
  Neptune: "♆",
  Pluto: "♇",
};

const INTERPRETATIONS: Record<string, Record<string, string>> = {
  Sun: {
    Aries: "Bold and pioneering, you lead with courage and independence. Your identity is tied to action and initiative.",
    Taurus: "Steady and sensual, you find identity through security, beauty, and earthly pleasures.",
    Gemini: "Curious and communicative, your identity is expressed through ideas, wit, and connection.",
    Cancer: "Nurturing and intuitive, you express yourself through emotional depth and care for others.",
    Leo: "Creative and charismatic, your identity shines through self-expression and natural leadership.",
    Virgo: "Analytical and devoted, you find purpose through service, precision, and improvement.",
    Libra: "Diplomatic and charming, your identity is shaped by relationships and a love of harmony.",
    Scorpio: "Intense and transformative, you seek depth and truth in all aspects of life.",
    Sagittarius: "Adventurous and philosophical, your identity is defined by a quest for freedom and wisdom.",
    Capricorn: "Ambitious and disciplined, you build your identity through achievement and perseverance.",
    Aquarius: "Original and humanitarian, you express yourself through innovation and idealism.",
    Pisces: "Empathetic and imaginative, your identity flows between intuition, creativity, and compassion.",
  },
  Moon: {
    Aries: "Your emotions are quick and passionate. You need independence and direct expression to feel emotionally satisfied.",
    Taurus: "You find emotional security in comfort, routine, and the pleasures of the senses.",
    Gemini: "You process feelings through conversation and intellectual exploration. Variety keeps you emotionally alive.",
    Cancer: "Deeply intuitive and nurturing, you are highly attuned to the emotional atmosphere around you.",
    Leo: "You need recognition and warmth. Your emotions are grand and you thrive when appreciated.",
    Virgo: "You feel secure through order and helpfulness. Analyzing feelings helps you process them.",
    Libra: "You seek harmony and balance in relationships. Emotional peace comes from fairness and beauty.",
    Scorpio: "Your emotional life is deep and intense. You crave transformation and authentic connection.",
    Sagittarius: "You need freedom and adventure to feel fulfilled. Optimism fuels your emotional wellbeing.",
    Capricorn: "You find security in responsibility and achievement. Structure helps you manage emotions.",
    Aquarius: "You process emotions intellectually, valuing independence and humanitarian ideals.",
    Pisces: "Highly empathetic and intuitive, you absorb the feelings of those around you easily.",
  },
  Rising: {
    Aries: "You come across as bold, direct, and energetic. People see you as a natural leader who acts first and thinks later.",
    Taurus: "You project calm reliability and sensuality. Others see you as steady, trustworthy, and pleasantly grounded.",
    Gemini: "You appear curious, quick-witted, and sociable. People find you intellectually engaging and adaptable.",
    Cancer: "You present a nurturing, empathetic face to the world. Others sense your emotional depth and care.",
    Leo: "You radiate confidence and warmth. People are drawn to your natural charisma and regal presence.",
    Virgo: "You appear composed, thoughtful, and detail-oriented. Others trust your competence and helpfulness.",
    Libra: "You project charm, grace, and diplomacy. People see you as fair-minded and aesthetically refined.",
    Scorpio: "You have a magnetic, intense presence. People sense your depth and quiet power immediately.",
    Sagittarius: "You appear enthusiastic, adventurous, and philosophical. Others see you as optimistic and free-spirited.",
    Capricorn: "You project ambition and competence. People see you as responsible, serious, and goal-oriented.",
    Aquarius: "You appear unique, intellectual, and forward-thinking. Others see you as unconventional and visionary.",
    Pisces: "You have a dreamy, compassionate aura. People sense your sensitivity and imagination easily.",
  },
};

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

function toDegrees(rad: number): number {
  return (rad * 180) / Math.PI;
}

function getSignFromLongitude(longitude: number): {
  sign: (typeof ZODIAC_SIGNS)[number];
  degree: number;
} {
  const normalised = ((longitude % 360) + 360) % 360;
  const signIndex = Math.floor(normalised / 30);
  const degree = normalised % 30;
  return { sign: ZODIAC_SIGNS[signIndex], degree };
}

function julianDay(
  year: number,
  month: number,
  day: number,
  hour: number
): number {
  let y = year;
  let m = month;
  if (month <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return (
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day +
    hour / 24 +
    B -
    1524.5
  );
}

function calculateSunLongitude(jd: number): number {
  const T = (jd - 2451545.0) / 36525;
  const L0 = (280.46646 + 36000.76983 * T + 0.0003032 * T * T) % 360;
  const M =
    (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * (Math.PI / 180);
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * M) +
    0.000289 * Math.sin(3 * M);
  const sunLon = L0 + C;
  return ((sunLon % 360) + 360) % 360;
}

function calculateMoonLongitude(jd: number): number {
  const T = (jd - 2451545.0) / 36525;
  const L0 = (218.3165 + 481267.8813 * T) % 360;
  const M = toRadians((134.9634 + 477198.8676 * T) % 360);
  const Mp = toRadians((93.272 + 483202.0175 * T) % 360);
  const D = toRadians((297.8502 + 445267.1115 * T) % 360);
  const F = toRadians((93.272 + 483202.0175 * T) % 360);

  const lon =
    L0 +
    6.2886 * Math.sin(M) +
    1.2740 * Math.sin(2 * D - M) +
    0.6583 * Math.sin(2 * D) +
    0.2136 * Math.sin(2 * M) -
    0.1851 * Math.sin(2 * D - 2 * M) +
    0.1144 * Math.sin(2 * D + M) -
    0.0588 * Math.sin(D) +
    0.0572 * Math.sin(2 * D - Mp - M) -
    0.0533 * Math.sin(2 * D + Mp) +
    F * 0;
  return ((lon % 360) + 360) % 360;
}

function calculateAscendant(jd: number, lat: number, lon: number): number {
  const T = (jd - 2451545.0) / 36525;
  const GMST =
    280.46061837 +
    360.98564736629 * (jd - 2451545.0) +
    0.000387933 * T * T -
    (T * T * T) / 38710000;
  const LMST = ((GMST + lon) % 360 + 360) % 360;
  const eps = 23.4393 - 0.013 * T;
  const epsRad = toRadians(eps);
  const LST_rad = toRadians(LMST);
  const latRad = toRadians(lat);
  const ascRad = Math.atan2(
    -Math.cos(LST_rad),
    Math.sin(LST_rad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad)
  );
  return ((toDegrees(ascRad) % 360) + 360) % 360;
}

function approximatePlanetLongitude(
  planet: string,
  jd: number
): number {
  const T = (jd - 2451545.0) / 36525;
  switch (planet) {
    case "Mercury": {
      const L = ((252.2507 + 149472.6746 * T) % 360 + 360) % 360;
      return L;
    }
    case "Venus": {
      const L = ((181.9798 + 58517.8156 * T) % 360 + 360) % 360;
      return L;
    }
    case "Mars": {
      const L = ((355.433 + 19140.2993 * T) % 360 + 360) % 360;
      return L;
    }
    case "Jupiter": {
      const L = ((34.351 + 3034.9057 * T) % 360 + 360) % 360;
      return L;
    }
    case "Saturn": {
      const L = ((50.0774 + 1222.1138 * T) % 360 + 360) % 360;
      return L;
    }
    default:
      return 0;
  }
}

router.post("/geocode", async (req, res) => {
  const parsed = GeocodeCityBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "validation_error", message: "Invalid request body" });
    return;
  }

  const { city } = parsed.data;

  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(city)}&format=json&limit=1`;
    const response = await fetch(url, {
      headers: {
        "User-Agent": "BirthChartCalculator/1.0",
        "Accept": "application/json",
      },
    });

    if (!response.ok) {
      res.status(502).json({ error: "geocode_error", message: "Failed to reach geocoding service" });
      return;
    }

    const data = (await response.json()) as Array<{
      lat: string;
      lon: string;
      display_name: string;
    }>;

    if (!data || data.length === 0) {
      res.status(404).json({ error: "city_not_found", message: `Could not find city: ${city}` });
      return;
    }

    const result = GeocodeCityResponse.parse({
      city,
      lat: parseFloat(data[0].lat),
      lon: parseFloat(data[0].lon),
      displayName: data[0].display_name,
    });

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Geocoding error");
    res.status(500).json({ error: "internal_error", message: "Internal server error" });
  }
});

router.post("/calculate", async (req, res) => {
  const parsed = CalculateBirthChartBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "validation_error", message: parsed.error.message });
    return;
  }

  const { name, date, time, lat, lon } = parsed.data;

  try {
    const [year, month, day] = date.split("-").map(Number);
    const [hours, minutes] = time.split(":").map(Number);
    const hourDecimal = hours + minutes / 60;

    const jd = julianDay(year, month, day, hourDecimal);

    const sunLon = calculateSunLongitude(jd);
    const moonLon = calculateMoonLongitude(jd);
    const ascLon = calculateAscendant(jd, lat, lon);

    const sunData = getSignFromLongitude(sunLon);
    const moonData = getSignFromLongitude(moonLon);
    const ascData = getSignFromLongitude(ascLon);

    const sunInterp = INTERPRETATIONS.Sun[sunData.sign.name] ?? `Your Sun in ${sunData.sign.name} shapes your core identity and life purpose.`;
    const moonInterp = INTERPRETATIONS.Moon[moonData.sign.name] ?? `Your Moon in ${moonData.sign.name} reflects your emotional nature and inner world.`;
    const ascInterp = INTERPRETATIONS.Rising[ascData.sign.name] ?? `Your ${ascData.sign.name} Rising shapes how others perceive you.`;

    const planets = [
      { name: "Sun", symbol: PLANET_SYMBOLS["Sun"], eclipticLongitude: sunLon },
      { name: "Moon", symbol: PLANET_SYMBOLS["Moon"], eclipticLongitude: moonLon },
    ];

    for (const planetName of ["Mercury", "Venus", "Mars", "Jupiter", "Saturn"]) {
      const pLon = approximatePlanetLongitude(planetName, jd);
      planets.push({
        name: planetName,
        symbol: PLANET_SYMBOLS[planetName],
        eclipticLongitude: pLon,
      });
    }

    const result = CalculateBirthChartResponse.parse({
      name,
      sun: {
        sign: sunData.sign.name,
        degree: Math.round(sunData.degree * 100) / 100,
        symbol: sunData.sign.symbol,
        element: sunData.sign.element,
        modality: sunData.sign.modality,
        interpretation: sunInterp,
      },
      moon: {
        sign: moonData.sign.name,
        degree: Math.round(moonData.degree * 100) / 100,
        symbol: moonData.sign.symbol,
        element: moonData.sign.element,
        modality: moonData.sign.modality,
        interpretation: moonInterp,
      },
      rising: {
        sign: ascData.sign.name,
        degree: Math.round(ascData.degree * 100) / 100,
        symbol: ascData.sign.symbol,
        element: ascData.sign.element,
        modality: ascData.sign.modality,
        interpretation: ascInterp,
      },
      chartData: {
        planets,
        ascendantDegree: ascLon,
      },
    });

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Birth chart calculation error");
    res.status(500).json({ error: "calculation_error", message: "Failed to calculate birth chart" });
  }
});

export default router;
